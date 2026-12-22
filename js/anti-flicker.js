/** Hard anti-flicker for posters and rows */
(function () {
  var s = document.createElement("style");
  s.id = "vxAntiFlicker";
  s.textContent =
    ".nf-card img,.nf-top-img,.nf-cards img{" +
    "opacity:1!important;transition:none!important;animation:none!important;" +
    "transform:none!important;filter:none!important;" +
    "}" +
    ".nf-card,.nf-row,.nf-cards{" +
    "animation:none!important;" +
    "}" +
    "@media (max-width:820px){" +
    ".nf-card:hover,.nf-card:active{transform:none!important}" +
    "}";
  document.head.appendChild(s);

  // block repeated full wipes after first paint
  var original;
  function guard() {
    if (typeof window.renderAllRows !== "function") return false;
    if (window.renderAllRows.__guarded) return true;
    original = window.renderAllRows;
    var calls = 0;
    window.renderAllRows = function () {
      calls++;
      if (calls > 1) return; // only first full render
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
