/**
 * Vortex Player — smart flux
 * Évite "Sorry you have been blocked" : direct navigateur d'abord,
 * puis shell proxy (pas de fetch HTML serveur = moins de Cloudflare ban).
 */
(function () {
  var CATALOG = [
    { id: "cc", rank: 1, weight: 10, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://vidsrc.cc/v2/embed/tv/" + id + "/" + s + "/" + e
        : "https://vidsrc.cc/v2/embed/movie/" + id;
    }},
    { id: "me", rank: 2, weight: 9, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://vidsrc.me/embed/tv?tmdb=" + id + "&season=" + s + "&episode=" + e
        : "https://vidsrc.me/embed/movie?tmdb=" + id;
    }},
    { id: "to", rank: 3, weight: 8, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://vidsrc.to/embed/tv/" + id + "/" + s + "/" + e
        : "https://vidsrc.to/embed/movie/" + id;
    }},
    { id: "link", rank: 4, weight: 8, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://vidlink.pro/tv/" + id + "/" + s + "/" + e
        : "https://vidlink.pro/movie/" + id;
    }},
    { id: "auto", rank: 5, weight: 7, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://player.autoembed.cc/embed/tv/" + id + "/" + s + "/" + e
        : "https://player.autoembed.cc/embed/movie/" + id;
    }},
    { id: "pm", rank: 6, weight: 7, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://vidsrc.pm/embed/tv/" + id + "/" + s + "/" + e
        : "https://vidsrc.pm/embed/movie/" + id;
    }},
    { id: "su", rank: 7, weight: 6, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://embed.su/embed/tv/" + id + "/" + s + "/" + e
        : "https://embed.su/embed/movie/" + id;
    }},
    { id: "2e", rank: 8, weight: 6, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://www.2embed.cc/embedtv/" + id + "?s=" + s + "&e=" + e
        : "https://www.2embed.cc/embed/" + id;
    }},
    { id: "multi", rank: 9, weight: 5, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://multiembed.mov/directstream.php?video_id=" + id + "&tmdb=1&s=" + s + "&e=" + e
        : "https://multiembed.mov/directstream.php?video_id=" + id + "&tmdb=1";
    }},
    { id: "joy", rank: 10, weight: 5, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://vidjoy.pro/embed/tv/" + id + "/" + s + "/" + e
        : "https://vidjoy.pro/embed/movie/" + id;
    }},
    { id: "smash", rank: 11, weight: 4, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://player.smashy.stream/tv/" + id + "?s=" + s + "&e=" + e
        : "https://player.smashy.stream/movie/" + id;
    }},
    { id: "plus", rank: 12, weight: 4, build: function (id, type, s, e) {
      return type === "tv"
        ? "https://player.vidplus.to/embed/tv/" + id + "/" + s + "/" + e
        : "https://player.vidplus.to/embed/movie/" + id;
    }},
  ];

  var queue = [];
  var queueIndex = 0;
  var gen = 0;
  var loaded = false;
  var timer = null;
  var hideTimer = null;
  var current = null;
  // path: 0 = direct (navigateur), 1 = shell proxy
  var pathMode = 0;

  function titleKey(c) {
    if (!c) return "";
    if (c.type === "tv") return "tv:" + c.id + ":" + (c.season || 1) + ":" + (c.ep || 1);
    return "movie:" + c.id;
  }

  function readMemory() {
    try {
      return JSON.parse(localStorage.getItem("vx_best_flux") || "{}");
    } catch (e) {
      return {};
    }
  }

  function writeMemory(key, sourceId) {
    try {
      var m = readMemory();
      m[key] = { id: sourceId, t: Date.now(), path: pathMode };
      var keys = Object.keys(m);
      if (keys.length > 80) {
        keys
          .sort(function (a, b) { return (m[a].t || 0) - (m[b].t || 0); })
          .slice(0, keys.length - 60)
          .forEach(function (k) { delete m[k]; });
      }
      localStorage.setItem("vx_best_flux", JSON.stringify(m));
    } catch (e) {}
  }

  function readStats() {
    try {
      return JSON.parse(localStorage.getItem("vx_flux_stats") || "{}");
    } catch (e) {
      return {};
    }
  }

  function bumpStat(sourceId, ok) {
    try {
      var st = readStats();
      if (!st[sourceId]) st[sourceId] = { ok: 0, fail: 0 };
      if (ok) st[sourceId].ok++;
      else st[sourceId].fail++;
      localStorage.setItem("vx_flux_stats", JSON.stringify(st));
    } catch (e) {}
  }

  function scoreOf(entry) {
    var st = readStats()[entry.id] || { ok: 0, fail: 0 };
    var total = st.ok + st.fail;
    var success = total ? st.ok / total : 0.55;
    return entry.weight * 2 + success * 8 - entry.rank * 0.3 + Math.random() * 1.2;
  }

  function buildQueue(c) {
    var key = titleKey(c);
    var mem = readMemory()[key];
    var list = CATALOG.slice();
    list.sort(function (a, b) { return scoreOf(b) - scoreOf(a); });
    if (mem && mem.id) {
      list.sort(function (a, b) {
        if (a.id === mem.id) return -1;
        if (b.id === mem.id) return 1;
        return 0;
      });
      if (typeof mem.path === "number") pathMode = mem.path;
    }
    if (list.length > 3 && Math.random() > 0.5) {
      var t = list[1];
      list[1] = list[2];
      list[2] = t;
    }
    return list;
  }

  /** direct = iframe raw (évite ban IP Vercel). shell = petit wrapper same-origin. */
  function frameUrl(raw) {
    if (pathMode === 0) return raw;
    var enc;
    try {
      enc = "b64." + btoa(unescape(encodeURIComponent(raw)));
    } catch (e) {
      enc = raw;
    }
    return "/api/watch?mode=shell&u=" + encodeURIComponent(enc);
  }

  function ensureDom() {
    var ov = document.getElementById("playerOverlay");
    if (!ov) return null;
    var root = document.getElementById("vxPlayerRoot");
    if (root) return root;

    root = document.createElement("div");
    root.id = "vxPlayerRoot";
    root.className = "vx-player";
    root.innerHTML =
      '<div class="vx-top">' +
      '  <div class="vx-brand">VORTEX<span>Player</span></div>' +
      '  <div class="vx-heading" id="vxTitle">—</div>' +
      '  <button type="button" class="vx-icon-btn" id="vxNext" title="Source suivante">↻</button>' +
      '  <button type="button" class="vx-icon-btn" id="vxFs" title="Plein écran">⛶</button>' +
      '  <button type="button" class="vx-icon-btn close" id="vxClose" title="Fermer">✕</button>' +
      "</div>" +
      '<div class="vx-stage">' +
      '  <div class="vx-loading" id="vxLoading"><div class="vx-spinner"></div><p>Vortex Player</p><span id="vxLoadText">Recherche du meilleur flux…</span></div>' +
      '  <iframe id="vxFrame" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="origin"></iframe>' +
      "</div>" +
      '<div class="vx-bottom vx-bottom-lite">' +
      '  <span id="vxStatus">Vortex · smart</span>' +
      '  <span class="vx-hint">Direct · sans blocage proxy</span>' +
      "</div>";
    ov.appendChild(root);

    document.getElementById("vxClose").onclick = closePlayer;
    document.getElementById("vxNext").onclick = function () {
      if (queue[queueIndex]) bumpStat(queue[queueIndex].id, false);
      // alterne path si on galère
      if (queueIndex >= 2) pathMode = pathMode === 0 ? 1 : 0;
      loadIndex(queueIndex + 1, "manual");
    };
    document.getElementById("vxFs").onclick = function () {
      if (!document.fullscreenElement) ov.requestFullscreen && ov.requestFullscreen();
      else document.exitFullscreen && document.exitFullscreen();
    };

    var frame = document.getElementById("vxFrame");
    frame.addEventListener("load", function () {
      if (!frame.src || frame.src.indexOf("about:") === 0) return;
      // load event ≠ succès réel, mais on arrête le spam de failover trop tôt
      // délai court puis on considère OK si pas d'erreur navigateur
      setTimeout(function () {
        if (!current) return;
        loaded = true;
        if (timer) clearTimeout(timer);
        setLoading(false);
        var entry = queue[queueIndex];
        if (entry) {
          bumpStat(entry.id, true);
          writeMemory(titleKey(current), entry.id);
        }
        var st = document.getElementById("vxStatus");
        if (st) {
          st.textContent =
            "Vortex · flux " + (queueIndex + 1) + "/" + queue.length +
            (pathMode === 0 ? " · direct" : " · shell");
        }
      }, 600);
    });

    root.addEventListener("mousemove", showChrome);
    root.addEventListener("touchstart", showChrome, { passive: true });
    return root;
  }

  function showChrome() {
    var root = document.getElementById("vxPlayerRoot");
    if (!root) return;
    root.classList.remove("hide-chrome");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      root.classList.add("hide-chrome");
    }, 3000);
  }

  function setLoading(on, text) {
    var el = document.getElementById("vxLoading");
    var t = document.getElementById("vxLoadText");
    if (t && text) t.textContent = text;
    if (el) el.classList.toggle("hide", !on);
  }

  function loadIndex(i, reason) {
    if (!current || !queue.length) return;
    queueIndex = ((i % queue.length) + queue.length) % queue.length;
    loaded = false;
    var g = ++gen;
    var entry = queue[queueIndex];
    var raw = entry.build(
      String(current.id),
      current.type,
      current.season || 1,
      current.ep || 1
    );

    setLoading(
      true,
      "Meilleur flux · " + (queueIndex + 1) + "/" + queue.length +
        (pathMode === 0 ? " · direct" : " · shell")
    );
    var st = document.getElementById("vxStatus");
    if (st) {
      st.textContent = "Vortex · essai " + (queueIndex + 1) + (reason ? " · " + reason : "");
    }

    var frame = document.getElementById("vxFrame");
    if (!frame) return;
    if (timer) clearTimeout(timer);
    frame.src = frameUrl(raw);

    timer = setTimeout(function () {
      if (g !== gen || loaded) return;
      bumpStat(entry.id, false);
      // après plusieurs fails en direct → passe en shell
      if (queueIndex >= 3 && pathMode === 0) pathMode = 1;
      loadIndex(queueIndex + 1, "auto");
    }, 9000);
  }

  function openPlayer(id, title, type, season, ep, poster) {
    ensureDom();
    current = {
      id: id,
      title: title || "",
      type: type || "movie",
      season: season || 1,
      ep: ep || 1,
      poster: poster || "",
    };
    window.currentPlayer = {
      id: current.id,
      title: current.title,
      type: current.type,
      season: current.season,
      ep: current.ep,
      poster: current.poster,
      engine: "vortex-smart",
    };

    var ov = document.getElementById("playerOverlay");
    if (ov) {
      ov.classList.add("active", "vortex-player-mode");
      document.body.style.overflow = "hidden";
    }
    var titleEl = document.getElementById("vxTitle");
    if (titleEl) {
      titleEl.textContent =
        current.title +
        (current.type === "tv" ? " · S" + current.season + "E" + current.ep : "");
    }

    try {
      if (typeof addToHistory === "function") {
        addToHistory({
          id: current.id,
          title: current.title,
          media_type: current.type,
          poster_path: current.poster,
          progress: 12,
          season: current.season,
          episode: current.ep,
        });
      }
    } catch (e) {}

    pathMode = 0;
    queue = buildQueue(current);
    queueIndex = 0;
    loadIndex(0, "smart");
    showChrome();
  }

  function closePlayer() {
    if (timer) clearTimeout(timer);
    gen++;
    var frame = document.getElementById("vxFrame");
    if (frame) frame.src = "";
    var ov = document.getElementById("playerOverlay");
    if (ov) ov.classList.remove("active", "vortex-player-mode");
    document.body.style.overflow = "";
    window.currentPlayer = null;
    current = null;
    queue = [];
  }

  function patch() {
    window.play = function (id, title, type, season, ep, poster) {
      openPlayer(id, title, type || "movie", season || 1, ep || 1, poster || "");
    };
    window.closePlayer = closePlayer;
    window.loadCurrentSource = function () {
      if (current) {
        queue = buildQueue(current);
        loadIndex(0, "reload");
      }
    };
    window.changeSource = function () {};
    window.tryNextSource = function () {
      loadIndex(queueIndex + 1, "next");
    };
  }

  function boot(n) {
    n = n || 0;
    patch();
    if (n < 40) setTimeout(function () { boot(n + 1); }, 300);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 10); });
  } else setTimeout(boot, 10);

  window.VortexPlayer = { open: openPlayer, close: closePlayer };
})();
