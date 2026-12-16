const MangaReader = {
  bases: ["/api/md?path=", "https://api.mangadex.org/"],
  cache: {},
  slug: null,
  title: "",
  chapterIndex: 0,
  chapters: [],
  KNOWN: {
    "one-piece": "a1c7c817-4e59-43b7-9365-09675a149a6f",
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
        if (!res.ok) {
          lastErr = new Error(`HTTP ${res.status}`);
          continue;
        }
        if (!ct.includes("json")) {
          lastErr = new Error("Réponse non-JSON (challenge MangaDex)");
          continue;
        }
        const data = await res.json();
        if (data.error) {
          lastErr = new Error(data.error);
          continue;
        }
        return data;
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error("MangaDex indisponible");
  },

  async resolve(title, slug) {
    if (this.cache[slug]?.id) return this.cache[slug];
    const known = this.KNOWN[slug];
    if (known && known.length > 20) {
      this.cache[slug] = { id: known, chapters: null };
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
      if (en.includes(t) || t.includes(en.split(" ")[0])) {
        best = item;
        break;
      }
    }
    this.cache[slug] = { id: best.id, chapters: null };
    return this.cache[slug];
  },

  async loadChapters(slug, title) {
    const info = await this.resolve(title, slug);
    if (info.chapters?.length) return info.chapters;
    const chapters = [];
    for (const lang of ["en", "fr"]) {
      let offset = 0;
      while (offset < 300) {
        const path =
          `manga/${info.id}/feed?limit=100&offset=${offset}` +
          `&translatedLanguage[]=${lang}&order[chapter]=asc` +
          `&includeEmptyPages=0&includeFuturePublishAt=0&includeExternalUrl=0`;
        let data;
        try {
          const json = await this.fetchJson(path);
          data = json.data || [];
        } catch {
          break;
        }
        if (!data.length) break;
        for (const ch of data) {
          const n = parseFloat(ch.attributes?.chapter);
          if (!isNaN(n) && n > 0) chapters.push({ n, id: ch.id, lang });
        }
        offset += 100;
        if (data.length < 100) break;
      }
      if (chapters.length) break;
    }
    const map = new Map();
    chapters.forEach((c) => {
      if (!map.has(c.n)) map.set(c.n, c);
    });
    info.chapters = [...map.values()].sort((a, b) => a.n - b.n);
    if (!info.chapters.length) throw new Error("Aucun chapitre disponible (langue FR/EN)");
    return info.chapters;
  },

  async pagesFor(chapterId) {
    const data = await this.fetchJson(`at-home/server/${chapterId}`);
    const base = data.baseUrl;
    const hash = data.chapter?.hash;
    if (!base || !hash) throw new Error("Serveur d'images indisponible");
    const files = data.chapter.dataSaver?.length
      ? data.chapter.dataSaver
      : data.chapter.data || [];
    const quality = data.chapter.dataSaver?.length ? "data-saver" : "data";
    if (!files.length) throw new Error("Aucune page dans ce chapitre");
    return files.map((f) => `${base}/${quality}/${hash}/${f}`);
  },

  async open(slug, title, startChap = 1) {
    this.slug = slug;
    this.title = title;
    const overlay = document.getElementById("mangaOverlay");
    const titleEl = document.getElementById("mangaTitle");
    const pages = document.getElementById("mangaPages");
    const status = document.getElementById("mangaStatus");
    const meta = document.getElementById("mangaMeta");
    if (!overlay) return;
    titleEl.textContent = title;
    pages.innerHTML = "";
    if (meta) meta.textContent = "";
    status.textContent = "Connexion à MangaDex…";
    status.classList.remove("hidden");
    status.style.display = "block";
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
    try {
      this.chapters = await this.loadChapters(slug, title);
      let idx = this.chapters.findIndex((c) => c.n >= startChap);
      if (idx < 0) idx = 0;
      this.chapterIndex = idx;
      await this.renderChapter();
    } catch (e) {
      console.error("[MangaReader]", e);
      status.style.display = "block";
      status.textContent =
        (e && e.message) ||
        "MangaDex inaccessible. Vérifie le déploiement du proxy /api/md ou réessaie plus tard.";
    }
  },

  async renderChapter() {
    const ch = this.chapters[this.chapterIndex];
    const pages = document.getElementById("mangaPages");
    const status = document.getElementById("mangaStatus");
    const meta = document.getElementById("mangaMeta");
    if (!ch) return;
    if (meta) {
      meta.textContent = `Chapitre ${ch.n} · ${(ch.lang || "").toUpperCase()} · ${this.chapterIndex + 1}/${this.chapters.length}`;
    }
    status.textContent = "Chargement des pages…";
    status.style.display = "block";
    pages.innerHTML = "";
    try {
      const imgs = await this.pagesFor(ch.id);
      status.style.display = "none";
      imgs.forEach((src, i) => {
        const img = document.createElement("img");
        img.loading = i < 2 ? "eager" : "lazy";
        img.alt = `Page ${i + 1}`;
        img.referrerPolicy = "no-referrer";
        img.decoding = "async";
        img.src = src;
        img.onerror = () => {
          img.alt = "Page indisponible";
          img.style.minHeight = "40px";
          img.style.opacity = "0.4";
        };
        pages.appendChild(img);
      });
      pages.scrollTop = 0;
      if (window.Cookie) {
        Cookie.remember("last_manga", {
          slug: this.slug,
          title: this.title,
          chapter: ch.n,
          t: Date.now(),
        });
      }
    } catch (e) {
      console.error("[MangaReader pages]", e);
      status.style.display = "block";
      status.textContent = e.message || "Pages indisponibles";
    }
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

window.MangaReader = MangaReader;
