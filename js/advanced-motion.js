/** Advanced motion — staggered reveals, hero swap, press cascade */
(function () {
  function css() {
    if (document.getElementById("vxAdvMotion")) return;
    var s = document.createElement("style");
    s.id = "vxAdvMotion";
    s.textContent =
      ".nf-card{will-change:transform;transform:translateZ(0)}" +
      ".nf-card.is-in{animation:vxCardIn .42s cubic-bezier(.2,.7,.2,1) both}" +
      "@keyframes vxCardIn{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:none}}" +
      ".nf-hero-content.is-swap{opacity:0;transform:translateY(6px);transition:opacity .22s,transform .22s}" +
      ".nf-hero-content{transition:opacity .28s cubic-bezier(.2,.8,.2,1),transform .28s}" +
      ".nf-btn{position:relative;overflow:hidden}" +
      ".nf-btn::after{content:'';position:absolute;inset:0;background:rgba(255,255,255,.12);opacity:0;transition:opacity .15s}" +
      ".nf-btn:active::after{opacity:1}" +
      ".nf-row{opacity:0;transform:translateY(8px);animation:vxRowIn .5s cubic-bezier(.2,.7,.2,1) forwards}" +
      "@keyframes vxRowIn{to{opacity:1;transform:none}}" +
      ".player-overlay{transition:opacity .25s ease}" +
      "@media (prefers-reduced-motion:reduce){" +
      ".nf-card.is-in,.nf-row{animation:none!important;opacity:1!important;transform:none!important}" +
      "}";
    document.head.appendChild(s);
  }

  function revealCards() {
    var cards = document.querySelectorAll(".nf-card:not(.is-in)");
    cards.forEach(function (c, i) {
      if (i > 24) return;
      c.style.animationDelay = (i % 8) * 0.03 + "s";
      c.classList.add("is-in");
    });
  }

  function revealRows() {
    var rows = document.querySelectorAll(".nf-row:not(.is-revealed)");
    rows.forEach(function (r, i) {
      if (i > 12) return;
      r.style.animationDelay = i * 0.04 + "s";
      r.classList.add("is-revealed");
    });
  }

  var obs;
  function watch() {
    if (obs) return;
    var root = document.getElementById("nfRows") || document.body;
    if (!root) return;
    obs = new MutationObserver(function () {
      if (watch._raf) return;
      watch._raf = requestAnimationFrame(function () {
        watch._raf = 0;
        revealCards();
        revealRows();
      });
    });
    obs.observe(root, { childList: true, subtree: true });
  }

  function boot() {
    css();
    revealCards();
    revealRows();
    watch();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 600);
})();