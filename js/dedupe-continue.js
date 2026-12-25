/** Force a single Continuer à regarder row */
(function () {
  function clean() {
    var rows = document.getElementById("nfRows");
    if (!rows) return;
    var continues = [];
    [].slice.call(rows.children).forEach(function (row) {
      var title = (row.querySelector(".nf-row-title") || {}).textContent || "";
      if (/continuer|reprendre|continue/i.test(title)) continues.push(row);
    });
    // Keep only the first one
    continues.slice(1).forEach(function (r) {
      r.style.display = "none";
      r.setAttribute("data-deduped-continue", "1");
    });
    // Also hide the old history row if present
    var hist = document.getElementById("row-history");
    if (hist) hist.style.display = "none";
  }

  function boot() {
    clean();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 400);
  setTimeout(boot, 1200);
  setTimeout(boot, 2500);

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