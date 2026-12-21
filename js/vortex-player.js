/**
 * Vortex Player client — uses vidsrc-style embeds on same origin
 * /embed/movie/{id}
 * /embed/tv/{id}/{season}/{episode}
 */
(function () {
  function embedUrl(id, type, season, ep) {
    id = String(id);
    if ((type || "movie") === "tv") {
      return "/embed/tv/" + id + "/" + (season || 1) + "/" + (ep || 1);
    }
    return "/embed/movie/" + id;
  }

  function openVortexPlayer(id, title, type, season, ep, poster) {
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
        "Vortex Player · " +
        (title || "") +
        (type === "tv" ? " · S" + season + "E" + ep : "");
    }
    if (sel) sel.style.display = "none";

    if (frame) {
      frame.removeAttribute("sandbox");
      frame.setAttribute(
        "allow",
        "autoplay; fullscreen; encrypted-media; picture-in-picture"
      );
      frame.src = embedUrl(id, type, season, ep);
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
    window.play = function (id, title, type, season, ep, poster) {
      openVortexPlayer(id, title, type || "movie", season || 1, ep || 1, poster || "");
    };
    window.closePlayer = closeVortexPlayer;
    window.loadCurrentSource = function () {
      var p = window.currentPlayer;
      if (!p) return;
      openVortexPlayer(p.id, p.title, p.type, p.season, p.ep, p.poster);
    };
    window.changeSource = function () {};
    window.tryNextSource = function () {};
    window.getVortexEmbed = embedUrl;
    return true;
  }

  function boot(n) {
    n = n || 0;
    patch();
    if (n < 30) setTimeout(function () { boot(n + 1); }, 400);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 20); });
  } else setTimeout(boot, 20);
  setTimeout(boot, 600);
  setTimeout(boot, 2000);

  window.VortexPlayer = {
    open: openVortexPlayer,
    close: closeVortexPlayer,
    embed: embedUrl,
  };
})();
