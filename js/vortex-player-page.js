/** Standalone Vortex Player page */
(function () {
  var params = new URLSearchParams(location.search);
  var id = params.get("id") || "";
  var type = params.get("type") || "movie";
  var season = params.get("s") || params.get("season") || "1";
  var ep = params.get("e") || params.get("episode") || "1";
  var title = params.get("title") || "";
  var payload = null;
  var idx = 0;
  var timer = null;
  var loaded = false;

  var frame = document.getElementById("vpFrame");
  var sel = document.getElementById("vpSource");
  var loading = document.getElementById("vpLoading");
  var loadText = document.getElementById("vpLoadText");
  var titleEl = document.getElementById("vpTitle");
  var metaEl = document.getElementById("vpMeta");

  function showLoad(t) {
    if (loading) loading.classList.remove("hide");
    if (loadText && t) loadText.textContent = t;
  }
  function hideLoad() {
    if (loading) loading.classList.add("hide");
  }

  function setSrc(url) {
    loaded = false;
    showLoad("Chargement du flux…");
    if (timer) clearTimeout(timer);
    frame.src = url || "about:blank";
    timer = setTimeout(function () {
      if (loaded) return;
      nextSource("timeout");
    }, 14000);
  }

  function nextSource(reason) {
    if (!payload || !payload.sources || !payload.sources.length) return;
    idx = (idx + 1) % payload.sources.length;
    if (sel) sel.selectedIndex = idx;
    var s = payload.sources[idx];
    if (metaEl) metaEl.textContent = s.label + (reason ? " · " + reason : "");
    setSrc(s.embed);
  }

  function applySource() {
    if (!payload) return;
    idx = sel ? sel.selectedIndex : 0;
    var s = payload.sources[idx];
    if (!s) return;
    if (metaEl) metaEl.textContent = s.label + " · proxy Vortex";
    setSrc(s.embed);
  }

  frame.addEventListener("load", function () {
    if (!frame.src || frame.src === "about:blank") return;
    loaded = true;
    if (timer) clearTimeout(timer);
    hideLoad();
  });

  document.getElementById("vpReload").onclick = function () { applySource(); };
  document.getElementById("vpFs").onclick = function () {
    var el = document.getElementById("vpShell");
    if (!document.fullscreenElement) el.requestFullscreen && el.requestFullscreen();
    else document.exitFullscreen && document.exitFullscreen();
  };
  document.getElementById("vpClose").onclick = function () {
    if (window.parent && window.parent !== window) {
      try { window.parent.postMessage({ type: "vortex-player-close" }, "*"); } catch (e) {}
    } else {
      history.length > 1 ? history.back() : (location.href = "/");
    }
  };
  sel.onchange = applySource;

  async function boot() {
    if (!id) {
      showLoad("Paramètre id manquant");
      return;
    }
    titleEl.textContent = title || (type === "tv" ? "Série " + id : "Film " + id);
    if (type === "tv") {
      titleEl.textContent += " · S" + season + "E" + ep;
    }
    showLoad("Vortex Player · backend…");
    try {
      var q =
        "/api/player?id=" + encodeURIComponent(id) +
        "&type=" + encodeURIComponent(type) +
        "&s=" + encodeURIComponent(season) +
        "&e=" + encodeURIComponent(ep) +
        "&title=" + encodeURIComponent(title);
      var r = await fetch(q);
      payload = await r.json();
      if (!payload || !payload.ok) throw new Error((payload && payload.error) || "API error");
      sel.innerHTML = "";
      payload.sources.forEach(function (s, i) {
        var o = document.createElement("option");
        o.value = s.id;
        o.textContent = s.label;
        if (i === 0) o.selected = true;
        sel.appendChild(o);
      });
      applySource();
    } catch (e) {
      showLoad("Erreur backend: " + (e.message || e));
    }
  }

  boot();
})();
