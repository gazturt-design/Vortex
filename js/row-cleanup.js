/** Reduce extreme row duplication and clean leftover fragments */
(function () {
  function clean() {
    var rows = document.getElementById("nfRows");
    if (!rows) return;
    var seenTitles = {};
    [].slice.call(rows.children).forEach(function (row) {
      var titleEl = row.querySelector(".nf-row-title");
      if (!titleEl) return;
      var title = (titleEl.textContent || "").trim().toLowerCase();
      if (!title) return;
      // Collapse near-identical rows
      if (seenTitles[title]) {
        row.style.display = "none";
        return;
      }
      seenTitles[title] = true;
      // Limit cards per row to reduce visual noise
      var cards = row.querySelector(".nf-cards");
      if (cards && cards.children.length > 20) {
        [].slice.call(cards.children).slice(20).forEach(function (c) { c.remove(); });
      }
    });
  }

  function boot() {
    clean();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 800);
  setTimeout(boot, 2000);

  var obs = new MutationObserver(function () {
    if (obs._raf) return;
    obs._raf = requestAnimationFrame(function () {
      obs._raf = 0;
      clean();
    });
  });
  var root = document.getElementById("nfRows") || document.body;
  if (root) obs.observe(root, { childList: true, subtree: true });
})();