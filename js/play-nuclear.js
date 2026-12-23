/** Nuclear play — iframe sans sandbox, embeds qui marchent */
(function () {
  var SOURCES = [
    {
      key: "vidsrc_to",
      label: "VidSrc.to ★★★",
      movie: function (id) {
        return "https://vidsrc.to/embed/movie/" + id;
      },
      tv: function (id, s, e) {
        return "https://vidsrc.to/embed/tv/" + id + "/" + s + "/" + e;
      }
    },
    {
      key: "vidsrc_cc",
      label: "VidSrc.cc ★★★",
      movie: function (id) {
        return "https://vidsrc.cc/v2/embed/movie/" + id;
      },
      tv: function (id, s, e) {
        return "https://vidsrc.cc/v2/embed/tv/" + id + "/" + s + "/" + e;
      }
    },
    {
      key: "vidlink",
      label: "VidLink ★★★",
      movie: function (id) {
        return "https://vidlink.pro/movie/" + id;
      },
      tv: function (id, s, e) {
        return "https://vidlink.pro/tv/" + id + "/" + s + "/" + e;
      }
    },
    {
      key: "multiembed",
      label: "MultiEmbed ★★★",
      movie: function (id) {
        return "https://multiembed.mov/?video_id=" + id + "&tmdb=1";
      },
      tv: function (id, s, e) {
        return (
          "https://multiembed.mov/?video_id=" +
          id +
          "&tmdb=1&s=" +
          s +
          "&e=" +
          e
        );
      }
    },
    {
      key: "2embed",
      label: "2Embed ★★",
      movie: function (id) {
        return "https://www.2embed.cc/embed/" + id;
      },
      tv: function (id, s, e) {
        return "https://www.2embed.cc/embedtv/" + id + "&s=" + s + "&e=" + e;
      }
    },
    {
      key: "embedsu",
      label: "Embed.su ★★",
      movie: function (id) {
        return "https://embed.su/embed/movie/" + id;
      },
      tv: function (id, s, e) {
        return "https://embed.su/embed/tv/" + id + "/" + s + "/" + e;
      }
    },
    {
      key: "111movies",
      label: "111Movies ★★",
      movie: function (id) {
        return "https://111movies.com/movie/" + id;
      },
      tv: function (id, s, e) {
        return "https://111movies.com/tv/" + id + "/" + s + "/" + e;
      }
    },
    {
      key: "autoembed",
      label: "AutoEmbed ★★",
      movie: function (id) {
        return "https://player.autoembed.cc/embed/movie/" + id;
      },
      tv: function (id, s, e) {
        return "https://player.autoembed.cc/embed/tv/" + id + "/" + s + "/" + e;
      }
    },
    {
      key: "peachify",
      label: "Peachify ★",
      movie: function (id) {
        return "https://peachify.net/movie/" + id;
      },
      tv: function (id, s, e) {
        return "https://peachify.net/tv/" + id + "/" + s + "/" + e;
      }
    }
  ];

  var srcIdx = 0;
  var closing = false;

  function css() {
    if (document.getElementById("vxPlayNuclearCss")) return;
    var s = document.createElement("style");
    s.id = "vxPlayNuclearCss";
    s.textContent =
      "#playerOverlay.player-overlay{" +
      "display:none;flex-direction:column;position:fixed;inset:0;z-index:99999;" +
      "background:#000;width:100%;height:100%}" +
      "#playerOverlay.player-overlay.active{" +
      "display:flex!important;pointer-events:auto!important;visibility:visible!important;" +
      "animation:vxPlayerIn .38s cubic-bezier(.22,1,.36,1) both}" +
      "#playerOverlay.player-overlay.vx-out{animation:vxPlayerOut .28s ease both!important}" +
      "@keyframes vxPlayerIn{from{opacity:0}to{opacity:1}}" +
      "@keyframes vxPlayerOut{from{opacity:1}to{opacity:0}}" +
      "#playerOverlay #playerFrame," +
      "#playerOverlay iframe#playerFrame{" +
      "flex:1 1 auto!important;width:100%!important;height:100%!important;" +
      "min-height:60vh!important;border:0!important;background:#000!important}" +
      "#playerOverlay .player-header{position:relative;z-index:2;flex:0 0 auto}";
    document.head.appendChild(s);
  }

  function normType(t) {
    t = (t || "movie").toLowerCase();
    if (t === "anime" || t === "serie" || t === "series" || t === "show") return "tv";
    return t === "tv" ? "tv" : "movie";
  }

  function buildUrl(key, id, type, season, ep) {
    id = String(id);
    type = normType(type);
    season = Math.max(1, parseInt(season, 10) || 1);
    ep = Math.max(1, parseInt(ep, 10) || 1);
    var src = SOURCES[0];
    for (var i = 0; i < SOURCES.length; i++) {
      if (SOURCES[i].key === key) {
        src = SOURCES[i];
        break;
      }
    }
    return type === "tv" ? src.tv(id, season, ep) : src.movie(id);
  }

  function fillSelect() {
    var sel = document.getElementById("playerSource");
    if (!sel) return;
    var cur = sel.value;
    sel.innerHTML = "";
    SOURCES.forEach(function (s) {
      var o = document.createElement("option");
      o.value = s.key;
      o.textContent = s.label;
      sel.appendChild(o);
    });
    if (cur && SOURCES.some(function (s) { return s.key === cur; })) sel.value = cur;
    else sel.value = SOURCES[0].key;
  }

  /** Recreate iframe WITHOUT sandbox — required by vidsrc/peachify/vidrift */
  function cleanFrame() {
    var old = document.getElementById("playerFrame");
    if (!old || !old.parentNode) return null;
    var parent = old.parentNode;
    var f = document.createElement("iframe");
    f.id = "playerFrame";
    f.setAttribute(
      "allow",
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share; " +
        "fullscreen *"
    );
    f.setAttribute("allowfullscreen", "true");
    f.setAttribute("webkitallowfullscreen", "true");
    f.setAttribute("mozallowfullscreen", "true");
    f.setAttribute("frameborder", "0");
    f.setAttribute("scrolling", "no");
    f.setAttribute("loading", "eager");
    // critical: never set sandbox
    f.removeAttribute("sandbox");
    f.style.cssText =
      "flex:1;width:100%;height:100%;min-height:60vh;border:0;background:#000";
    parent.replaceChild(f, old);
    return f;
  }

  function stripSandboxLoop() {
    var f = document.getElementById("playerFrame");
    if (f && f.hasAttribute("sandbox")) {
      f.removeAttribute("sandbox");
    }
  }

  function openOverlay() {
    css();
    closing = false;
    var ov = document.getElementById("playerOverlay");
    if (!ov) return null;
    ov.classList.remove("vx-out");
    ov.classList.remove("active");
    void ov.offsetWidth;
    ov.classList.add("active");
    ov.style.display = "flex";
    return ov;
  }

  function setFrame(url) {
    var frame = cleanFrame();
    if (!frame) {
      frame = document.getElementById("playerFrame");
      if (!frame) return;
      frame.removeAttribute("sandbox");
    }
    frame.removeAttribute("sandbox");
    frame.src = url;
    // keep stripping if anything re-adds it
    setTimeout(stripSandboxLoop, 100);
    setTimeout(stripSandboxLoop, 500);
    setTimeout(stripSandboxLoop, 1500);
  }

  function play(id, title, type, season, episode, poster) {
    if (id == null || id === "") return;
    css();
    fillSelect();

    type = normType(type);
    season = Math.max(1, parseInt(season, 10) || 1);
    episode = Math.max(1, parseInt(episode, 10) || 1);
    srcIdx = 0;

    window.currentPlayer = {
      id: id,
      title: title || "",
      type: type,
      season: season,
      episode: episode,
      ep: episode,
      poster: poster || ""
    };

    try {
      var hist = JSON.parse(localStorage.getItem("vortex_history") || "[]").filter(function (h) {
        return String(h.id) !== String(id);
      });
      hist.unshift({
        id: id,
        title: title,
        type: type,
        season: season,
        episode: episode,
        poster: poster,
        poster_path: poster,
        progress: 8,
        ts: Date.now()
      });
      localStorage.setItem("vortex_history", JSON.stringify(hist.slice(0, 40)));
    } catch (e) {}

    openOverlay();

    var pt = document.getElementById("playerTitle");
    if (pt) {
      pt.textContent =
        (title || "Lecture") + (type === "tv" ? " · S" + season + "E" + episode : "");
    }

    var sel = document.getElementById("playerSource");
    if (sel) sel.value = SOURCES[0].key;

    setFrame(buildUrl(SOURCES[0].key, id, type, season, episode));

    try {
      window.dispatchEvent(new CustomEvent("vx:play", { detail: window.currentPlayer }));
    } catch (e2) {}
  }

  function changeSource() {
    var cp = window.currentPlayer;
    if (!cp) return;
    var sel = document.getElementById("playerSource");
    var key = sel && sel.value ? sel.value : SOURCES[0].key;
    for (var i = 0; i < SOURCES.length; i++) {
      if (SOURCES[i].key === key) {
        srcIdx = i;
        break;
      }
    }
    setFrame(buildUrl(key, cp.id, cp.type, cp.season, cp.episode));
  }

  function tryNextSource() {
    var cp = window.currentPlayer;
    if (!cp) return;
    srcIdx = (srcIdx + 1) % SOURCES.length;
    var sel = document.getElementById("playerSource");
    if (sel) sel.value = SOURCES[srcIdx].key;
    setFrame(buildUrl(SOURCES[srcIdx].key, cp.id, cp.type, cp.season, cp.episode));
  }

  function closePlayer() {
    if (closing) return;
    closing = true;
    var ov = document.getElementById("playerOverlay");
    if (ov) {
      ov.classList.add("vx-out");
      setTimeout(function () {
        ov.classList.remove("active", "vx-out");
        ov.style.display = "none";
        var frame = document.getElementById("playerFrame");
        if (frame) frame.src = "";
        window.currentPlayer = null;
        closing = false;
      }, 280);
    } else {
      closing = false;
      window.currentPlayer = null;
    }
  }

  function getPlayerUrl(source, id, type, season, ep) {
    if (id && typeof id === "object") {
      var o = id;
      id = o.id;
      type = o.type || type;
      season = o.season != null ? o.season : season;
      ep = o.episode != null ? o.episode : o.ep != null ? o.ep : ep;
    }
    return buildUrl(source || SOURCES[0].key, id, type, season, ep);
  }

  function install() {
    window.play = play;
    window.closePlayer = closePlayer;
    window.changeSource = changeSource;
    window.tryNextSource = tryNextSource;
    window.getPlayerUrl = getPlayerUrl;
    fillSelect();
    css();
    // permanent sandbox guard
    if (!window.__vxSandboxGuard) {
      window.__vxSandboxGuard = true;
      setInterval(stripSandboxLoop, 2000);
    }
  }

  install();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
  setTimeout(install, 0);
  setTimeout(install, 500);
  setTimeout(install, 1500);
  setTimeout(install, 3500);
  setInterval(function () {
    if (window.play !== play) install();
  }, 4000);
})();
