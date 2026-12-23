/** Soft fades everywhere — never touch player display:none logic */
(function () {
  function inject() {
    if (document.getElementById("vxMotionAllCss")) return;
    var s = document.createElement("style");
    s.id = "vxMotionAllCss";
    s.textContent =
      /* panels / plus / settings */
      ".vx-plus-panel,.vx-settings-panel,#vxPlusSheet,.plus-panel," +
      ".nf-plus-panel,[data-panel],.vx-sheet{" +
      "transition:opacity .32s ease,transform .36s cubic-bezier(.22,1,.36,1)!important}" +
      ".vx-plus-panel:not(.open):not(.active),.vx-sheet:not(.open){" +
      "opacity:0;transform:translateY(18px)}" +
      ".vx-plus-panel.open,.vx-plus-panel.active,.vx-sheet.open{" +
      "opacity:1;transform:translateY(0)}" +
      /* auth */
      "#authOverlay{transition:opacity .3s ease}" +
      /* search */
      ".search-overlay{transition:opacity .28s ease}" +
      /* details */
      ".details-modal{transition:opacity .34s ease}" +
      ".details-modal.active .dm-content{" +
      "animation:vxRise .4s cubic-bezier(.22,1,.36,1) both}" +
      "@keyframes vxRise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}" +
      /* buttons */
      ".nf-btn,.dm-btn-play,.dm-btn-fav,.player-btn,.vx-prov-btn,.nf-tab{" +
      "transition:transform .15s ease,filter .2s ease,color .2s ease}" +
      ".nf-btn:active,.dm-btn-play:active,.player-btn:active,.nf-tab:active{transform:scale(.96)}" +
      /* cards press */
      ".nf-card.vx-press{transform:scale(.96)!important;transition:transform .12s ease!important}" +
      /* rows */
      ".nf-row.vx-row-in{animation:vxRowIn .45s cubic-bezier(.22,1,.36,1) both}" +
      "@keyframes vxRowIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}" +
      /* header */
      ".nf-header{transition:background .3s ease,backdrop-filter .3s ease}" +
      ".nf-header.vx-scrolled{background:rgba(0,0,0,.75)!important;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}" +
      /* exclusive grid */
      ".vx-ex-card{animation:vxPop .35s cubic-bezier(.22,1,.36,1) both}" +
      "@keyframes vxPop{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}";
    document.head.appendChild(s);
  }

  function press(el) {
    if (!el) return;
    el.classList.add("vx-press");
    setTimeout(function () {
      el.classList.remove("vx-press");
    }, 140);
  }

  function boot() {
    inject();
    if (!window.__vxPressBound) {
      window.__vxPressBound = true;
      document.addEventListener(
        "click",
        function (e) {
          var c = e.target.closest && e.target.closest(".nf-card,.vx-ex-card,.vx-continue-card,.nf-card-top");
          if (c) press(c);
        },
        true
      );
    }
    if (!window.__vxHeaderScroll) {
      window.__vxHeaderScroll = true;
      window.addEventListener(
        "scroll",
        function () {
          var h = document.querySelector(".nf-header");
          if (h)
            h.classList.toggle(
              "vx-scrolled",
              (window.scrollY || document.documentElement.scrollTop) > 20
            );
        },
        { passive: true }
      );
    }
    var rows = document.querySelectorAll("#nfRows .nf-row:not(.vx-row-in)");
    var i = 0;
    rows.forEach(function (r) {
      if (r.style.display === "none") return;
      r.style.animationDelay = Math.min(i * 0.05, 0.45) + "s";
      r.classList.add("vx-row-in");
      i++;
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 600);
  setTimeout(boot, 2000);
})();
