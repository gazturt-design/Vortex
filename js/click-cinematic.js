/** Cinematic open — le fondu d'avant au clic film/série */
(function () {
  function css() {
    if (document.getElementById("vxCineCss")) return;
    var s = document.createElement("style");
    s.id = "vxCineCss";
    s.textContent =
      /* voile plein écran */
      ".vx-cine-veil{position:fixed;inset:0;z-index:99980;background:#000;" +
      "opacity:0;pointer-events:none;transition:opacity .32s cubic-bezier(.22,1,.36,1)}" +
      ".vx-cine-veil.on{opacity:.55;pointer-events:auto}" +
      /* player entrée (play-nuclear garde display) */
      "#playerOverlay.player-overlay.active{" +
      "animation:vxCinePlayer .48s cubic-bezier(.22,1,.36,1) both!important}" +
      "@keyframes vxCinePlayer{" +
      "0%{opacity:0;transform:scale(1.02)}" +
      "100%{opacity:1;transform:scale(1)}}" +
      "#playerOverlay.active .player-header{" +
      "animation:vxCineHead .42s cubic-bezier(.22,1,.36,1) .1s both}" +
      "@keyframes vxCineHead{" +
      "from{opacity:0;transform:translateY(-12px)}" +
      "to{opacity:1;transform:none}}" +
      "#playerOverlay.active #playerFrame{" +
      "animation:vxCineFrame .5s cubic-bezier(.22,1,.36,1) .12s both}" +
      "@keyframes vxCineFrame{" +
      "from{opacity:0;transform:translateY(10px)}" +
      "to{opacity:1;transform:none}}" +
      /* fiche détails — cascade d'avant */
      ".details-modal.active{" +
      "animation:vxCineModalBg .4s ease both}" +
      "@keyframes vxCineModalBg{" +
      "from{background:rgba(0,0,0,0)}" +
      "to{background:rgba(0,0,0,.78)}}" +
      ".details-modal.active .dm-backdrop{" +
      "animation:vxCineBack .55s cubic-bezier(.22,1,.36,1) both}" +
      "@keyframes vxCineBack{" +
      "from{opacity:0;transform:scale(1.08)}" +
      "to{opacity:1;transform:scale(1)}}" +
      ".details-modal.active .dm-content{" +
      "animation:vxCineBody .48s cubic-bezier(.22,1,.36,1) .06s both}" +
      "@keyframes vxCineBody{" +
      "from{opacity:0;transform:translateY(28px) scale(.985)}" +
      "to{opacity:1;transform:none}}" +
      ".details-modal.active .dm-title{" +
      "animation:vxCineBit .36s cubic-bezier(.22,1,.36,1) .12s both}" +
      ".details-modal.active .dm-meta{" +
      "animation:vxCineBit .36s cubic-bezier(.22,1,.36,1) .18s both}" +
      ".details-modal.active .dm-overview{" +
      "animation:vxCineBit .36s cubic-bezier(.22,1,.36,1) .24s both}" +
      ".details-modal.active .dm-actions{" +
      "animation:vxCineBit .36s cubic-bezier(.22,1,.36,1) .3s both}" +
      "@keyframes vxCineBit{" +
      "from{opacity:0;transform:translateY(12px)}" +
      "to{opacity:1;transform:none}}" +
      /* press carte */
      ".nf-card.vx-cine-press,.vx-ex-card.vx-cine-press,.nf-card-top.vx-cine-press{" +
      "transform:scale(.94)!important;transition:transform .14s ease!important;" +
      "filter:brightness(.85)}";
    document.head.appendChild(s);
  }

  function veil() {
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
    }, 420);
  }

  function press(el) {
    if (!el) return;
    el.classList.add("vx-cine-press");
    setTimeout(function () {
      el.classList.remove("vx-cine-press");
    }, 180);
  }

  function onCardClick(e) {
    var card =
      e.target.closest &&
      e.target.closest(
        ".nf-card, .vx-ex-card, .vx-continue-card, .nf-card-top, .nf-btn-play, .dm-btn-play"
      );
    if (!card) return;
    press(card);
    veil();
  }

  function boot() {
    css();
    if (window.__vxCineBound) return;
    window.__vxCineBound = true;
    document.addEventListener("click", onCardClick, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 400);
})();
