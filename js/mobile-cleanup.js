/** Mobile cleanup — hide duplicate bars, keep Netflix tabbar only */
(function () {
  function isPhone() {
    return window.matchMedia("(max-width:820px)").matches;
  }

  function injectCss() {
    if (document.getElementById("mobileCleanupCss")) return;
    var s = document.createElement("style");
    s.id = "mobileCleanupCss";
    s.textContent =
      "@media (max-width:820px){" +
      ".vx-genre-bar,.vx-mood-bar,.vx-dur-bar,#vxGroupPills,.vx-group-pills," +
      ".grouped-pills,.nf-group-bar{display:none!important}" +
      ".nf-header .nf-right,.nf-header .nf-icon-btn,.nf-header .nf-avatar,#mnBtn{display:none!important}" +
      ".nf-card,.nf-card img{opacity:1!important;visibility:visible!important;animation:none!important}" +
      ".vx-resume-fab,#vxResumeFab{bottom:76px!important}" +
      "}";
    document.head.appendChild(s);
  }

  function hideDupes() {
    if (!isPhone()) return;
    document.querySelectorAll(".vx-genre-bar,.vx-mood-bar,.vx-dur-bar,#vxGroupPills,.vx-group-pills,.grouped-pills,.nf-group-bar").forEach(function (el) {
      el.style.display = "none";
    });
  }

  function boot() {
    injectCss();
    hideDupes();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 800);
  setTimeout(boot, 2500);
})();
