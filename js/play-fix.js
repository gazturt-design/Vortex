/** Guarantee play() opens overlay + sets iframe src */
(function () {
  function ensurePlay() {
    if (typeof window.play !== "function") return;
    if (window.play.__vxSafe) return;

    var orig = window.play;
    window.play = function (id, title, type, season, episode, poster) {
      try {
        var r = orig.apply(this, arguments);
      } catch (e) {
        console.warn("play orig", e);
      }

      // force overlay visible (nf.css uses display:none → .active display:flex)
      var ov = document.getElementById("playerOverlay");
      if (ov) {
        ov.classList.add("active");
        ov.style.display = "flex";
        ov.style.opacity = "1";
        ov.style.visibility = "visible";
        ov.style.pointerEvents = "auto";
        ov.style.zIndex = "9600";
      }

      // force iframe if empty
      var frame = document.getElementById("playerFrame");
      var sel = document.getElementById("playerSource");
      var key = sel && sel.value ? sel.value : "peachify";
      var t = type || "movie";
      if (t === "anime" || t === "serie") t = "tv";
      var s = Number(season) || 1;
      var e = Number(episode) || 1;

      if (frame) {
        var url = "";
        try {
          if (typeof window.getPlayerUrl === "function") {
            url =
              window.getPlayerUrl(key, id, t, s, e) ||
              window.getPlayerUrl(key, {
                id: id,
                type: t,
                season: s,
                episode: e
              }) ||
              "";
          }
        } catch (err) {}
        if (!url) {
          if (t === "tv") url = "https://peachify.net/tv/" + id + "/" + s + "/" + e;
          else url = "https://peachify.net/movie/" + id;
        }
        if (!frame.src || frame.src === "about:blank" || frame.src.indexOf(String(id)) < 0) {
          frame.src = url;
        }
      }

      var pt = document.getElementById("playerTitle");
      if (pt && title) {
        pt.textContent =
          title + (t === "tv" ? " · S" + s + "E" + e : "");
      }

      return r;
    };
    window.play.__vxSafe = true;
  }

  function ensureClose() {
    if (typeof window.closePlayer !== "function") return;
    if (window.closePlayer.__vxSafe) return;
    var orig = window.closePlayer;
    window.closePlayer = function () {
      var ov = document.getElementById("playerOverlay");
      if (ov) {
        ov.classList.remove("active");
        ov.style.display = "";
        ov.style.opacity = "";
        ov.style.visibility = "";
      }
      var frame = document.getElementById("playerFrame");
      if (frame) frame.src = "";
      try {
        orig.apply(this, arguments);
      } catch (e) {}
    };
    window.closePlayer.__vxSafe = true;
  }

  function boot() {
    ensurePlay();
    ensureClose();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 300);
  setTimeout(boot, 1200);
  setTimeout(boot, 3000);
})();
