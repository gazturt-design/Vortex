/** Clic film/série = fondu d'avant (fiche cascade) puis lecture possible */
(function () {
  function css() {
    if (document.getElementById("vxCineCss")) return;
    var s = document.createElement("style");
    s.id = "vxCineCss";
    s.textContent =
      /* bypass anim-kill on press */
      ".nf-card.vx-cine-press,.nf-card-wide.vx-cine-press,.nf-card-top.vx-cine-press," +
      ".vx-ex-card.vx-cine-press,.vx-continue-card.vx-cine-press{" +
      "transform:scale(.93)!important;filter:brightness(.8)!important;" +
      "transition:transform .16s ease,filter .16s ease!important;" +
      "animation:none!important}" +
      /* voile */
      ".vx-cine-veil{position:fixed;inset:0;z-index:99950;background:#000;" +
      "opacity:0;pointer-events:none;transition:opacity .28s cubic-bezier(.22,1,.36,1)}" +
      ".vx-cine-veil.on{opacity:.45}" +
      /* ===== DETAILS — animation d'avant (cascade) ===== */
      "#detailsModal.details-modal{" +
      "opacity:0;pointer-events:none;visibility:hidden;" +
      "transition:opacity .38s cubic-bezier(.22,1,.36,1),visibility .38s;" +
      "background:rgba(0,0,0,0)}" +
      "#detailsModal.details-modal.active{" +
      "opacity:1!important;pointer-events:auto!important;visibility:visible!important;" +
      "background:rgba(0,0,0,.82)!important}" +
      "#detailsModal.active .dm-backdrop," +
      "#detailsModal.active .dm-backdrop img{" +
      "animation:vxCineBack .55s cubic-bezier(.22,1,.36,1) both!important;" +
      "transform-origin:center center}" +
      "@keyframes vxCineBack{" +
      "0%{opacity:0;transform:scale(1.1)}" +
      "100%{opacity:1;transform:scale(1)}}" +
      "#detailsModal.active .dm-content{" +
      "animation:vxCineBody .5s cubic-bezier(.22,1,.36,1) .05s both!important}" +
      "@keyframes vxCineBody{" +
      "0%{opacity:0;transform:translateY(32px) scale(.97)}" +
      "100%{opacity:1;transform:none}}" +
      "#detailsModal.active .dm-title{" +
      "animation:vxCineBit .4s cubic-bezier(.22,1,.36,1) .12s both!important}" +
      "#detailsModal.active .dm-meta{" +
      "animation:vxCineBit .4s cubic-bezier(.22,1,.36,1) .18s both!important}" +
      "#detailsModal.active .dm-overview{" +
      "animation:vxCineBit .4s cubic-bezier(.22,1,.36,1) .24s both!important}" +
      "#detailsModal.active .dm-actions{" +
      "animation:vxCineBit .4s cubic-bezier(.22,1,.36,1) .3s both!important}" +
      "#detailsModal.active #dmTvSection," +
      "#detailsModal.active #dmSimilarSection{" +
      "animation:vxCineBit .4s cubic-bezier(.22,1,.36,1) .36s both!important}" +
      "@keyframes vxCineBit{" +
      "0%{opacity:0;transform:translateY(14px)}" +
      "100%{opacity:1;transform:none}}" +
      /* player entrée */
      "#playerOverlay.player-overlay.active{" +
      "animation:vxCinePlayer .45s cubic-bezier(.22,1,.36,1) both!important}" +
      "@keyframes vxCinePlayer{" +
      "0%{opacity:0}" +
      "100%{opacity:1}}" +
      "#playerOverlay.active .player-header{" +
      "animation:vxCineHead .4s cubic-bezier(.22,1,.36,1) .08s both!important}" +
      "@keyframes vxCineHead{" +
      "0%{opacity:0;transform:translateY(-10px)}" +
      "100%{opacity:1;transform:none}}";
    document.head.appendChild(s);
  }

  function veilPulse() {
    var v = document.getElementById("vxCineVeil");
    if (!v) {
      v = document.createElement("div");
      v.id = "vxCineVeil";
      v.className = "vx-cine-veil";
      document.body.appendChild(v);
    }
    v.classList.add("on");
    setTimeout(function () {
      v.classList.remove("on");
    }, 380);
  }

  function press(el) {
    if (!el) return;
    el.classList.add("vx-cine-press");
    setTimeout(function () {
      el.classList.remove("vx-cine-press");
    }, 200);
  }

  /** intercept card clicks → openDetails with fade (not instant play) */
  function patchCards() {
    document.querySelectorAll(".nf-card, .nf-card-top, .vx-ex-card, .vx-continue-card").forEach(function (card) {
      if (card.__vxCine) return;
      card.__vxCine = true;
      card.addEventListener(
        "click",
        function (e) {
          // let continue-watching / explicit play buttons through if data-play
          if (card.getAttribute("data-direct-play") === "1") return;

          press(card);
          veilPulse();

          // extract id/type from existing handlers by reading play args if stored
          var id = card.getAttribute("data-id");
          var type = card.getAttribute("data-type") || "movie";

          // try parse from onclick string
          if (!id && card.onclick) {
            try {
              var src = card.onclick.toString();
              var m = src.match(/play\s*\(\s*(\d+)\s*,\s*['"]([^'"]*)['"]\s*,\s*['"](\w+)['"]/);
              if (m) {
                id = m[1];
                type = m[3];
              }
            } catch (err) {}
          }

          if (id && typeof window.openDetails === "function") {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            // slight delay so press+veil show
            setTimeout(function () {
              window.openDetails(Number(id), type === "anime" ? "tv" : type);
              // re-trigger active class for CSS cascade
              var modal = document.getElementById("detailsModal");
              if (modal) {
                modal.classList.remove("active");
                void modal.offsetWidth;
                modal.classList.add("active");
              }
            }, 120);
          }
        },
        true
      );
    });
  }

  /** also stamp data-id on cards for reliable open */
  function stampFromPlay() {
    if (typeof window.play !== "function" || window.play.__vxCineStamp) return;
    // don't wrap nuclear play — only stamp when createPortraitCard runs via MutationObserver
  }

  function observe() {
    var rows = document.getElementById("nfRows");
    if (!rows || rows.__vxCineObs) return;
    rows.__vxCineObs = true;
    new MutationObserver(function () {
      // stamp ids from onclick attributes if any
      document.querySelectorAll(".nf-card, .nf-card-top").forEach(function (card) {
        if (card.getAttribute("data-id")) return;
        var oc = card.getAttribute("onclick") || "";
        var m = oc.match(/play\((\d+)/);
        if (m) card.setAttribute("data-id", m[1]);
      });
      patchCards();
    }).observe(rows, { childList: true, subtree: true });
  }

  /** Hook openDetails to always replay enter animation */
  function hookDetails() {
    if (typeof window.openDetails !== "function" || window.openDetails.__vxCine) return;
    var orig = window.openDetails;
    window.openDetails = function (id, type) {
      var modal = document.getElementById("detailsModal");
      if (modal) {
        modal.classList.remove("active");
        void modal.offsetWidth;
      }
      var r = orig.apply(this, arguments);
      if (modal) {
        requestAnimationFrame(function () {
          modal.classList.add("active");
        });
      }
      return r;
    };
    window.openDetails.__vxCine = true;
  }

  function boot() {
    css();
    hookDetails();
    observe();
    patchCards();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 400);
  setTimeout(boot, 1500);
  setTimeout(boot, 3500);
})();
