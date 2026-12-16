const Player = {
  sources: {
    movie: [
      (id) => `https://vidsrc.me/embed/movie/${id}`,
      (id) => `https://vidsrc.to/embed/movie/${id}`,
      (id) => `https://vidsrc.xyz/embed/movie/${id}`,
      (id) => `https://www.2embed.cc/embed/${id}`,
      (id) => `https://multiembed.mov/?video_id=${id}&tmdb=1`,
      (id) => `https://embed.su/embed/movie/${id}`,
      (id) => `https://vidlink.pro/movie/${id}`,
      (id) => `https://moviesapi.club/movie/${id}`,
    ],
    tv: [
      (id, s, e) => `https://vidsrc.me/embed/tv/${id}/${s}/${e}`,
      (id, s, e) => `https://vidsrc.to/embed/tv/${id}/${s}/${e}`,
      (id, s, e) => `https://vidsrc.xyz/embed/tv/${id}/${s}-${e}`,
      (id, s, e) => `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}`,
      (id, s, e) => `https://embed.su/embed/tv/${id}/${s}/${e}`,
      (id, s, e) => `https://vidlink.pro/tv/${id}/${s}/${e}`,
      (id, s, e) => `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}`,
    ],
    anime: [
      (anilistId, ep) => `https://vidsrc.me/embed/anime/${anilistId}/${ep}`,
      (anilistId, ep) => `https://vidsrc.me/embed/anime/${anilistId}/${ep}/1`,
      (anilistId, ep) => `https://player.vidplus.to/embed/anime/${anilistId}/${ep}`,
      (anilistId, ep) => `https://vidsrc.to/embed/anime/${anilistId}/${ep}`,
    ],
  },
  index: 0,
  kind: "movie",
  args: [],
  frame: null,

  open({ id, title, type = "movie", season = 1, episode = 1, anilist }) {
    const overlay = document.getElementById("playerOverlay");
    const frame = document.getElementById("playerFrame");
    const titleEl = document.getElementById("playerTitle");
    const status = document.getElementById("playerStatus");
    if (!overlay || !frame) return;
    this.frame = frame;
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
    this.index = 0;
    this.load();
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
    Cookie.remember("last_watch", { id, title, type, season, episode, anilist, t: Date.now() });
  },

  load() {
    const list = this.sources[this.kind] || this.sources.movie;
    const fn = list[this.index % list.length];
    const url = fn(...this.args);
    const frame = this.frame;
    const status = document.getElementById("playerStatus");
    const label = document.getElementById("sourceLabel");
    if (label) label.textContent = `Source ${(this.index % list.length) + 1}/${list.length}`;
    if (status) {
      status.textContent = "Chargement du lecteur…";
      status.classList.remove("hidden");
    }
    frame.onload = () => status && status.classList.add("hidden");
    frame.onerror = () => {
      if (status) status.textContent = "Source indisponible — essaie « Source suivante »";
    };
    frame.src = url;
  },

  next() {
    const list = this.sources[this.kind] || this.sources.movie;
    this.index = (this.index + 1) % list.length;
    this.load();
  },

  reload() {
    const frame = this.frame;
    if (!frame) return;
    const s = frame.src;
    frame.src = "about:blank";
    setTimeout(() => { frame.src = s; }, 60);
  },

  close() {
    const overlay = document.getElementById("playerOverlay");
    const frame = this.frame;
    if (overlay) overlay.classList.remove("open");
    document.body.style.overflow = "";
    if (frame) setTimeout(() => { frame.src = "about:blank"; }, 250);
  },
};

window.Player = Player;
