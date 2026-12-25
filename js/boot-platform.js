/** Silent device detect — never show platform screen */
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

  function hideChooser() {
    var screen = document.getElementById("platformScreen");
    if (screen) {
      screen.style.display = "none";
      screen.style.visibility = "hidden";
      screen.style.opacity = "0";
      screen.style.pointerEvents = "none";
      screen.classList.add("hide");
    }
  }

  function boot() {
    hideChooser();
    var p = detect();
    try { localStorage.setItem("vortex_platform", p); } catch (e) {}

    document.documentElement.classList.add("vx-" + p);
    if (p === "ios" || p === "android") document.documentElement.classList.add("vx-phone");

    if (typeof window.bootApp === "function") {
      try { window.bootApp(); } catch (e) {}
    }
    if (typeof window.selectPlatform === "function") {
      try { window.selectPlatform(p); } catch (e) {}
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(hideChooser, 50);
  setTimeout(hideChooser, 300);
})();