/** Mass bug repair — images, empty states, player recovery */
(function () {
  function css() {
    if (document.getElementById("vxBugRepair")) return;
    var s = document.createElement("style");
    s.id = "vxBugRepair";
    s.textContent =
      ".nf-card img[data-broken],.nf-top-img[data-broken]{background:#1a1a1a!important;min-height:140px}" +
      ".dm-episodes:empty::after{content:'Aucun épisode';color:#666;padding:12px;display:block}" +
      ".player-overlay iframe{background:#000}" +
      ".nf-row:empty{display:none!important}";
    document.head.appendChild(s);
  }

  function fixImages() {
    document.querySelectorAll(".nf-card img, .nf-top-img").forEach(function (img) {
      if (img.dataset.vxFixed) return;
      img.dataset.vxFixed = "1";
      img.addEventListener("error", function () {
        this.setAttribute("data-broken", "1");
        this.style.background = "#1a1a1a";
      }, { once: true });
    });
  }

  function cleanEmpty() {
    var rows = document.getElementById("nfRows");
    if (!rows) return;
    [].slice.call(rows.children).forEach(function (row) {
      var cards = row.querySelector(".nf-cards");
      if (cards && !cards.children.length && !row.id) row.style.display = "none";
    });
  }

  function playerRecovery() {
    var frame = document.getElementById("playerFrame");
    if (!frame || frame.dataset.vxWatch) return;
    frame.dataset.vxWatch = "1";
    frame.addEventListener("error", function () {
      // silent — user can hit Next
    });
  }

  function boot() {
    css();
    fixImages();
    cleanEmpty();
    playerRecovery();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 600);
  setTimeout(boot, 1600);

  var obs = new MutationObserver(function () {
    if (obs._raf) return;
    obs._raf = requestAnimationFrame(function () {
      obs._raf = 0;
      fixImages();
      cleanEmpty();
    });
  });
  var root = document.getElementById("nfRows") || document.body;
  if (root) obs.observe(root, { childList: true, subtree: true });
})();