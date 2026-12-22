/** Mobile cleanup — light, once per stage */
(function () {
  var didCss = false;

  function injectCss() {
    if (didCss) return;
    didCss = true;
    var s = document.createElement("style");
    s.id = "mobileCleanupCss";
    s.textContent =
      "@media (max-width:820px){" +
      ".vx-genre-bar,.vx-mood-bar,.vx-dur-bar{display:none!important}" +
      ".nf-header .nf-right,.nf-header .nf-icon-btn,.nf-header .nf-avatar,#mnBtn{display:none!important}" +
      ".nf-card,.nf-card img{opacity:1!important;visibility:visible!important;animation:none!important}" +
      ".vx-resume-fab,#vxResumeFab{bottom:72px!important}" +
      "}" +
      "@media (min-width:821px){.vx-mood-bar{display:none!important}}";
    document.head.appendChild(s);
  }

  function stripHeaderRight() {
    if (window.matchMedia("(min-width:821px)").matches) return;
    document.querySelectorAll(".nf-header .nf-right, .nf-header .nf-icon-btn, .nf-header .nf-avatar, #mnBtn").forEach(function (el) {
      if (el.id === "nfDesktopRight" || (el.closest && el.closest("#nfDesktopRight"))) return;
      el.remove();
    });
  }

  function dedupeContinue() {
    var rows = document.getElementById("nfRows");
    if (!rows) return;
    var seen = false;
    rows.querySelectorAll(".nf-row").forEach(function (row) {
      var t = ((row.querySelector(".nf-row-title") || {}).textContent || "").toLowerCase();
      if (!/continuer|continue/.test(t)) return;
      if (seen) row.style.display = "none";
      else {
        seen = true;
        row.style.display = "";
      }
    });
  }

  function boot() {
    injectCss();
    stripHeaderRight();
    dedupeContinue();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 100); });
  else setTimeout(boot, 100);
  setTimeout(boot, 1200);

  var rows = document.getElementById("nfRows");
  function watch(r) {
    if (!r || r.dataset.mcWatch) return;
    r.dataset.mcWatch = "1";
    var t = null;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () {
        stripHeaderRight();
        dedupeContinue();
      }, 150);
    }).observe(r, { childList: true });
  }
  watch(rows);
  if (!rows) setTimeout(function () { watch(document.getElementById("nfRows")); }, 800);
})();
