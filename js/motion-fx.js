/** Fondus haute qualité — fiche, panels, cartes (lecteur géré par play-nuclear) */
(function () {
  function inject() {
    if (document.getElementById("vxMotionAllCss")) return;
    var s = document.createElement("style");
    s.id = "vxMotionAllCss";
    s.textContent =
      ".vx-plus-panel,.vx-settings-panel,#vxPlusSheet,.plus-panel," +
      ".nf-plus-panel,.vx-sheet{" +
      "transition:opacity .32s ease,transform .36s cubic-bezier(.22,1,.36,1)!important}" +
      "#authOverlay{transition:opacity .3s ease}" +
      ".search-overlay{transition:opacity .3s ease}" +
      /* details soft open */
      ".details-modal{" +
      "transition:opacity .36s cubic-bezier(.22,1,.36,1)!important}" +
      ".details-modal.active .dm-content{" +
      "animation:vxRise .42s cubic-bezier(.22,1,.36,1) both}" +
      ".details-modal.active .dm-backdrop img{" +
      "animation:vxBgIn .55s cubic-bezier(.22,1,.36,1) both}" +
      "@keyframes vxRise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}" +
      "@keyframes vxBgIn{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:scale(1)}}" +
      ".nf-btn,.dm-btn-play,.dm-btn-fav,.player-btn,.vx-prov-btn,.nf-tab{" +
      "transition:transform .15s ease,filter .2s ease,color .2s ease}" +
      ".nf-btn:active,.dm-btn-play:active,.player-btn:active,.nf-tab:active{transform:scale(.96)}" +
      ".nf-card.vx-press{transform:scale(.96)!important;transition:transform .12s ease!important}" +
      ".nf-row.vx-row-in{animation:vxRowIn .45s cubic-bezier(.22,1,.36,1) both}" +
      "@keyframes vxRowIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}" +
      ".nf-header{transition:background .3s ease,backdrop-filter .3s ease}" +
      ".nf-header.vx-scrolled{background:rgba(0,0,0,.75)!important;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}" +
      ".vx-ex-card{animation:vxPop .35s cubic-bezier(.22,1,.36,1) both}" +
      "@keyframes vxPop{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}" +
      /* click veil — brief flash before navigation feel */
      ".vx-click-veil{position:fixed;inset:0;z-index:99990;background:#000;opacity:0;pointer-events:none;" +
      "transition:opacity .22s ease}" +
      ".vx-click-veil.on{opacity:.35}";
    document.head.appendChild(s);
  }

  function veilFlash() {
    var v = document.getElementById("vxClickVeil");
    if (!v) {
      v = document.createElement("div");
      v.id = "vxClickVeil";
      v.className = "vx-click-veil";
      document.body.appendChild(v);
    }
    v.classList.add("on");
    setTimeout(function () {
      v.classList.remove("on");
    }, 280);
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
          var c =
            e.target.closest &&
            e.target.closest(".nf-card,.vx-ex-card,.vx-continue-card,.nf-card-top,.nf-btn-play");
          if (c) {
            press(c);
            veilFlash();
          }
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
