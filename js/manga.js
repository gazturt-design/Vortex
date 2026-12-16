/**
 * Lecteur scans multi-sources
 * - Chapitres: proxy Vercel /api/md → MangaDex
 * - Pages: at-home MangaDex EN DIRECT navigateur (évite challenge datacenter)
 * - Secours: ComicK via /api/comick
 */
const MangaReader = {
  cache: {},
  slug: null,
  title: "",
  chapterIndex: 0,
  chapters: [],
  source: "mangadex",
  comickHid: null,

  KNOWN: {
    "one-piece": "a1c7c817-4e59-43b7-9365-09675a149a6f",
    "jujutsu-kaisen": "c52b2ce3-7f95-469c-96b0-479524fb7a1a",
    "chainsaw-man": "a77742b1-befd-49a4-bff5-1ad4e6b0ef7b",
    "berserk": "801513ba-a712-498c-8f57-cae55b38cc92",
    "solo-leveling": "32d76d19-8a05-4db0-9fc2-e0b0648fe9d0",
    "tower-of-god": "c0ee660b-f9f2-45c3-8068-5123ff53f84a",
    "vinland-saga": "5d1fc77e-706a-4fc5-bea8-486c9be0145d",
    "demon-slayer-kimetsu-no-yaiba": "789642f8-ca89-4e4e-8f7b-eee4d17ea08b",
    "spy-x-family": "6b958848-c885-4735-9201-12ee77abcb3c",
    "blue-lock": "4141c5dc-c525-4df5-afd7-cc7d192a832f",
    "kaiju-no-8": "237d527f-adb5-420e-8e6e-b7dd006fbe47",
    "dandadan": "68112dc1-2b80-4f20-beb8-2f2a8716a430",
  },

  status(msg, isErr) {
    const el = document.getElementById("mangaStatus");
    if (!el) return;
    el.textContent = msg || "";
    el.style.color = isErr ? "#ff9f0a" : "#8e8e93";
  },

  async mdProxy(path, query = "") {
    const q = query ? (query.startsWith("&") ? query : "&" + query) : "";
    const url = `/api/md?path=${encodeURIComponent(path)}${q}`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    const ct = res.headers.get("content-type") || "";
    if (!res.ok || !ct.includes("json")) {
      const t = await res.text().catch(() => "");
      throw new Error(`MangaDex proxy ${res.status}: ${t.slice(0, 120)}`);
    }
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data;
  },

  async comickProxy(path) {
    const url = `/api/comick?path=${encodeURIComponent(path)}`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`ComicK ${res.status}`);
    return res.json();
  },

  async resolveMangaDex(slug, title) {
    if (this.cache[slug]?.id && this.cache[slug].provider === "mangadex") {
      return this.cache[slug];
    }
    const known = this.KNOWN[slug];
    if (known) {
      this.cache[slug] = { id: known, provider: "mangadex", chapters: null };
      return this.cache[slug];
    }
    const data = await this.mdProxy(
      "manga",
      `&title=${encodeURIComponent(title)}&limit=5&order[followedCount]=desc&availableTranslatedLanguage[]=en`
    );
    const best = (data.data || [])[0];
    if (!best) throw new Error("Titre introuvable sur MangaDex");
    this.cache[slug] = { id: best.id, provider: "mangadex", chapters: null };
    return this.cache[slug];
  },

  async loadMangaDexChapters(mangaId) {
    const data = await this.mdProxy(
      `manga/${mangaId}/feed`,
      "&limit=100&translatedLanguage[]=en&order[chapter]=asc&includeEmptyPages=0&includeFuturePublishAt=0&includeExternalUrl=0&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica"
    );
    const list = (data.data || [])
      .map((c) => ({
        id: c.id,
        chapter: c.attributes?.chapter || "?",
        title: c.attributes?.title || "",
        pages: c.attributes?.pages || 0,
      }))
      .filter((c) => c.pages > 0 || c.chapter !== "?");
    const byNum = new Map();
    for (const c of list) {
      const k = String(c.chapter);
      if (!byNum.has(k) || (c.pages || 0) > (byNum.get(k).pages || 0)) byNum.set(k, c);
    }
    return [...byNum.values()].sort((a, b) => {
      const na = parseFloat(a.chapter),
        nb = parseFloat(b.chapter);
      if (isNaN(na) || isNaN(nb)) return String(a.chapter).localeCompare(String(b.chapter));
      return na - nb;
    });
  },

  async loadMangaDexPages(chapterId) {
    const url = `https://api.mangadex.org/at-home/server/${chapterId}?forcePort443=true`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      credentials: "omit",
    });
    if (!res.ok) throw new Error(`at-home ${res.status}`);
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("json")) throw new Error("at-home challenge navigateur");
    const data = await res.json();
    const base = data.baseUrl;
    const ch = data.chapter;
    const hash = ch.hash;
    const files = ch.dataSaver || ch.data || [];
    const quality = ch.dataSaver ? "data-saver" : "data";
    return files.map((f, i) => ({
      page: i + 1,
      url: `${base}/${quality}/${hash}/${f}`,
    }));
  },

  async resolveComick(title) {
    const list = await this.comickProxy(`v1.0/search/?q=${encodeURIComponent(title)}&limit=8`);
    const arr = Array.isArray(list) ? list : list?.data || [];
    if (!arr.length) throw new Error("ComicK: aucun résultat");
    const hit = arr[0];
    const hid = hit.hid || hit.id;
    if (!hid) throw new Error("ComicK: hid manquant");
    return { hid, title: hit.title || title };
  },

  async loadComickChapters(hid) {
    const data = await this.comickProxy(`comic/${hid}/chapters?lang=en&limit=120`);
    const ch = data?.chapters || data?.data || [];
    return ch
      .map((c) => ({
        id: c.hid || c.id,
        chapter: c.chap || c.chapter || "?",
        title: c.title || "",
        pages: c.pages || 0,
      }))
      .filter((c) => c.id)
      .sort((a, b) => parseFloat(a.chapter) - parseFloat(b.chapter));
  },

  async loadComickPages(chapterHid) {
    const data = await this.comickProxy(`chapter/${chapterHid}`);
    if (Array.isArray(data) && data[0]?.b2key) {
      return data.map((p, i) => ({
        page: i + 1,
        url: `https://meo.comick.pictures/${p.b2key}`,
      }));
    }
    if (data?.chapter?.images) {
      return data.chapter.images.map((p, i) => ({
        page: i + 1,
        url: p.url || p,
      }));
    }
    if (data?.images) {
      return data.images.map((p, i) => ({
        page: i + 1,
        url: typeof p === "string" ? p : p.url,
      }));
    }
    try {
      const imgs = await this.comickProxy(`chapter/${chapterHid}/get_images`);
      if (Array.isArray(imgs)) {
        return imgs.map((p, i) => ({
          page: i + 1,
          url: p.b2key ? `https://meo.comick.pictures/${p.b2key}` : p.url || p,
        }));
      }
    } catch {}
    throw new Error("ComicK: pages introuvables");
  },

  async open(slug, title, chapter = 1) {
    this.slug = slug;
    this.title = title;
    this.chapterIndex = Math.max(0, (chapter || 1) - 1);
    const overlay = document.getElementById("mangaOverlay");
    const pagesEl = document.getElementById("mangaPages");
    document.getElementById("mangaTitle").textContent = title;
    document.getElementById("mangaMeta").textContent = "Chargement…";
    pagesEl.innerHTML = "";
    this.status("Résolution du titre…");
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";

    let loaded = false;
    try {
      const ref = await this.resolveMangaDex(slug, title);
      this.source = "mangadex";
      this.status("Liste des chapitres (MangaDex)…");
      this.chapters = await this.loadMangaDexChapters(ref.id);
      if (!this.chapters.length) throw new Error("Aucun chapitre EN");
      loaded = true;
    } catch (e) {
      console.warn("MangaDex fail", e);
      this.status("MangaDex KO — bascule ComicK…");
    }

    if (!loaded) {
      try {
        const ref = await this.resolveComick(title);
        this.source = "comick";
        this.comickHid = ref.hid;
        this.chapters = await this.loadComickChapters(ref.hid);
        if (!this.chapters.length) throw new Error("ComicK sans chapitres");
        loaded = true;
      } catch (e2) {
        console.warn("ComicK fail", e2);
        this.status(
          "Sources indisponibles (MangaDex challenge / ComicK). Réessaie plus tard.",
          true
        );
        document.getElementById("mangaMeta").textContent = "Erreur sources";
        return;
      }
    }

    if (this.chapterIndex >= this.chapters.length) this.chapterIndex = 0;
    await this.renderChapter();
  },

  async renderChapter() {
    const ch = this.chapters[this.chapterIndex];
    if (!ch) return;
    const pagesEl = document.getElementById("mangaPages");
    pagesEl.innerHTML = "";
    document.getElementById("mangaMeta").textContent =
      `Ch. ${ch.chapter}${ch.title ? " — " + ch.title : ""} · ${this.chapterIndex + 1}/${this.chapters.length} · ${this.source}`;
    this.status("Chargement des pages…");

    try {
      let pages = [];
      if (this.source === "mangadex") {
        pages = await this.loadMangaDexPages(ch.id);
      } else {
        pages = await this.loadComickPages(ch.id);
      }
      if (!pages.length) throw new Error("0 pages");
      this.status(`${pages.length} pages`);
      for (const p of pages) {
        const img = document.createElement("img");
        img.loading = "lazy";
        img.referrerPolicy = "no-referrer";
        img.alt = `Page ${p.page}`;
        img.src = p.url;
        img.onerror = function () {
          this.style.opacity = "0.3";
          this.alt = "Page indisponible";
        };
        pagesEl.appendChild(img);
      }
    } catch (e) {
      console.warn(e);
      if (this.source === "mangadex") {
        this.status("Pages MangaDex bloquées — essai ComicK…", true);
        try {
          const ref = await this.resolveComick(this.title);
          this.source = "comick";
          this.comickHid = ref.hid;
          this.chapters = await this.loadComickChapters(ref.hid);
          this.chapterIndex = Math.min(this.chapterIndex, this.chapters.length - 1);
          await this.renderChapter();
          return;
        } catch (e2) {
          this.status("Impossible de charger les pages. " + (e.message || ""), true);
        }
      } else {
        this.status("Impossible de charger les pages. " + (e.message || ""), true);
      }
    }
  },

  async next() {
    if (this.chapterIndex < this.chapters.length - 1) {
      this.chapterIndex++;
      await this.renderChapter();
      document.getElementById("mangaPages")?.scrollTo?.(0, 0);
    }
  },
  async prev() {
    if (this.chapterIndex > 0) {
      this.chapterIndex--;
      await this.renderChapter();
      document.getElementById("mangaPages")?.scrollTo?.(0, 0);
    }
  },
  close() {
    document.getElementById("mangaOverlay")?.classList.remove("open");
    document.body.style.overflow = "";
    const pagesEl = document.getElementById("mangaPages");
    if (pagesEl) pagesEl.innerHTML = "";
  },
};
window.MangaReader = MangaReader;
