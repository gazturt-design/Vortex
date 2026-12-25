/** User optimizations — touch targets, spacing, perceived speed */
(function () {
  function css() {
    if (document.getElementById("vxUserOpt")) return;
    var s = document.createElement("style");
    s.id = "vxUserOpt";
    s.textContent =
      ".nf-card{min-height:0;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
      ".nf-btn{min-height:36px;min-width:72px;-webkit-tap-highlight-color:transparent}" +
      ".nf-cards{-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity}" +
      ".nf-card{scroll-snap-align:start}" +
      ".nf-hero-content{padding-bottom:8%}" +
      ".nf-row-title{padding-left:4px}" +
      "@media (max-width:820px){" +
      ".nf-btn{min-height:40px;padding:10px 16px}" +
      ".nf-card{border-radius:6px}" +
      ".nf-cards{padding-left:10px;padding-right:10px}" +
      "}" +
      ".search-close,.dm-close,.player-btn{-webkit-tap-highlight-color:transparent;min-width:36px;min-height:36px}" +
      ".nf-app{scroll-padding-top:60px}";
    document.head.appendChild(s);
  }

  function boot() {
    css();
    // Prefer reduced data on slow connections
    if (navigator.connection && navigator.connection.saveData) {
      document.documentElement.classList.add("vx-save-data");
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();