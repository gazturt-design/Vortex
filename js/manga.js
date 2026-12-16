const MangaReader = {
  bases: ["/api/md?path=", "https://api.mangadex.org/"],
  cache: {},
  slug: null,
  title: "",
  chapterIndex: 0,
  chapters: [],
  source: "mangadex",
  comickHid: null,

  KNOWN: {
    "one-piece": "a1c7c817-4e59-43b7-9365-09675a149a6f",
    "jujutsu-kaisen": "c52b2ce3-7f95-469c-96b0-4795968059f9",
    "chainsaw-man": "a77742b1-bef6-49a4-ad3b-a6a5e9d5c4e1",
    "berserk": "80151381-3df5-4b27-9fc9-3c0f22d1cba8",
    "demon-slayer-kimetsu-no-yaiba": "78964148-2172-4c63-ae91-d6d18b625bba",
  },

  async fetchJson(pathAndQuery) {
    let lastErr = null;
    for (const base of this.bases) {
      try {
        let url;
        if (base.startsWith("/api/md")) {
          const [path, qs] = pathAndQuery.split("?");
          url = `/api/md?path=${encodeURIComponent(path)}${qs ? "&" + qs : ""}`;
        } else {
          url = base + pathAndQuery;
        }
        const res = await fetch(url, {
          headers: { Accept: "application/json" },
          credentials: "omit",
        });
        const ct = res.headers.get("content-type") || "";
        if (!res.ok) { lastErr = new Error(`HTTP ${res.status}`); continue; }
        if (!ct.includes("json")) { lastErr = new Error("Réponse non-JSON (challenge)"); continue; }
        const data = await res.json();
        if (data.error) { lastErr = new Error(data.error); continue; }
        return data;
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("MangaDex indisponible");
  },

  async fetchComickSearch(title) {
    const q = encodeURIComponent(title);
    const urls = [
      `https://api.comick.fun/v1.0/search/?q=${q}&limit=8`,
      `https://api.comick.fun/search?q=${q}&limit=8`,
    ];
    for (const url of urls) {
      try {
        const res = await fetch(url, { headers: { Accept: "application/json" }, credentials: "omit" });
        if (!res.ok) continue;
        const data = await res.json();
        const list = Array.isArray(data) ? data : data?.data || [];
        if (list.length) return list;
      } catch {}
    }
    return [];
  },

  async fetchComickChapters(hid) {
    const urls = [
      `https://api.comick.fun/comic/${hid}/chapters?lang=en&limit=100`,
      `https://api.comick.fun/comic/${encodeURIComponent(hid)}/chapters?lang=en`,
    ];
    for (const url of urls) {
      try {
        const res = await fetch(url, { headers: { Accept: "application/json" } });
        if (!res.ok) continue;
        const data = await res.json();
        const ch = data?.chapters || data?.data || [];
        if (ch.length) return ch;
      } catch {}
    }
    return [];
  },

  async fetchComickPages(chapterHid) {
    const urls = [
      `https://api.comick.fun/chapter/${chapterHid}/get_images`,
      `https://api.comick.fun/chapter/${chapterHid}`,
    ];
    for (const url of urls) {
      try {
        const res = await fetch(url, { headers: { Accept: "application/json" } });
        if (!res.ok) continue;
        const data = await res.json();
        if (Array.isArray(data) && data[0]?.b2key) {
          return data.map((p, i) => ({ page: i + 1, url: `https://meo.comick.pictures/${p.b2key}` }));
        }
        if (data?.chapter?.md_images) {
          return data.chapter.md_images.map((p, i) => ({
            page: i + 1,
            url: `https://meo.comick.pictures/${p.b2key}`,
          }));
        }
        if (Array.isArray(data?.images)) {
          return data.images.map((u, i) => ({
            page: i + 1,
            url: typeof u === "string" ? u : u.url || u.img,
          }));
        }
      } catch {}
    }
    return [];
  },

  async resolveMangaDex(title, slug) {
    if (this.cache[slug]?.id && !String(this.cache[slug].id).includes("placeholder")) {
      return this.cache[slug];
    }
    const known = this.KNOWN[slug];
    if (known && known.length > 20) {
      this.cache[slug] = { id: known, chapters: null, provider: "mangadex" };
      return this.cache[slug];
    }
    const q = new URLSearchParams({
      title,
      limit: "12",
      "order[relevance]": "desc",
      "contentRating[]": "safe",
    });
    let path = `manga?${q.toString()}&contentRating[]=suggestive`;
    const json = await this.fetchJson(path);
    const list = json.data || [];
    if (!list.length) throw new Error("Manga introuvable sur MangaDex");
    let best = list[0];
    const t = title.toLowerCase();
    for (const item of list) {
      const titles = item.attributes?.title || {};
      const en = (titles.en || titles["ja-ro"] || Object.values(titles)[0] || "").toLowerCase();
      if (en.includes(t) || t.includes(en.slice(0, 12))) {
        best = item;
        break;
      }
    }
    this.cache[slug] = { id: best.id, chapters: null, provider: "mangadex" };
    return this.cache[slug];
  },

  async loadChaptersMangaDex(mangaId) {
    const qs = new URLSearchParams({
      limit: "100",
      "translatedLanguage[]": "en",
      "order[chapter]": "asc",
      "contentRating[]": "safe",
    });
    let path = `manga/${mangaId}/feed?${qs}&contentRating[]=suggestive&contentRating[]=erotica`;
    const json = await this.fetchJson(path);
    const raw = json.data || [];
    const chapters = raw.map((c) => ({
      id: c.id,
      chapter: c.attributes?.chapter || "?",
      title: c.attributes?.title || "",
    }));
    const seen = new Set();
    const dedup = [];
    for (const c of chapters) {
      const k = String(c.chapter);
      if (seen.has(k)) continue;
      seen.add(k);
      dedup.push(c);
    }
    return dedup;
  },

  async loadPagesMangaDex(chapterId) {
    const atHome = await this.fetchJson(`at-home/server/${chapterId}?forcePort443=true`);
    const base = atHome.baseUrl;
    const ch = atHome.chapter || {};
    const hash = ch.hash;
    const files = ch.dataSaver || ch.data || [];
    const quality = ch.dataSaver ? "data-saver" : "data";
    return files.map((file, i) => ({
      page: i + 1,
      url: `${base}/${quality}/${hash}/${file}`,
    }));
  },

  async open(slug, title, startChapter = 1) {
    this.slug = slug;
    this.title = title;
    this.chapterIndex = Math.max(0, (startChapter || 1) - 1);
    this.chapters = [];
    this.source = "mangadex";
    this.comickHid = null;

    const overlay = document.getElementById("mangaOverlay");
    const status = document.getElementById("mangaStatus");
    const pagesEl = document.getElementById("mangaPages");
    const titleEl = document.getElementById("mangaTitle");
    const meta = document.getElementById("mangaMeta");
    if (!overlay) return;

    titleEl.textContent = title;
    meta.textContent = "Chargement…";
    status.textContent = "Recherche des chapitres…";
    status.style.display = "block";
    pagesEl.innerHTML = "";
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";

    try {
      const resolved = await this.resolveMangaDex(title, slug);
      this.chapters = await this.loadChaptersMangaDex(resolved.id);
      if (!this.chapters.length) throw new Error("Aucun chapitre EN");
      this.source = "mangadex";
      status.style.display = "none";
      await this.renderChapter();
      return;
    } catch (e1) {
      status.textContent = `MangaDex: ${e1.message}. Essai ComicK…`;
    }

    try {
      const list = await this.fetchComickSearch(title);
      if (!list.length) throw new Error("Aucun résultat ComicK");
      const hit = list[0];
      this.comickHid = hit.hid || hit.slug || hit.id;
      const chs = await this.fetchComickChapters(this.comickHid);
      if (!chs.length) throw new Error("Pas de chapitres ComicK");
      this.chapters = chs
        .map((c) => ({
          id: c.hid || c.id,
          chapter: c.chap || c.chapter || "?",
          title: c.title || "",
        }))
        .reverse();
      this.source = "comick";
      status.style.display = "none";
      await this.renderChapter();
      return;
    } catch (e2) {
      status.style.display = "block";
      status.innerHTML =
        `Sources indisponibles.<br><small>${e2.message}</small><br>` +
        `<a href="https://cubari.moe/" target="_blank" rel="noopener" style="color:#7dffa0">Cubari</a> · ` +
        `<a href="https://mangadex.org/search?q=${encodeURIComponent(title)}" target="_blank" rel="noopener" style="color:#7dffa0">MangaDex web</a>`;
      meta.textContent = "Échec multi-sources";
    }
  },

  async renderChapter() {
    const status = document.getElementById("mangaStatus");
    const pagesEl = document.getElementById("mangaPages");
    const meta = document.getElementById("mangaMeta");
    const ch = this.chapters[this.chapterIndex];
    if (!ch) {
      status.textContent = "Chapitre introuvable";
      status.style.display = "block";
      return;
    }
    meta.textContent = `${this.source === "comick" ? "ComicK" : "MangaDex"} · Ch. ${ch.chapter}` +
      `${ch.title ? " — " + ch.title : ""} · ${this.chapterIndex + 1}/${this.chapters.length}`;
    status.textContent = "Chargement des pages…";
    status.style.display = "block";
    pagesEl.innerHTML = "";

    let pages = [];
    try {
      pages = this.source === "comick"
        ? await this.fetchComickPages(ch.id)
        : await this.loadPagesMangaDex(ch.id);
    } catch (e) {
      status.textContent = "Pages: " + e.message;
      return;
    }
    if (!pages.length) {
      status.textContent = "Aucune page pour ce chapitre";
      return;
    }
    status.style.display = "none";
    for (const p of pages) {
      const img = document.createElement("img");
      img.loading = "lazy";
      img.referrerPolicy = "no-referrer";
      img.alt = `Page ${p.page}`;
      img.src = p.url;
      img.onerror = function () {
        this.style.opacity = "0.3";
        this.alt = "Page manquante";
      };
      pagesEl.appendChild(img);
    }
    pagesEl.scrollTop = 0;
  },

  async next() {
    if (this.chapterIndex < this.chapters.length - 1) {
      this.chapterIndex++;
      await this.renderChapter();
    }
  },
  async prev() {
    if (this.chapterIndex > 0) {
      this.chapterIndex--;
      await this.renderChapter();
    }
  },
  close() {
    document.getElementById("mangaOverlay")?.classList.remove("open");
    document.body.style.overflow = "";
    const pages = document.getElementById("mangaPages");
    if (pages) pages.innerHTML = "";
  },
};

const MangaPosters = {
  async hydrate() {
    const cards = document.querySelectorAll("#trackManga .card");
    if (!cards.length || !window.MANGA) return;
    for (const m of MANGA) {
      try {
        const q = encodeURIComponent(m.title);
        const res = await fetch(`https://api.jikan.moe/v4/manga?q=${q}&limit=3`);
        if (!res.ok) continue;
        const data = await res.json();
        const hit =
          (data.data || []).find(
            (x) =>
              (x.title || "").toLowerCase().includes(m.title.toLowerCase().slice(0, 8)) ||
              (x.title_english || "").toLowerCase().includes(m.title.toLowerCase().slice(0, 8))
          ) || (data.data || [])[0];
        const url =
          hit?.images?.jpg?.large_image_url ||
          hit?.images?.jpg?.image_url ||
          hit?.images?.webp?.large_image_url;
        if (url) {
          m.poster = url;
          const card = [...cards].find(
            (c) => c.querySelector(".card-label")?.textContent === m.title
          );
          if (card) {
            let img = card.querySelector("img");
            if (!img) {
              const ph = card.querySelector(".ph");
              img = document.createElement("img");
              img.alt = m.title;
              img.loading = "lazy";
              img.referrerPolicy = "no-referrer";
              if (ph) ph.replaceWith(img);
              else card.insertBefore(img, card.firstChild);
            }
            img.src = url;
          }
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 400));
    }
  },
};

window.MangaReader = MangaReader;
window.MangaPosters = MangaPosters;
