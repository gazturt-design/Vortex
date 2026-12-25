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
      screen.remove();
    }
    document.querySelectorAll(".platform-screen").forEach(function (el) {
      el.remove();
    });
    var app = document.getElementById("nfApp");
    if (app) {
      app.style.display = "block";
      app.style.visibility = "visible";
      app.style.opacity = "1";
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
  setTimeout(hideChooser, 0);
  setTimeout(hideChooser, 100);
  setTimeout(hideChooser, 500);
  setInterval(hideChooser, 2000);
})();