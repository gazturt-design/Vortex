/**
 * Vortex Player — seul lecteur
 * UI native thème site + fetch /api/vx (pas d'iframe tiers, pas de multi-players)
 */
(function () {
  var hls = null;
  var hideTimer = null;
  var state = {
    id: null,
    title: "",
    type: "movie",
    season: 1,
    ep: 1,
    streams: [],
    qIndex: 0,
  };

  function $(sel, root) {
    return (root || document).querySelector(sel);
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
      '  <button type="button" class="vx-icon-btn" id="vxFs" title="Plein écran">⛶</button>' +
      '  <button type="button" class="vx-icon-btn close" id="vxClose" title="Fermer">✕</button>' +
      "</div>" +
      '<div class="vx-stage">' +
      '  <div class="vx-loading" id="vxLoading"><div class="vx-spinner"></div><p>Vortex Player</p><span id="vxLoadText">Fetch du flux…</span></div>' +
      '  <div class="vx-error" id="vxError"><h3>Flux introuvable</h3><p id="vxErrText">Vortex n\'a extrait aucun média pour ce titre.</p><button type="button" id="vxRetry">Réessayer</button></div>' +
      '  <video id="vxVideo" playsinline webkit-playsinline></video>' +
      "</div>" +
      '<div class="vx-bottom">' +
      '  <div class="vx-progress" id="vxBar"><i id="vxBarFill"></i></div>' +
      '  <div class="vx-controls">' +
      '    <button type="button" class="vx-icon-btn" id="vxPlay">▶</button>' +
      '    <span class="vx-time" id="vxTime">0:00 / 0:00</span>' +
      '    <span class="spacer"></span>' +
      '    <select class="vx-q" id="vxQuality" title="Qualité"></select>' +
      "  </div>" +
      "</div>";
    ov.appendChild(root);

    $("#vxClose", root).onclick = closePlayer;
    $("#vxFs", root).onclick = function () {
      if (!document.fullscreenElement) ov.requestFullscreen && ov.requestFullscreen();
      else document.exitFullscreen && document.exitFullscreen();
    };
    $("#vxPlay", root).onclick = togglePlay;
    $("#vxRetry", root).onclick = function () {
      if (state.id) loadStreams(true);
    };
    $("#vxQuality", root).onchange = function () {
      state.qIndex = this.selectedIndex || 0;
      attachStream(state.streams[state.qIndex]);
    };
    $("#vxBar", root).onclick = function (ev) {
      var v = $("#vxVideo", root);
      if (!v || !v.duration) return;
      var r = this.getBoundingClientRect();
      v.currentTime = ((ev.clientX - r.left) / r.width) * v.duration;
    };

    var video = $("#vxVideo", root);
    video.addEventListener("timeupdate", syncProgress);
    video.addEventListener("play", function () {
      $("#vxPlay", root).textContent = "❚❚";
    });
    video.addEventListener("pause", function () {
      $("#vxPlay", root).textContent = "▶";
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
      var v = document.getElementById("vxVideo");
      if (v && !v.paused) root.classList.add("hide-chrome");
    }, 2800);
  }

  function fmt(t) {
    t = Math.max(0, t || 0) | 0;
    var m = (t / 60) | 0;
    var s = t % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function syncProgress() {
    var v = document.getElementById("vxVideo");
    var fill = document.getElementById("vxBarFill");
    var time = document.getElementById("vxTime");
    if (!v) return;
    if (fill && v.duration) fill.style.width = (v.currentTime / v.duration) * 100 + "%";
    if (time) time.textContent = fmt(v.currentTime) + " / " + fmt(v.duration);
  }

  function togglePlay() {
    var v = document.getElementById("vxVideo");
    if (!v) return;
    if (v.paused) v.play().catch(function () {});
    else v.pause();
  }

  function setLoading(on, text) {
    var el = document.getElementById("vxLoading");
    var t = document.getElementById("vxLoadText");
    if (t && text) t.textContent = text;
    if (el) el.classList.toggle("hide", !on);
  }

  function setError(on, text) {
    var el = document.getElementById("vxError");
    var t = document.getElementById("vxErrText");
    if (t && text) t.textContent = text;
    if (el) el.classList.toggle("show", !!on);
  }

  function destroyHls() {
    if (hls) {
      try { hls.destroy(); } catch (e) {}
      hls = null;
    }
    var v = document.getElementById("vxVideo");
    if (v) {
      v.removeAttribute("src");
      v.load();
    }
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (window.Hls) return resolve();
      var s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function attachStream(stream) {
    if (!stream || !stream.url) return;
    destroyHls();
    setError(false);
    setLoading(true, "Chargement " + (stream.quality || "auto") + "…");
    var video = document.getElementById("vxVideo");
    if (!video) return;

    var url = stream.url;
    try {
      if (stream.type === "hls" || /\.m3u8/i.test(url)) {
        await loadScript("https://cdn.jsdelivr.net/npm/hls.js@1.5.7/dist/hls.min.js");
        if (window.Hls && Hls.isSupported()) {
          hls = new Hls({ enableWorker: true, maxBufferLength: 30 });
          hls.loadSource(url);
          hls.attachMedia(video);
          hls.on(Hls.Events.MANIFEST_PARSED, function () {
            setLoading(false);
            video.play().catch(function () {});
          });
          hls.on(Hls.Events.ERROR, function (_, data) {
            if (data && data.fatal) {
              setLoading(false);
              setError(true, "Erreur de lecture HLS. Réessaie ou autre qualité.");
            }
          });
          return;
        }
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = url;
          video.addEventListener("loadedmetadata", function onMeta() {
            video.removeEventListener("loadedmetadata", onMeta);
            setLoading(false);
            video.play().catch(function () {});
          });
          return;
        }
      }
      video.src = url;
      video.addEventListener("loadeddata", function onLoad() {
        video.removeEventListener("loadeddata", onLoad);
        setLoading(false);
        video.play().catch(function () {});
      });
      video.addEventListener("error", function () {
        setLoading(false);
        setError(true, "Impossible de lire ce fichier.");
      });
    } catch (e) {
      setLoading(false);
      setError(true, String(e.message || e));
    }
  }

  function fillQualities(streams) {
    var sel = document.getElementById("vxQuality");
    if (!sel) return;
    sel.innerHTML = "";
    streams.forEach(function (s, i) {
      var o = document.createElement("option");
      o.value = String(i);
      o.textContent = (s.quality || "auto") + (s.type === "hls" ? " · HLS" : "");
      sel.appendChild(o);
    });
    if (!streams.length) {
      var o = document.createElement("option");
      o.textContent = "—";
      sel.appendChild(o);
    }
  }

  async function loadStreams(force) {
    setError(false);
    setLoading(true, "Vortex fetch…");
    destroyHls();
    try {
      var q =
        "/api/vx?id=" +
        encodeURIComponent(state.id) +
        "&type=" +
        encodeURIComponent(state.type) +
        "&s=" +
        encodeURIComponent(state.season) +
        "&e=" +
        encodeURIComponent(state.ep) +
        "&title=" +
        encodeURIComponent(state.title || "") +
        (force ? "&_=" + Date.now() : "");
      var r = await fetch(q);
      var data = await r.json();
      state.streams = (data && data.streams) || [];
      fillQualities(state.streams);
      if (!state.streams.length) {
        setLoading(false);
        setError(
          true,
          data && data.note
            ? data.note
            : "Aucun flux média extrait pour ce titre."
        );
        return;
      }
      state.qIndex = 0;
      await attachStream(state.streams[0]);
    } catch (e) {
      setLoading(false);
      setError(true, "Erreur réseau Vortex: " + (e.message || e));
    }
  }

  function openPlayer(id, title, type, season, ep, poster) {
    ensureDom();
    state = {
      id: id,
      title: title || "",
      type: type || "movie",
      season: season || 1,
      ep: ep || 1,
      streams: [],
      qIndex: 0,
      poster: poster || "",
    };
    window.currentPlayer = {
      id: state.id,
      title: state.title,
      type: state.type,
      season: state.season,
      ep: state.ep,
      poster: state.poster,
      engine: "vortex-native",
    };

    var ov = document.getElementById("playerOverlay");
    var titleEl = document.getElementById("vxTitle");
    if (ov) {
      ov.classList.add("active", "vortex-player-mode");
      document.body.style.overflow = "hidden";
    }
    if (titleEl) {
      titleEl.textContent =
        state.title +
        (state.type === "tv" ? " · S" + state.season + "E" + state.ep : "");
    }

    try {
      if (typeof addToHistory === "function") {
        addToHistory({
          id: state.id,
          title: state.title,
          media_type: state.type,
          poster_path: state.poster,
          progress: 10,
          season: state.season,
          episode: state.ep,
        });
      }
    } catch (e) {}

    loadStreams(false);
    showChrome();
  }

  function closePlayer() {
    destroyHls();
    var ov = document.getElementById("playerOverlay");
    if (ov) ov.classList.remove("active", "vortex-player-mode");
    document.body.style.overflow = "";
    window.currentPlayer = null;
  }

  function patch() {
    window.play = function (id, title, type, season, ep, poster) {
      openPlayer(id, title, type || "movie", season || 1, ep || 1, poster || "");
    };
    window.closePlayer = closePlayer;
    window.loadCurrentSource = function () {
      if (state.id) loadStreams(true);
    };
    window.changeSource = function () {};
    window.tryNextSource = function () {};
  }

  function boot(n) {
    n = n || 0;
    patch();
    if (n < 40) setTimeout(function () { boot(n + 1); }, 300);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(boot, 10);
    });
  } else setTimeout(boot, 10);

  window.VortexPlayer = { open: openPlayer, close: closePlayer };
})();
