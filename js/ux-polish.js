/** UX polish — smoother cards, cleaner interactions */
(function () {
  function css() {
    if (document.getElementById("vxUxPolish")) return;
    var s = document.createElement("style");
    s.id = "vxUxPolish";
    s.textContent =
      ".nf-card{transition:transform .18s cubic-bezier(.2,.8,.2,1),box-shadow .18s}" +
      ".nf-card:active{transform:scale(.97)}" +
      "@media (hover:hover){.nf-card:hover{transform:scale(1.04);box-shadow:0 8px 24px rgba(0,0,0,.5)}}" +
      ".nf-btn{transition:transform .12s,background .15s}" +
      ".nf-btn:active{transform:scale(.96)}" +
      ".nf-hero-content h1,.nf-hero-content p{transition:opacity .25s}";
    document.head.appendChild(s);
  }

  function boot() {
    css();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();