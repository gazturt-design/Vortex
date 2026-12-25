/** Clic film/série = animation nette + ouverture claire */
(function () {
  function css() {
    if (document.getElementById("vxCineCss")) return;
    var s = document.createElement("style");
    s.id = "vxCineCss";
    s.textContent = `
      .nf-card.vx-cine-press,.nf-card-wide.vx-cine-press,.nf-card-top.vx-cine-press,
      .vx-ex-card.vx-cine-press,.vx-continue-card.vx-cine-press{
        transform:scale(.94)!important;filter:brightness(.75)!important;
        transition:transform .14s cubic-bezier(.2,.8,.2,1),filter .14s ease!important;
        animation:none!important;
      }
      .vx-cine-veil{position:fixed;inset:0;z-index:99950;background:#000;
        opacity:0;pointer-events:none;transition:opacity .32s cubic-bezier(.22,1,.36,1)}
      .vx-cine-veil.on{opacity:.55}

      #detailsModal.details-modal{
        opacity:0;pointer-events:none;visibility:hidden;
        transition:opacity .42s cubic-bezier(.22,1,.36,1),visibility .42s;
        background:rgba(0,0,0,0)}
      #detailsModal.details-modal.active{
        opacity:1!important;pointer-events:auto!important;visibility:visible!important;
        background:rgba(0,0,0,.86)!important}

      #detailsModal.active .dm-backdrop,
      #detailsModal.active .dm-backdrop img{
        animation:vxCineBack .6s cubic-bezier(.22,1,.36,1) both!important;
        transform-origin:center center}
      @keyframes vxCineBack{
        0%{opacity:0;transform:scale(1.12)}
        100%{opacity:1;transform:scale(1)}}

      #detailsModal.active .dm-content{
        animation:vxCineBody .52s cubic-bezier(.22,1,.36,1) .06s both!important}
      @keyframes vxCineBody{
        0%{opacity:0;transform:translateY(40px) scale(.96)}
        100%{opacity:1;transform:none}}

      #detailsModal.active .dm-title{
        animation:vxCineBit .42s cubic-bezier(.22,1,.36,1) .14s both!important}
      #detailsModal.active .dm-meta{
        animation:vxCineBit .42s cubic-bezier(.22,1,.36,1) .2s both!important}
      #detailsModal.active .dm-overview{
        animation:vxCineBit .42s cubic-bezier(.22,1,.36,1) .26s both!important}
      #detailsModal.active .dm-actions{
        animation:vxCineBit .42s cubic-bezier(.22,1,.36,1) .32s both!important}
      #detailsModal.active #dmTvSection,
      #detailsModal.active #dmSimilarSection{
        animation:vxCineBit .42s cubic-bezier(.22,1,.36,1) .38s both!important}
      @keyframes vxCineBit{
        0%{opacity:0;transform:translateY(18px)}
        100%{opacity:1;transform:none}}

      #playerOverlay.player-overlay.active{
        animation:vxCinePlayer .5s cubic-bezier(.22,1,.36,1) both!important}
      @keyframes vxCinePlayer{
        0%{opacity:0}
        100%{opacity:1}}
      #playerOverlay.active .player-header{
        animation:vxCineHead .42s cubic-bezier(.22,1,.36,1) .1s both!important}
      @keyframes vxCineHead{
        0%{opacity:0;transform:translateY(-12px)}
        100%{opacity:1;transform:none}}
    `;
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
    setTimeout(function () { v.classList.remove("on"); }, 420);
  }

  function press(el) {
    if (!el) return;
    el.classList.add("vx-cine-press");
    setTimeout(function () { el.classList.remove("vx-cine-press"); }, 180);
  }

  function patchCards() {
    document.querySelectorAll(".nf-card, .nf-card-top, .vx-ex-card, .vx-continue-card").forEach(function (card) {
      if (card.__vxCine) return;
      card.__vxCine = true;
      card.addEventListener("click", function (e) {
        if (card.getAttribute("data-direct-play") === "1") return;

        press(card);
        veilPulse();

        var id = card.getAttribute("data-id");
        var type = card.getAttribute("data-type") || "movie";

        if (!id && card.onclick) {
          try {
            var src = card.onclick.toString();
            var m = src.match(/play\s*\(\s*(\d+)\s*,\s*['"]([^'"]*)['"]\s*,\s*['"](\w+)['"]/);
            if (m) { id = m[1]; type = m[3]; }
          } catch (err) {}
        }

        if (id && typeof window.openDetails === "function") {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          setTimeout(function () {
            window.openDetails(Number(id), type === "anime" ? "tv" : type);
            var modal = document.getElementById("detailsModal");
            if (modal) {
              modal.classList.remove("active");
              void modal.offsetWidth;
              modal.classList.add("active");
            }
          }, 140);
        }
      }, true);
    });
  }

  function observe() {
    var rows = document.getElementById("nfRows");
    if (!rows || rows.__vxCineObs) return;
    rows.__vxCineObs = true;
    new MutationObserver(function () {
      document.querySelectorAll(".nf-card, .nf-card-top").forEach(function (card) {
        if (card.getAttribute("data-id")) return;
        var oc = card.getAttribute("onclick") || "";
        var m = oc.match(/play\((\d+)/);
        if (m) card.setAttribute("data-id", m[1]);
      });
      patchCards();
    }).observe(rows, { childList: true, subtree: true });
  }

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
        requestAnimationFrame(function () { modal.classList.add("active"); });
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