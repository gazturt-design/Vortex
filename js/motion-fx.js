/** Motion FX — light hooks, never break play/display */
(function () {
  function pressCard(el) {
    if (!el) return;
    el.classList.add("vx-press");
    setTimeout(function () {
      el.classList.remove("vx-press");
    }, 140);
  }

  function bindCardPress() {
    if (window.__vxPressBound) return;
    window.__vxPressBound = true;
    document.addEventListener(
      "click",
      function (e) {
        var card = e.target.closest && e.target.closest(".nf-card, .vx-ex-card, .vx-continue-card, .nf-card-top");
        if (card) pressCard(card);
      },
      true
    );
  }

  function revealRows() {
    var rows = document.querySelectorAll("#nfRows .nf-row:not(.vx-row-in)");
    var i = 0;
    rows.forEach(function (row) {
      if (row.style.display === "none" || row.getAttribute("data-vx-hidden")) return;
      row.style.animationDelay = Math.min(i * 0.05, 0.5) + "s";
      row.classList.add("vx-row-in");
      i++;
    });
  }

  function headerScroll() {
    if (window.__vxHeaderScroll) return;
    window.__vxHeaderScroll = true;
    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      var hdr = document.querySelector(".nf-header");
      if (hdr) hdr.classList.toggle("vx-scrolled", y > 24);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function boot() {
    bindCardPress();
    revealRows();
    headerScroll();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 800);
  setTimeout(revealRows, 2500);
})();
