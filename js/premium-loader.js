/** Loader cinematic haute qualite */
(function () {
  function css() {
    if (document.getElementById("vxLoaderCss")) return;
    var s = document.createElement("style");
    s.id = "vxLoaderCss";
    s.textContent =
      ".vx-loader-overlay{position:fixed;inset:0;z-index:12000;background:#000;display:flex;flex-direction:column;" +
      "align-items:center;justify-content:center;gap:28px;transition:opacity .7s cubic-bezier(.22,1,.36,1),visibility .7s}" +
      ".vx-loader-overlay.done{opacity:0;visibility:hidden;pointer-events:none}" +
      ".vx-loader-logo{font-size:clamp(2.4rem,8vw,3.6rem);font-weight:900;letter-spacing:.12em;color:#e50914;" +
      "animation:vxLogoPulse 1.8s ease-in-out infinite;text-shadow:0 0 40px rgba(229,9,20,.35)}" +
      "@keyframes vxLogoPulse{0%,100%{opacity:.85;transform:scale(1)}50%{opacity:1;transform:scale(1.04)}}" +
      ".vx-loader-ring{width:56px;height:56px;border-radius:50%;border:3px solid rgba(255,255,255,.08);" +
      "border-top-color:#e50914;animation:vxSpin .85s linear infinite}" +
      "@keyframes vxSpin{to{transform:rotate(360deg)}}" +
      ".vx-loader-bar{width:min(220px,60vw);height:3px;background:rgba(255,255,255,.1);border-radius:99px;overflow:hidden}" +
      ".vx-loader-bar>i{display:block;height:100%;width:0%;background:linear-gradient(90deg,#e50914,#ff6b6b,#e50914);" +
      "background-size:200% 100%;animation:vxBar 1.4s ease-in-out infinite;border-radius:99px}" +
      "@keyframes vxBar{0%{width:0%;background-position:0 0}50%{width:70%}100%{width:100%;background-position:100% 0}}" +
      ".vx-loader-caption{color:rgba(255,255,255,.45);font-size:.8rem;letter-spacing:.04em}" +
      /* hide stock loader chrome */
      "#loadingContainer{opacity:0!important;pointer-events:none!important}";
    document.head.appendChild(s);
  }

  function mount() {
    if (document.getElementById("vxLoader")) return document.getElementById("vxLoader");
    css();
    var el = document.createElement("div");
    el.id = "vxLoader";
    el.className = "vx-loader-overlay";
    el.innerHTML =
      '<div class="vx-loader-logo">VORTEX</div>' +
      '<div class="vx-loader-ring" aria-hidden="true"></div>' +
      '<div class="vx-loader-bar"><i></i></div>' +
      '<div class="vx-loader-caption">Preparation de votre catalogue…</div>';
    document.body.appendChild(el);
    return el;
  }

  function hide() {
    var el = document.getElementById("vxLoader");
    if (!el) return;
    el.classList.add("done");
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 800);
    var stock = document.getElementById("loadingContainer");
    if (stock) stock.classList.add("hide");
  }

  function boot() {
    mount();
    // hide when rows painted or timeout
    var n = 0;
    function check() {
      var rows = document.getElementById("nfRows");
      var cards = rows ? rows.querySelectorAll(".nf-card").length : 0;
      var stock = document.getElementById("loadingContainer");
      var stockHidden = stock && stock.classList.contains("hide");
      if (cards > 20 || stockHidden || n > 40) {
        hide();
        return;
      }
      n++;
      setTimeout(check, 250);
    }
    setTimeout(check, 600);
    // safety max 12s
    setTimeout(hide, 12000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
    // mount ASAP for FOUC
    try {
      mount();
    } catch (e) {}
  } else boot();
})();
