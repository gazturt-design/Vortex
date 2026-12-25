/** UX polish — smoother cards, cleaner interactions, better mobile feel */
(function () {
  function css() {
    if (document.getElementById("vxUxPolish")) return;
    var s = document.createElement("style");
    s.id = "vxUxPolish";
    s.textContent =
      ".nf-card{transition:transform .18s cubic-bezier(.2,.8,.2,1),box-shadow .18s;border-radius:8px;overflow:hidden}" +
      ".nf-card:active{transform:scale(.96)}" +
      "@media (hover:hover){.nf-card:hover{transform:scale(1.05);box-shadow:0 10px 28px rgba(0,0,0,.55)}}" +
      ".nf-btn{transition:transform .12s,background .15s,opacity .15s;border-radius:6px}" +
      ".nf-btn:active{transform:scale(.95);opacity:.9}" +
      ".nf-hero-content h1,.nf-hero-content p{transition:opacity .25s}" +
      ".nf-row{margin-bottom:28px}" +
      ".nf-row-title{font-size:1.15rem;letter-spacing:-.01em;margin-bottom:10px;font-weight:700}" +
      ".nf-cards{gap:10px;padding:4px 16px 12px}" +
      ".nf-header{backdrop-filter:blur(12px);background:rgba(0,0,0,.65);border-bottom:1px solid rgba(255,255,255,.06)}" +
      ".nf-hero{margin-bottom:8px}" +
      "@media (max-width:820px){" +
      ".nf-cards{gap:8px;padding:4px 12px 10px}" +
      ".nf-row{margin-bottom:22px}" +
      ".nf-row-title{font-size:1.05rem}" +
      "}" +
      ".search-input{border-radius:10px;padding:14px 16px}" +
      ".player-overlay{background:#000}" +
      ".details-modal{background:#0a0a0a}";
    document.head.appendChild(s);
  }

  function boot() {
    css();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();