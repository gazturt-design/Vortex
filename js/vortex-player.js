/**
 * Vortex Player — mode VidSrc (sans upload)
 * Une seule UI Vortex. Derrière : resolve auto + proxy /api/watch + failover.
 * Aucun nom de lecteur tiers dans l'interface.
 */
(function () {
  var SERVERS = [
    function (id, type, s, e) {
      return type === "tv"
        ? "https://vidsrc.cc/v2/embed/tv/" + id + "/" + s + "/" + e
        : "https://vidsrc.cc/v2/embed/movie/" + id;
    },
    function (id, type, s, e) {
      return type === "tv"
        ? "https://vidsrc.me/embed/tv?tmdb=" + id + "&season=" + s + "&episode=" + e
        : "https://vidsrc.me/embed/movie?tmdb=" + id;
    },
    function (id, type, s, e) {
      return type === "tv"
        ? "https://vidsrc.to/embed/tv/" + id + "/" + s + "/" + e
        : "https://vidsrc.to/embed/movie/" + id;
    },
    function (id, type, s, e) {
      return type === "tv"
        ? "https://vidsrc.pm/embed/tv/" + id + "/" + s + "/" + e
        : "https://vidsrc.pm/embed/movie/" + id;
    },
    function (id, type, s, e) {
      return type === "tv"
        ? "https://vidlink.pro/tv/" + id + "/" + s + "/" + e
        : "https://vidlink.pro/movie/" + id;
    },
    function (id, type, s, e) {
      return type === "tv"
        ? "https://player.autoembed.cc/embed/tv/" + id + "/" + s + "/" + e
        : "https://player.autoembed.cc/embed/movie/" + id;
    },
    function (id, type, s, e) {
      return type === "tv"
        ? "https://embed.su/embed/tv/" + id + "/" + s + "/" + e
        : "https://embed.su/embed/movie/" + id;
    },
    function (id, type, s, e) {
      return type === "tv"
        ? "https://www.2embed.cc/embedtv/" + id + "?s=" + s + "&e=" + e
        : "https://www.2embed.cc/embed/" + id;
    },
    function (id, type, s, e) {
      return type === "tv"
        ? "https://multiembed.mov/directstream.php?video_id=" + id + "&tmdb=1&s=" + s + "&e=" + e
        : "https://multiembed.mov/directstream.php?video_id=" + id + "&tmdb=1";
    },
    function (id, type, s, e) {
      return type === "tv"
        ? "https://vidjoy.pro/embed/tv/" + id + "/" + s + "/" + e
        : "https://vidjoy.pro/embed/movie/" + id;
    },
  ];

  var idx = 0;
  var gen = 0;
  var loaded = false;
  var timer = null;
  var hideTimer = null;
  var current = null;

  function proxy(url) {
    var enc;
    try {
      enc = "b64." + btoa(unescape(encodeURIComponent(url)));
    } catch (e) {
      enc = url;
    }
    return "/api/watch?mode=fetch&u=" + encodeURIComponent(enc);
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
      '  <div class="vx-loading" id="vxLoading"><div class="vx-spinner"></div><p>Vortex Player</p><span id="vxLoadText">Connexion au flux…</span></div>' +
      '  <iframe id="vxFrame" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="origin"></iframe>' +
      "</div>" +
      '<div class="vx-bottom vx-bottom-lite">' +
      '  <span id="vxStatus">Vortex · auto</span>' +
      '  <span class="vx-hint">Si ça charge pas → bouton ↻</span>' +
      "</div>";
    ov.appendChild(root);

    document.getElementById("vxClose").onclick = closePlayer;
    document.getElementById("vxNext").onclick = function () {
      loadIndex(idx + 1, "manual");
    };
    document.getElementById("vxFs").onclick = function () {
      if (!document.fullscreenElement) ov.requestFullscreen && ov.requestFullscreen();
      else document.exitFullscreen && document.exitFullscreen();
    };

    var frame = document.getElementById("vxFrame");
    frame.addEventListener("load", function () {
      if (!frame.src || frame.src.indexOf("about:") === 0) return;
      loaded = true;
      if (timer) clearTimeout(timer);
      setLoading(false);
      var st = document.getElementById("vxStatus");
      if (st) st.textContent = "Vortex · flux " + (idx + 1) + "/" + SERVERS.length;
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
    if (!current) return;
    idx = ((i % SERVERS.length) + SERVERS.length) % SERVERS.length;
    loaded = false;
    var g = ++gen;
    var raw = SERVERS[idx](
      String(current.id),
      current.type,
      current.season || 1,
      current.ep || 1
    );
    setLoading(true, "Vortex · flux " + (idx + 1) + "…");
    var st = document.getElementById("vxStatus");
    if (st) st.textContent = "Vortex · tentative " + (idx + 1) + (reason ? " · " + reason : "");

    var frame = document.getElementById("vxFrame");
    if (!frame) return;
    if (timer) clearTimeout(timer);
    frame.src = proxy(raw);

    timer = setTimeout(function () {
      if (g !== gen || loaded) return;
      loadIndex(idx + 1, "auto");
    }, 11000);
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
      engine: "vortex-player",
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

    idx = 0;
    loadIndex(0);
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
  }

  function patch() {
    window.play = function (id, title, type, season, ep, poster) {
      openPlayer(id, title, type || "movie", season || 1, ep || 1, poster || "");
    };
    window.closePlayer = closePlayer;
    window.loadCurrentSource = function () {
      if (current) loadIndex(idx, "reload");
    };
    window.changeSource = function () {};
    window.tryNextSource = function () {
      loadIndex(idx + 1, "next");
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
