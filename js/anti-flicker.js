/** Anti-flicker + device class */
(function () {
  var s = document.createElement("style");
  s.id = "vxAntiFlicker";
  s.textContent =
    ".nf-card img,.nf-top-img,.nf-cards img{" +
    "opacity:1!important;transition:none!important;animation:none!important;" +
    "transform:none!important;filter:none!important}" +
    ".nf-card,.nf-row,.nf-cards{animation:none!important;opacity:1!important}" +
    "@media (max-width:820px){.nf-card:hover{transform:none!important}}";
  document.head.appendChild(s);

  // platform class on html for CSS hooks
  try {
    var ua = navigator.userAgent || "";
    var html = document.documentElement;
    if (/iPhone|iPad|iPod/i.test(ua)) html.classList.add("vx-ios");
    if (/Android/i.test(ua)) html.classList.add("vx-android");
    if (window.matchMedia("(max-width:820px)").matches) html.classList.add("vx-phone");
    if (window.matchMedia("(min-width:821px) and (max-width:1100px)").matches) html.classList.add("vx-tablet");
    if (window.matchMedia("(min-width:1101px)").matches) html.classList.add("vx-desktop");
  } catch (e) {}

  var original;
  function guard() {
    if (typeof window.renderAllRows !== "function") return false;
    if (window.renderAllRows.__guarded) return true;
    original = window.renderAllRows;
    var calls = 0;
    window.renderAllRows = function () {
      calls++;
      if (calls > 1) return;
      return original.apply(this, arguments);
    };
    window.renderAllRows.__guarded = true;
    return true;
  }
  var n = 0;
  function tryGuard() {
    if (guard()) return;
    if (n++ < 40) setTimeout(tryGuard, 250);
  }
  tryGuard();
})();
