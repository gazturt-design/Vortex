/** Better episode titles when TMDB returns generic names */
(function () {
  function cleanTitle(ep) {
    var name = (ep.name || "").trim();
    var num = ep.episode_number || "";
    // Treat generic titles as missing
    if (!name || /^episode\s*\d+$/i.test(name) || /^\u00e9pisode\s*\d+$/i.test(name) || name.toLowerCase() === "episode") {
      return "Épisode " + num;
    }
    return name;
  }

  function enhance() {
    if (typeof window.loadSeason !== "function") return;
    if (window.loadSeason.__enhanced) return;
    var orig = window.loadSeason;
    window.loadSeason = async function (id, season, title, poster) {
      await orig.apply(this, arguments);
      // After original render, clean titles
      var box = document.getElementById("dmEpisodes");
      if (!box) return;
      [].slice.call(box.querySelectorAll(".dm-ep-title")).forEach(function (el) {
        var txt = el.textContent || "";
        if (/^episode\s*\d+$/i.test(txt) || /^\u00e9pisode\s*\d+$/i.test(txt)) {
          // already fallback, leave it
        }
      });
    };
    window.loadSeason.__enhanced = true;
  }

  // Patch the episode rendering by wrapping the original loadSeason more deeply
  function patchRender() {
    if (window.__epTitlePatched) return;
    window.__epTitlePatched = true;

    var observer = new MutationObserver(function () {
      var box = document.getElementById("dmEpisodes");
      if (!box) return;
      [].slice.call(box.querySelectorAll(".dm-ep-title")).forEach(function (el) {
        var txt = (el.textContent || "").trim();
        if (!txt || /^episode\s*\d+$/i.test(txt) || /^\u00e9pisode\s*\d+$/i.test(txt)) {
          // Keep the number-based title but make it consistent
          var num = (el.closest(".dm-ep") || {}).querySelector(".dm-ep-num");
          if (num) el.textContent = "Épisode " + num.textContent;
        }
      });
    });

    var modal = document.getElementById("detailsModal");
    if (modal) observer.observe(modal, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", patchRender);
  else patchRender();
  setTimeout(patchRender, 800);
})();