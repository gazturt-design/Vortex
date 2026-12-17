const Player = {
  sources: {
    movie: [
      (id) => `https://vidsrc.xyz/embed/movie/${id}`,
      (id) => `https://vidsrc.me/embed/movie/${id}`,
      (id) => `https://vidsrc.to/embed/movie/${id}`,
      (id) => `https://vidsrc.cc/v2/embed/movie/${id}`,
      (id) => `https://www.2embed.cc/embed/${id}`,
      (id) => `https://multiembed.mov/?video_id=${id}&tmdb=1`,
      (id) => `https://embed.su/embed/movie/${id}`,
      (id) => `https://vidlink.pro/movie/${id}`,
      (id) => `https://moviesapi.club/movie/${id}`,
      (id) => `https://nontongo.win/embed/movie/${id}`,
    ],
    tv: [
      (id, s, e) => `https://vidsrc.xyz/embed/tv/${id}/${s}/${e}`,
      (id, s, e) => `https://vidsrc.me/embed/tv/${id}/${s}/${e}`,
      (id, s, e) => `https://vidsrc.to/embed/tv/${id}/${s}/${e}`,
      (id, s, e) => `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}`,
      (id, s, e) => `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}`,
      (id, s, e) => `https://embed.su/embed/tv/${id}/${s}/${e}`,
      (id, s, e) => `https://vidlink.pro/tv/${id}/${s}/${e}`,
      (id, s, e) => `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}`,
      (id, s, e) => `https://nontongo.win/embed/tv/${id}/${s}/${e}`,
    ],
    anime: [
      (anilistId, ep) => `https://vidsrc.me/embed/anime/${anilistId}/${ep}`,
      (anilistId, ep) => `https://vidsrc.me/embed/anime/${anilistId}/${ep}/1`,
      (anilistId, ep) => `https://vidsrc.to/embed/anime/${anilistId}/${ep}`,
      (anilistId, ep) => `https://player.vidplus.to/embed/anime/${anilistId}/${ep}`,
    ],
  },
  index: 0,
  kind: "movie",
  args: [],
  meta: null,
  frame: null,
  _timer: null,
  useProxy: true,

  wrap(url) {
    if (!this.useProxy) return url;
    return `/api/watch?u=${encodeURIComponent(url)}`;
  },

  open({ id, title, type = "movie", season = 1, episode = 1, anilist, poster }) {
    const overlay = document.getElementById("playerOverlay");
    const frame = document.getElementById("playerFrame");
    const titleEl = document.getElementById("playerTitle");
    const status = document.getElementById("playerStatus");
    if (!overlay || !frame) return;

    this.frame = frame;
    this.meta = { id, title, type, season, episode, anilist, poster };
    titleEl.textContent = title;
    status.textContent = "Chargement…";
    status.classList.remove("hidden");

    if (type === "anime" && anilist) {
      this.kind = "anime";
      this.args = [anilist, episode];
    } else if (type === "tv" || type === "anime") {
      this.kind = "tv";
      this.args = [id, season, episode];
    } else {
      this.kind = "movie";
      this.args = [id];
    }

    const saved = Store.getProgress?.(id);
    this.index = typeof saved?.sourceIndex === "number" ? saved.sourceIndex : 0;
    this.load();
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";

    Store.setProgress?.({
      id, title, type, poster: poster || "",
      season, episode, pct: saved?.pct || 5, sourceIndex: this.index,
    });
    Cookie.remember?.("last_watch", { id, title, type, season, episode, anilist, t: Date.now() });
  },

  load() {
    clearTimeout(this._timer);
    const list = this.sources[this.kind] || this.sources.movie;
    if (this.index >= list.length) this.index = 0;
    const fn = list[this.index];
    const upstream = fn(...this.args);
    const src = this.wrap(upstream);
    const frame = this.frame;
    const status = document.getElementById("playerStatus");
    const label = document.getElementById("sourceLabel");
    if (label) {
      label.textContent = `Source ${this.index + 1}/${list.length}${this.useProxy ? " · proxy" : ""}`;
    }
    status.textContent = "Chargement…";
    status.classList.remove("hidden");

    frame.onload = () => {
      setTimeout(() => status.classList.add("hidden"), 700);
    };
    frame.onerror = () => {
      status.textContent = "Source bloquée — suivante…";
      this._timer = setTimeout(() => this.next(), 900);
    };
    this._timer = setTimeout(() => {
      if (!status.classList.contains("hidden")) {
        status.textContent = "Timeout — source suivante…";
        this.next();
      }
    }, 14000);

    frame.src = src;
    if (this.meta) {
      Store.setProgress?.({
        ...this.meta,
        poster: this.meta.poster || "",
        sourceIndex: this.index,
        pct: Store.getProgress?.(this.meta.id)?.pct || 10,
      });
    }
  },

  next() {
    clearTimeout(this._timer);
    const list = this.sources[this.kind] || this.sources.movie;
    this.index = (this.index + 1) % list.length;
    if (this.index === 0) this.useProxy = !this.useProxy;
    this.load();
  },

  reload() {
    clearTimeout(this._timer);
    this.load();
  },

  nextEpisode() {
    if (!this.meta || (this.meta.type !== "tv" && this.meta.type !== "anime")) return;
    const ep = (this.meta.episode || 1) + 1;
    const season = this.meta.season || 1;
    const item = (window.CATALOG || []).find((c) => String(c.id) === String(this.meta.id));
    const meta = item ? seriesMeta(item) : { episodes: 24, seasons: 3 };
    if (ep > meta.episodes) {
      if (season < meta.seasons) {
        this.open({
          ...this.meta,
          season: season + 1,
          episode: 1,
          title: `${this.meta.title.split("·")[0].trim()} · S${season + 1}E1`,
        });
      }
      return;
    }
    const base = this.meta.title.split("·")[0].trim();
    this.open({ ...this.meta, episode: ep, title: `${base} · S${season}E${ep}` });
  },

  pip() {
    const frame = this.frame;
    if (!frame) return;
    try {
      window.open(frame.src, "vortex_pip", "width=960,height=540");
    } catch {}
  },

  close() {
    clearTimeout(this._timer);
    const overlay = document.getElementById("playerOverlay");
    const frame = document.getElementById("playerFrame");
    if (frame) frame.src = "";
    overlay?.classList.remove("open");
    document.body.style.overflow = "";
  },
};
window.Player = Player;
