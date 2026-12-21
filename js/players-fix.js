/** Dual-path: direct + fetch proxy + expanded sources
 *  Utilise SOURCE_ORDER / VORTEX_SOURCES (sources-rank.js) si présent
 */
(function () {
  // Fallback si sources-rank n'est pas encore chargé
  let ORDER = [
    "vidsrc_cc", "smashystream", "vidplus", "multiembed",
    "vidsrc_to", "vidsrc_me", "vidlink", "2embed",
    "autoembed", "embedsu", "vidsrc_pm", "vidsrc_net",
    "nontongo", "vidjoy", "primewire", "moviesapi", "superembed"
  ];

  function getOrder() {
    if (window.VORTEX_SOURCES && window.VORTEX_SOURCES.length) return window.VORTEX_SOURCES;
    if (window.SOURCE_ORDER && window.SOURCE_ORDER.length) return window.SOURCE_ORDER;
    return ORDER;
  }

  function urls(source, id, type, season, ep) {
    id = String(id); season = season || 1; ep = ep || 1;
    const map = {
      vidsrc_to: { movie: `https://vidsrc.to/embed/movie/${id}`, tv: `https://vidsrc.to/embed/tv/${id}/${season}/${ep}` },
      vidsrc_me: { movie: `https://vidsrc.me/embed/movie?tmdb=${id}`, tv: `https://vidsrc.me/embed/tv?tmdb=${id}&season=${season}&episode=${ep}` },
      vidsrc_net: { movie: `https://vidsrc.net/embed/movie/${id}`, tv: `https://vidsrc.net/embed/tv/${id}/${season}/${ep}` },
      vidsrc_pm: { movie: `https://vidsrc.pm/embed/movie/${id}`, tv: `https://vidsrc.pm/embed/tv/${id}/${season}/${ep}` },
      vidsrc_cc: { movie: `https://vidsrc.cc/v2/embed/movie/${id}`, tv: `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${ep}` },
      embedsu: { movie: `https://embed.su/embed/movie/${id}`, tv: `https://embed.su/embed/tv/${id}/${season}/${ep}` },
      "2embed": { movie: `https://www.2embed.cc/embed/${id}`, tv: `https://www.2embed.cc/embedtv/${id}?s=${season}&e=${ep}` },
      vidlink: { movie: `https://vidlink.pro/movie/${id}`, tv: `https://vidlink.pro/tv/${id}/${season}/${ep}` },
      autoembed: { movie: `https://player.autoembed.cc/embed/movie/${id}`, tv: `https://player.autoembed.cc/embed/tv/${id}/${season}/${ep}` },
      nontongo: { movie: `https://www.nontongo.win/embed/movie/${id}`, tv: `https://www.nontongo.win/embed/tv/${id}/${season}/${ep}` },
      vidjoy: { movie: `https://vidjoy.pro/embed/movie/${id}`, tv: `https://vidjoy.pro/embed/tv/${id}/${season}/${ep}` },
      primewire: { movie: `https://www.primewire.tf/embed/movie?tmdb=${id}`, tv: `https://www.primewire.tf/embed/tv?tmdb=${id}&season=${season}&episode=${ep}` },
      multiembed: { movie: `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1`, tv: `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1&s=${season}&e=${ep}` },
      moviesapi: { movie: `https://moviesapi.club/movie/${id}`, tv: `https://moviesapi.club/tv/${id}-${season}-${ep}` },
      vidplus: { movie: `https://player.vidplus.to/embed/movie/${id}`, tv: `https://player.vidplus.to/embed/tv/${id}/${season}/${ep}` },
      smashystream: { movie: `https://player.smashy.stream/movie/${id}`, tv: `https://player.smashy.stream/tv/${id}?s=${season}&e=${ep}` },
      superembed: { movie: `https://multiembed.mov/?video_id=${id}&tmdb=1`, tv: `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${season}&e=${ep}` },
    };
    const e = map[source] || map.vidsrc_to;
    return type === "tv" ? e.tv : e.movie;
  }

  let forceMode = "auto";
  try {
    const s = localStorage.getItem("vx_net");
    if (s === "direct" || s === "cdi" || s === "auto") forceMode = s;
  } catch (e) {}
  let blocked = null;
  let probeDone = false;

  function isMobile() {
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
  }

  function probe() {
    return new Promise((resolve) => {
      if (probeDone && blocked !== null) return resolve(!blocked);
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        blocked = !ok;
        probeDone = true;
        try { sessionStorage.setItem("vx_blocked", blocked ? "1" : "0"); } catch (e) {}
        resolve(ok);
      };
      try {
        const cached = sessionStorage.getItem("vx_blocked");
        if (cached === "0") { blocked = false; probeDone = true; return resolve(true); }
        if (cached === "1") { blocked = true; probeDone = true; return resolve(false); }
      } catch (e) {}
      const img = new Image();
      const t = setTimeout(() => done(false), 2500);
      img.onload = () => { clearTimeout(t); done(true); };
      img.onerror = () => {
        clearTimeout(t);
        const ctrl = new AbortController();
        const t2 = setTimeout(() => { ctrl.abort(); done(false); }, 2000);
        fetch("https://vidsrc.to/favicon.ico", { mode: "no-cors", signal: ctrl.signal, cache: "no-store" })
          .then(() => { clearTimeout(t2); done(true); })
          .catch(() => { clearTimeout(t2); done(false); });
      };
      img.referrerPolicy = "no-referrer";
      img.src = "https://vidsrc.to/favicon.ico?t=" + Date.now();
    });
  }

  async function useCdi() {
    if (forceMode === "cdi") return true;
    if (forceMode === "direct") return false;
    if (isMobile() && blocked !== true) {
      const ok = await probe();
      return !ok;
    }
    const ok = await probe();
    return !ok;
  }

  function wrap(url, cdi) {
    if (!cdi) return url;
    let enc = url;
    try { enc = "b64." + btoa(unescape(encodeURIComponent(url))); } catch (e) {}
    return "/api/watch?mode=fetch&u=" + encodeURIComponent(enc);
  }

  let idx = 0, timer = null, gen = 0, loaded = false, wired = false, currentCdi = false;

  function wireFrame() {
    if (wired) return;
    const f = document.getElementById("playerFrame");
    if (!f) return;
    wired = true;
    f.addEventListener("load", () => {
      loaded = true;
      if (timer) { clearTimeout(timer); timer = null; }
    });
  }

  function setSrc(url) {
    const f = document.getElementById("playerFrame");
    if (!f) return;
    wireFrame();
    loaded = false;
    f.removeAttribute("sandbox");
    f.setAttribute("allow", "autoplay; fullscreen; encrypted-media; picture-in-picture");
    f.setAttribute("allowfullscreen", "true");
    f.setAttribute("referrerpolicy", "origin");
    f.src = url;
  }

  function syncSelectOptions() {
    const sel = document.getElementById("playerSource");
    if (!sel) return;
    const labels = {
      vidsrc_to: "VidSrc.to", vidsrc_me: "VidSrc.me", vidsrc_net: "VidSrc.net",
      vidsrc_pm: "VidSrc.pm", vidsrc_cc: "VidSrc.cc", embedsu: "Embed.su",
      "2embed": "2Embed", vidlink: "VidLink", autoembed: "AutoEmbed",
      nontongo: "Nontongo", vidjoy: "VidJoy", primewire: "PrimeWire",
      multiembed: "MultiEmbed", moviesapi: "MoviesAPI", vidplus: "VidPlus",
      smashystream: "Smashy", superembed: "SuperEmbed"
    };
    const current = sel.value;
    const order = getOrder();
    sel.innerHTML = "";
    order.forEach((id) => {
      const o = document.createElement("option");
      o.value = id;
      o.textContent = labels[id] || id;
      sel.appendChild(o);
    });
    if (order.indexOf(current) >= 0) sel.value = current;
  }

  async function load() {
    const cp = window.currentPlayer;
    if (!cp) return;
    if (timer) clearTimeout(timer);
    const g = ++gen;
    loaded = false;
    const order = getOrder();
    syncSelectOptions();
    const sel = document.getElementById("playerSource");
    let source = (sel && sel.value) || order[idx] || "vidsrc_cc";
    if (order.indexOf(source) >= 0) idx = order.indexOf(source);
    currentCdi = await useCdi();
    const raw = urls(source, cp.id, cp.type || "movie", cp.season || 1, cp.ep || 1);
    const finalUrl = wrap(raw, currentCdi);
    const title = document.getElementById("playerTitle");
    if (title) {
      title.textContent =
        (cp.title || "") +
        (cp.type === "tv" ? ` · S${cp.season || 1}E${cp.ep || 1}` : "") +
        " · " + source + (currentCdi ? " · CDI" : " · direct");
    }
    if (sel) sel.value = source;
    setSrc(finalUrl);
    timer = setTimeout(async () => {
      if (g !== gen || loaded || !window.currentPlayer) return;
      if (!currentCdi) {
        forceMode = "cdi";
        try {
          localStorage.setItem("vx_net", "cdi");
          sessionStorage.setItem("vx_blocked", "1");
        } catch (e) {}
        blocked = true;
        load();
        return;
      }
      idx = (idx + 1) % order.length;
      if (sel) sel.value = order[idx];
      load();
    }, currentCdi ? 16000 : 8000);
  }

  function patch() {
    if (typeof window.play !== "function" && typeof play !== "function") return false;
    const origPlay = window.play || play;
    window.play = function (id, title, type, season, ep, poster) {
      try {
        window.currentPlayer = {
          id, title, type: type || "movie",
          season: season || 1, ep: ep || 1, poster: poster || ""
        };
      } catch (e) {}
      try {
        const ov = document.getElementById("playerOverlay");
        if (ov) ov.classList.add("active");
        document.body.style.overflow = "hidden";
      } catch (e) {}
      try {
        if (typeof origPlay === "function") {
          window.loadCurrentSource = load;
          try { origPlay(id, title, type, season, ep, poster); } catch (e) {}
        }
      } catch (e) {}
      setTimeout(load, 20);
    };
    window.loadCurrentSource = load;
    window.changeSource = function () {
      const order = getOrder();
      const sel = document.getElementById("playerSource");
      if (sel) {
        const i = order.indexOf(sel.value);
        idx = i >= 0 ? i : 0;
      }
      load();
    };
    window.getPlayerUrl = urls;
    window.proxyEmbed = function (u) { return wrap(u, currentCdi); };
    window.tryNextSource = function () {
      if (loaded) return;
      const order = getOrder();
      idx = (idx + 1) % order.length;
      const sel = document.getElementById("playerSource");
      if (sel) sel.value = order[idx];
      load();
    };
    window.VORTEX_SOURCES = getOrder().slice();
    syncSelectOptions();
    return true;
  }

  function boot() {
    if (patch()) { probe(); return; }
    setTimeout(boot, 300);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 20));
  } else setTimeout(boot, 20);
  setTimeout(boot, 500);
  setTimeout(boot, 1500);

  window.vortexNet = function (mode) {
    if (mode === "direct" || mode === "cdi" || mode === "auto") {
      forceMode = mode;
      try {
        localStorage.setItem("vx_net", mode);
        if (mode === "direct") sessionStorage.setItem("vx_blocked", "0");
        if (mode === "cdi") sessionStorage.setItem("vx_blocked", "1");
        if (mode === "auto") sessionStorage.removeItem("vx_blocked");
      } catch (e) {}
      blocked = mode === "cdi" ? true : mode === "direct" ? false : null;
      probeDone = mode !== "auto";
    }
    if (window.currentPlayer) load();
    return forceMode;
  };
  window.vortexProxy = function (on) {
    return window.vortexNet(on ? "cdi" : "direct");
  };
})();
