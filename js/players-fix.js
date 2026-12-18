/** Lecteurs fiables — embed DIRECT (pas de rewrite HTML) */
(function () {
  const ORDER = [
    "vidsrc_to",
    "vidsrc_me",
    "vidsrc_net",
    "embedsu",
    "2embed",
    "vidlink",
    "autoembed",
    "vidsrc_pm",
    "nontongo",
    "vidjoy",
    "primewire",
    "multiembed",
  ];

  function urls(source, id, type, season, ep) {
    id = String(id);
    season = season || 1;
    ep = ep || 1;
    const map = {
      vidsrc_to: {
        movie: `https://vidsrc.to/embed/movie/${id}`,
        tv: `https://vidsrc.to/embed/tv/${id}/${season}/${ep}`,
      },
      vidsrc_me: {
        movie: `https://vidsrc.me/embed/movie?tmdb=${id}`,
        tv: `https://vidsrc.me/embed/tv?tmdb=${id}&season=${season}&episode=${ep}`,
      },
      vidsrc_net: {
        movie: `https://vidsrc.net/embed/movie/${id}`,
        tv: `https://vidsrc.net/embed/tv/${id}/${season}/${ep}`,
      },
      embedsu: {
        movie: `https://embed.su/embed/movie/${id}`,
        tv: `https://embed.su/embed/tv/${id}/${season}/${ep}`,
      },
      "2embed": {
        movie: `https://www.2embed.cc/embed/${id}`,
        tv: `https://www.2embed.cc/embedtv/${id}?s=${season}&e=${ep}`,
      },
      vidlink: {
        movie: `https://vidlink.pro/movie/${id}`,
        tv: `https://vidlink.pro/tv/${id}/${season}/${ep}`,
      },
      autoembed: {
        movie: `https://player.autoembed.cc/embed/movie/${id}`,
        tv: `https://player.autoembed.cc/embed/tv/${id}/${season}/${ep}`,
      },
      vidsrc_pm: {
        movie: `https://vidsrc.pm/embed/movie/${id}`,
        tv: `https://vidsrc.pm/embed/tv/${id}/${season}/${ep}`,
      },
      nontongo: {
        movie: `https://www.nontongo.win/embed/movie/${id}`,
        tv: `https://www.nontongo.win/embed/tv/${id}/${season}/${ep}`,
      },
      vidjoy: {
        movie: `https://vidjoy.pro/embed/movie/${id}`,
        tv: `https://vidjoy.pro/embed/tv/${id}/${season}/${ep}`,
      },
      primewire: {
        movie: `https://www.primewire.tf/embed/movie?tmdb=${id}`,
        tv: `https://www.primewire.tf/embed/tv?tmdb=${id}&season=${season}&episode=${ep}`,
      },
      multiembed: {
        movie: `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1`,
        tv: `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1&s=${season}&e=${ep}`,
      },
    };
    const e = map[source] || map.vidsrc_to;
    return type === "tv" ? e.tv : e.movie;
  }

  function wantProxy() {
    try {
      if (localStorage.getItem("vx_proxy") === "1") return true;
      if (localStorage.getItem("vx_proxy") === "0") return false;
    } catch (e) {}
    const h = location.hostname || "";
    if (/edutice|pronote|ac-|\.sch\.|education/i.test(h)) return true;
    return false;
  }

  function wrap(url) {
    if (!wantProxy()) return url;
    let enc = url;
    try {
      enc = "b64." + btoa(unescape(encodeURIComponent(url)));
    } catch (e) {}
    return "/api/watch?mode=shell&u=" + encodeURIComponent(enc);
  }

  let idx = 0;
  let timer = null;
  let gen = 0;
  let loaded = false;
  let wired = false;

  function wireFrame() {
    if (wired) return;
    const f = document.getElementById("playerFrame");
    if (!f) return;
    wired = true;
    f.addEventListener("load", () => {
      loaded = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    });
  }

  function setSrc(url) {
    const f = document.getElementById("playerFrame");
    if (!f) return;
    wireFrame();
    loaded = false;
    f.removeAttribute("sandbox");
    f.setAttribute(
      "allow",
      "autoplay; fullscreen; encrypted-media; picture-in-picture; clipboard-read; clipboard-write"
    );
    f.setAttribute("allowfullscreen", "true");
    f.setAttribute("referrerpolicy", "origin");
    f.src = url;
  }

  function load() {
    const cp = window.currentPlayer;
    if (!cp) return;
    if (timer) clearTimeout(timer);
    const g = ++gen;
    loaded = false;
    const sel = document.getElementById("playerSource");
    let source = (sel && sel.value) || ORDER[idx] || "vidsrc_to";
    if (ORDER.indexOf(source) >= 0) idx = ORDER.indexOf(source);
    const raw = urls(source, cp.id, cp.type || "movie", cp.season || 1, cp.ep || 1);
    const finalUrl = wrap(raw);
    const title = document.getElementById("playerTitle");
    if (title) {
      title.textContent =
        (cp.title || "") +
        (cp.type === "tv" ? ` \u00b7 S${cp.season || 1}E${cp.ep || 1}` : "") +
        " \u00b7 " +
        source +
        (wantProxy() ? "/shell" : "/direct");
    }
    if (sel) sel.value = source;
    setSrc(finalUrl);
    timer = setTimeout(() => {
      if (g !== gen || loaded || !window.currentPlayer) return;
      idx = (idx + 1) % ORDER.length;
      if (sel) sel.value = ORDER[idx];
      load();
    }, 12000);
  }

  function patch() {
    if (typeof window.play !== "function" && typeof play !== "function") return false;
    const origPlay = window.play || play;
    window.play = function (id, title, type, season, ep, poster) {
      window.USE_PROXY = wantProxy();
      try {
        window.currentPlayer = {
          id,
          title,
          type: type || "movie",
          season: season || 1,
          ep: ep || 1,
          poster: poster || "",
        };
      } catch (e) {}
      try {
        const ov = document.getElementById("playerOverlay");
        if (ov) ov.classList.add("active");
        document.body.style.overflow = "hidden";
      } catch (e) {}
      try {
        if (typeof origPlay === "function") {
          window.loadCurrentSource = function () {
            load();
          };
          try {
            origPlay(id, title, type, season, ep, poster);
          } catch (e) {
            load();
          }
          window.loadCurrentSource = load;
        } else load();
      } catch (e) {
        load();
      }
      setTimeout(load, 30);
    };

    window.loadCurrentSource = load;
    window.changeSource = function () {
      const sel = document.getElementById("playerSource");
      if (sel) {
        const i = ORDER.indexOf(sel.value);
        idx = i >= 0 ? i : 0;
      }
      load();
    };
    window.getPlayerUrl = function (source, id, type, season, ep) {
      return urls(source, id, type, season, ep);
    };
    window.proxyEmbed = function (u) {
      return wrap(u);
    };
    window.tryNextSource = function () {
      if (loaded) return;
      idx = (idx + 1) % ORDER.length;
      const sel = document.getElementById("playerSource");
      if (sel) sel.value = ORDER[idx];
      load();
    };
    return true;
  }

  function boot() {
    if (patch()) return;
    setTimeout(boot, 300);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 20));
  } else setTimeout(boot, 20);
  setTimeout(boot, 500);
  setTimeout(boot, 1500);

  window.vortexProxy = function (on) {
    try {
      localStorage.setItem("vx_proxy", on ? "1" : "0");
    } catch (e) {}
    window.USE_PROXY = !!on;
    if (window.currentPlayer) load();
    return wantProxy();
  };
})();
