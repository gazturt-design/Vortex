/**
 * Vortex Player — lecteur exclusif pour tout le catalogue.
 * Intercepte play() et charge le shell Vortex (iframe same-origin /player.html).
 */
(function () {
  var STYLE_ID = "vortexPlayerAppCss";

  function ensureCss() {
    if (document.getElementById(STYLE_ID)) return;
    var l = document.createElement("link");
    l.id = STYLE_ID;
    l.rel = "stylesheet";
    l.href = "css/vortex-player.css";
    document.head.appendChild(l);
  }

  function playerUrl(id, title, type, season, ep) {
    var q = new URLSearchParams({
      id: String(id),
      type: type || "movie",
      s: String(season || 1),
      e: String(ep || 1),
      title: title || "",
    });
    return "/player.html?" + q.toString();
  }

  function openVortexPlayer(id, title, type, season, ep, poster) {
    ensureCss();
    type = type || "movie";
    season = season || 1;
    ep = ep || 1;

    window.currentPlayer = {
      id: id,
      title: title,
      type: type,
      season: season,
      ep: ep,
      poster: poster || "",
      engine: "vortex-player",
    };

    var ov = document.getElementById("playerOverlay");
    var frame = document.getElementById("playerFrame");
    var titleEl = document.getElementById("playerTitle");
    var sel = document.getElementById("playerSource");

    if (ov) {
      ov.classList.add("active", "vortex-player-mode");
      document.body.style.overflow = "hidden";
    }
    if (titleEl) {
      titleEl.textContent =
        (title || "") +
        (type === "tv" ? " · S" + season + "E" + ep : "");
    }
    if (sel) {
      sel.style.display = "none";
    }

    // Hide legacy header buttons noise if any
    var url = playerUrl(id, title, type, season, ep);
    if (frame) {
      frame.removeAttribute("sandbox");
      frame.setAttribute("allow", "autoplay; fullscreen; encrypted-media; picture-in-picture");
      frame.src = url;
    }

    try {
      if (typeof addToHistory === "function") {
        addToHistory({
          id: id,
          title: title,
          media_type: type,
          poster_path: poster || "",
          progress: 15,
          season: season,
          episode: ep,
        });
      }
    } catch (e) {}
  }

  function closeVortexPlayer() {
    var ov = document.getElementById("playerOverlay");
    var frame = document.getElementById("playerFrame");
    var sel = document.getElementById("playerSource");
    if (frame) frame.src = "";
    if (ov) ov.classList.remove("active", "vortex-player-mode");
    if (sel) sel.style.display = "";
    document.body.style.overflow = "";
    window.currentPlayer = null;
  }

  function patch() {
    // Always win over other player patches by re-applying
    window.play = function (id, title, type, season, ep, poster) {
      openVortexPlayer(id, title, type || "movie", season || 1, ep || 1, poster || "");
    };
    window.closePlayer = function () {
      closeVortexPlayer();
    };
    window.loadCurrentSource = function () {
      var p = window.currentPlayer;
      if (!p) return;
      openVortexPlayer(p.id, p.title, p.type, p.season, p.ep, p.poster);
    };
    window.changeSource = function () {
      /* sources gérées dans player.html */
    };
    window.tryNextSource = function () {
      /* géré dans Vortex Player page */
    };
    return true;
  }

  window.addEventListener("message", function (ev) {
    if (ev && ev.data && ev.data.type === "vortex-player-close") {
      closeVortexPlayer();
    }
  });

  function boot(n) {
    n = n || 0;
    patch();
    if (n < 25) setTimeout(function () { boot(n + 1); }, 400);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 30); });
  } else setTimeout(boot, 30);
  setTimeout(boot, 800);
  setTimeout(boot, 2500);

  window.VortexPlayer = {
    open: openVortexPlayer,
    close: closeVortexPlayer,
    url: playerUrl,
  };
})();
