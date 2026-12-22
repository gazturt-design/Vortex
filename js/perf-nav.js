/** Fluid navigation — wheel→horizontal rows, passive scroll, less reflow */
(function () {
  var app = null;
  var ticking = false;

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function onAppScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (!app) return;
      var header = qs(".nf-header");
      if (!header) return;
      if (app.scrollTop > 40) header.classList.add("scrolled");
      else header.classList.remove("scrolled");
    });
  }

  function wireAppScroll() {
    app = document.getElementById("nfApp");
    if (!app || app.dataset.perfScroll) return;
    app.dataset.perfScroll = "1";
    app.addEventListener("scroll", onAppScroll, { passive: true });
  }

  // Shift+wheel or trackpad over a row → horizontal scroll
  function wireRowWheels() {
    document.querySelectorAll(".nf-cards").forEach(function (row) {
      if (row.dataset.perfWheel) return;
      row.dataset.perfWheel = "1";
      row.addEventListener(
        "wheel",
        function (e) {
          // if mostly vertical and row can scroll horizontally, convert
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && row.scrollWidth > row.clientWidth + 8) {
            row.scrollLeft += e.deltaY;
            e.preventDefault();
          }
        },
        { passive: false }
      );
    });
  }

  // smooth scroll-into-view for focused cards on TV/desktop keyboard
  function wireKeyboard() {
    if (document.body.dataset.perfKey) return;
    document.body.dataset.perfKey = "1";
    document.addEventListener(
      "keydown",
      function (e) {
        if (!app) return;
        if (e.key === "Home") {
          app.scrollTo({ top: 0, behavior: "smooth" });
        }
      },
      { passive: true }
    );
  }

  function softSmoothScrollTo(el) {
    if (!el || !app) return;
    var top = el.getBoundingClientRect().top + app.scrollTop - 80;
    app.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  window.vxScrollToRow = softSmoothScrollTo;

  function boot() {
    wireAppScroll();
    wireRowWheels();
    wireKeyboard();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 600);
  setTimeout(wireRowWheels, 2000);

  // re-wire new rows once, debounced
  var t = null;
  var rows = document.getElementById("nfRows");
  function observe(r) {
    if (!r || r.dataset.perfObs) return;
    r.dataset.perfObs = "1";
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(wireRowWheels, 200);
    }).observe(r, { childList: true });
  }
  observe(rows);
  if (!rows) setTimeout(function () { observe(document.getElementById("nfRows")); }, 1000);
})();
