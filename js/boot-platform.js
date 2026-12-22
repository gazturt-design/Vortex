/** Auto-pick platform on phone/tablet — less friction */
(function () {
  function detect() {
    var w = window.innerWidth || 0;
    var ua = (navigator.userAgent || "").toLowerCase();
    if (/tv|smart-tv|smarttv|googletv|appletv|hbbtv|pov_tv|netcast|webos|tizen/.test(ua)) return "tv";
    if (w <= 820 || /iphone|ipod|ipad|android.*mobile|mobile/.test(ua)) {
      if (/iphone|ipad|ipod/.test(ua)) return "ios";
      if (/android/.test(ua)) return "android";
      return "android";
    }
    return "desktop";
  }

  function apply() {
    var existing = null;
    try {
      existing = localStorage.getItem("vortex_platform");
    } catch (e) {}
    var p = existing || detect();
    try {
      localStorage.setItem("vortex_platform", p);
    } catch (e) {}

    // phone: skip platform wall
    if (p === "ios" || p === "android" || (!existing && (window.innerWidth || 0) <= 820)) {
      var screen = document.getElementById("platformScreen");
      if (screen) {
        screen.style.display = "none";
        screen.classList.add("hide");
      }
      document.body.classList.toggle("tv-mode", p === "tv");
      if (typeof window.bootApp === "function") {
        try {
          window.bootApp();
        } catch (e) {}
      } else if (typeof window.selectPlatform === "function" && !existing) {
        // wait for nf-app
        setTimeout(function () {
          if (typeof window.selectPlatform === "function") {
            try {
              window.selectPlatform(p);
            } catch (e) {}
          }
        }, 200);
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  else apply();
})();
