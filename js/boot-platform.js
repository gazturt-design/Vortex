/** Auto-pick platform on phone — skip wall */
(function () {
  function detect() {
    var w = window.innerWidth || 0;
    var ua = (navigator.userAgent || "").toLowerCase();
    if (/tv|smart-tv|smarttv|googletv|appletv|hbbtv|webos|tizen/.test(ua)) return "tv";
    if (w <= 820 || /iphone|ipod|ipad|android.*mobile|mobile/.test(ua)) {
      if (/iphone|ipad|ipod/.test(ua)) return "ios";
      return "android";
    }
    return "desktop";
  }

  function tryBoot(p) {
    if (typeof window.selectPlatform === "function") {
      try {
        window.selectPlatform(p);
        return true;
      } catch (e) {}
    }
    if (typeof window.bootApp === "function") {
      try {
        var screen = document.getElementById("platformScreen");
        if (screen) {
          screen.style.display = "none";
          screen.classList.add("hide");
        }
        window.bootApp();
        return true;
      } catch (e) {}
    }
    return false;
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

    var phone = p === "ios" || p === "android" || (!existing && (window.innerWidth || 0) <= 820);
    if (!phone) return;

    if (!tryBoot(p)) {
      var n = 0;
      var id = setInterval(function () {
        n++;
        if (tryBoot(p) || n > 25) clearInterval(id);
      }, 120);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  else apply();
})();
