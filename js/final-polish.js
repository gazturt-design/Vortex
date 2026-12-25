/** Final polish pass — cleaner load, player fallback, details feel */
(function () {
  function css() {
    if (document.getElementById("vxFinalPolish")) return;
    var s = document.createElement("style");
    s.id = "vxFinalPolish";
    s.textContent =
      ".loading-container{transition:opacity .4s ease}" +
      ".loading-container.hide{opacity:0;pointer-events:none}" +
      ".nf-app.revealed{opacity:1}" +
      ".details-modal{background:#0c0c0c}" +
      ".dm-content{padding-bottom:40px}" +
      ".dm-title{font-size:1.6rem;font-weight:700;letter-spacing:-.02em}" +
      ".dm-overview{color:#ccc;line-height:1.5}" +
      ".dm-btn-play{background:#fff;color:#000;font-weight:700;border-radius:6px;padding:10px 20px}" +
      ".dm-btn-play:active{transform:scale(.97)}" +
      ".player-overlay{background:#000}" +
      ".nf-hero-content h1{text-shadow:0 2px 12px rgba(0,0,0,.7)}" +
      ".nf-card-overlay{background:linear-gradient(transparent 40%,rgba(0,0,0,.75))}" +
      "@media (max-width:820px){" +
      ".dm-title{font-size:1.35rem}" +
      ".nf-hero-content h1{font-size:1.8rem}" +
      "}";
    document.head.appendChild(s);
  }

  function hideLoading() {
    var box = document.getElementById("loadingContainer");
    if (box && !box.classList.contains("hide")) {
      setTimeout(function () { box.classList.add("hide"); }, 600);
    }
  }

  function boot() {
    css();
    hideLoading();
    // Ensure player select exists and prefers working sources
    setTimeout(function () {
      var sel = document.getElementById("playerSource");
      if (sel && sel.options.length && !sel.value) sel.selectedIndex = 0;
    }, 800);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 1200);
})();