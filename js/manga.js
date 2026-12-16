const MangaReader = {
  api: "https://api.mangadex.org",
  cache: {},
  slug: null,
  title: "",
  chapterIndex: 0,
  chapters: [],

  async resolve(title, slug) {
    if (this.cache[slug]?.id) return this.cache[slug];
    const url = `${this.api}/manga?title=${encodeURIComponent(title)}&limit=12&order[relevance]=desc&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("MangaDex indisponible");
    const json = await res.json();
    const list = json.data || [];
    if (!list.length) throw new Error("Manga introuvable");
    let best = list[0];
    const t = title.toLowerCase();
    for (const item of list) {
      const titles = item.attributes?.title || {};
      const en = (titles.en || titles["ja-ro"] || Object.values(titles)[0] || "").toLowerCase();
      if (en.includes(t) || t.includes(en)) { best = item; break; }
    }
    this.cache[slug] = { id: best.id, chapters: null };
    return this.cache[slug];
  },

  async loadChapters(slug, title) {
    const info = await this.resolve(title, slug);
    if (info.chapters?.length) return info.chapters;
    const chapters = [];
    for (const lang of ["fr", "en"]) {
      let offset = 0;
      while (offset < 500) {
        const res = await fetch(
          `${this.api}/manga/${info.id}/feed?limit=100&offset=${offset}&translatedLanguage[]=${lang}&order[chapter]=asc&includeEmptyPages=0&includeFuturePublishAt=0&includeExternalUrl=0`
        );
        if (!res.ok) break;
        const data = (await res.json()).data || [];
        if (!data.length) break;
        for (const ch of data) {
          const n = parseFloat(ch.attributes.chapter);
          if (!isNaN(n) && n > 0) chapters.push({ n, id: ch.id, lang });
        }
        offset += 100;
        if (data.length < 100) break;
      }
      if (chapters.length) break;
    }
    const map = new Map();
    chapters.forEach((c) => { if (!map.has(c.n)) map.set(c.n, c); });
    info.chapters = [...map.values()].sort((a, b) => a.n - b.n);
    return info.chapters;
  },

  async pagesFor(chapterId) {
    const res = await fetch(`${this.api}/at-home/server/${chapterId}`);
    if (!res.ok) throw new Error("Chapitre indisponible");
    const data = await res.json();
    const base = data.baseUrl;
    const hash = data.chapter.hash;
    const files = data.chapter.data || data.chapter.dataSaver || [];
    const quality = data.chapter.data ? "data" : "data-saver";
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
    titleEl.textContent = title;
    pages.innerHTML = "";
    status.textContent = "Chargement des chapitres…";
    status.classList.remove("hidden");
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
    try {
      this.chapters = await this.loadChapters(slug, title);
      if (!this.chapters.length) throw new Error("Aucun chapitre trouvé");
      let idx = this.chapters.findIndex((c) => c.n >= startChap);
      if (idx < 0) idx = 0;
      this.chapterIndex = idx;
      await this.renderChapter();
    } catch (e) {
      status.textContent = e.message || "Erreur de lecture";
    }
  },

  async renderChapter() {
    const ch = this.chapters[this.chapterIndex];
    const pages = document.getElementById("mangaPages");
    const status = document.getElementById("mangaStatus");
    const meta = document.getElementById("mangaMeta");
    if (!ch) return;
    meta.textContent = `Chapitre ${ch.n} · ${ch.lang?.toUpperCase() || ""} · ${this.chapterIndex + 1}/${this.chapters.length}`;
    status.textContent = "Chargement des pages…";
    status.classList.remove("hidden");
    pages.innerHTML = "";
    try {
      const imgs = await this.pagesFor(ch.id);
      status.classList.add("hidden");
      imgs.forEach((src, i) => {
        const img = document.createElement("img");
        img.loading = i < 3 ? "eager" : "lazy";
        img.alt = `Page ${i + 1}`;
        img.referrerPolicy = "no-referrer";
        img.src = src;
        img.onerror = () => { img.style.display = "none"; };
        pages.appendChild(img);
      });
      pages.scrollTop = 0;
      Cookie.remember("last_manga", { slug: this.slug, title: this.title, chapter: ch.n, t: Date.now() });
    } catch (e) {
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
