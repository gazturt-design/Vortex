/** Vortex = films + series only — hide anime/manga rows & scripts side effects */
(function () {
  function css() {
    if (document.getElementById("vxFocusCss")) return;
    var s = document.createElement("style");
    s.id = "vxFocusCss";
    s.textContent =
      "#row-vortex-anime,[id*=\"manga\"],[id*=\"Manga\"],.vx-manga-row," +
      ".nf-row[data-kind=\"anime\"],.nf-row[data-kind=\"manga\"]{display:none!important;height:0!important;overflow:hidden!important;margin:0!important;padding:0!important}" +
      /* hide pills that say Anime/Manga if any remain */
      ".nf-mobile-pill[data-filter=\"anime\"],.vx-genre-chip[data-g=\"anime\"]{display:none!important}";
    document.head.appendChild(s);
  }

  function isAnimeOrMangaRow(row) {
    if (!row) return false;
    var t = ((row.querySelector(".nf-row-title") || {}).textContent || "").toLowerCase();
    if (/anime|manga|manhwa|manhua|scan|anim[eé]-sama|otaku|shonen|shōnen|naruto|one piece|jujutsu/.test(t)) return true;
    if (/vortex anime|catalogue anime/.test(t)) return true;
    return false;
  }

  function scrub() {
    document.querySelectorAll(".nf-row, [id^='row-']").forEach(function (row) {
      if (isAnimeOrMangaRow(row)) {
        row.style.display = "none";
        row.setAttribute("data-vx-hidden", "anime");
      }
    });
    // remove animesama injected row
    var a = document.getElementById("row-vortex-anime");
    if (a) a.remove();
  }

  // neutralize animesama if it registers
  function neuter() {
    try {
      if (window.AnimeSama) window.AnimeSama = { boot: function () {} };
    } catch (e) {}
  }

  var obs;
  function watch() {
    if (obs) return;
    var root = document.getElementById("nfRows");
    if (!root) return;
    obs = new MutationObserver(function () {
      scrub();
    });
    obs.observe(root, { childList: true, subtree: true });
  }

  function boot() {
    css();
    neuter();
    scrub();
    watch();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 500);
  setTimeout(boot, 2000);
  setTimeout(boot, 5000);
})();
