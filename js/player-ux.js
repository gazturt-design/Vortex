/** Player UX — simple, lisible, style Netflix mobile */
(function () {
  function inject() {
    if (document.getElementById("vxPlayerUxCss")) return;
    var s = document.createElement("style");
    s.id = "vxPlayerUxCss";
    s.textContent =
      ".player-overlay{flex-direction:column;background:#000}" +
      ".player-overlay.active{display:flex!important}" +
      ".player-header{display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(rgba(0,0,0,.9),rgba(0,0,0,.55));position:absolute;top:0;left:0;right:0;z-index:5}" +
      ".player-title{flex:1;font-size:.9rem;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".player-source-select{max-width:42%;background:#1a1a1a;color:#fff;border:1px solid #333;border-radius:8px;padding:6px 8px;font-size:.72rem}" +
      ".player-btn{background:rgba(255,255,255,.12);border:none;color:#fff;border-radius:8px;padding:8px 10px;font-size:.75rem;font-weight:600}" +
      ".player-btn.danger{background:#e50914}" +
      "#playerFrame{flex:1;width:100%;border:0;background:#000;min-height:0}" +
      /* bottom help bar */
      ".vx-player-help{position:absolute;left:0;right:0;bottom:0;z-index:5;padding:10px 14px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(0,0,0,.85));display:flex;gap:8px;align-items:center;justify-content:space-between}" +
      ".vx-player-help .hint{font-size:.72rem;color:#bbb;flex:1}" +
      ".vx-player-help button{background:#fff;color:#000;border:none;border-radius:999px;padding:8px 14px;font-weight:700;font-size:.75rem}" +
      ".vx-player-help .next-src{background:rgba(255,255,255,.15);color:#fff}" +
      "@media (max-width:820px){.player-header{padding-top:calc(10px + env(safe-area-inset-top))}}";
    document.head.appendChild(s);
  }

  function ensureHelp() {
    var ov = document.getElementById("playerOverlay");
    if (!ov || document.getElementById("vxPlayerHelp")) return;
    var bar = document.createElement("div");
    bar.className = "vx-player-help";
    bar.id = "vxPlayerHelp";
    bar.innerHTML =
      '<div class="hint">Si l\'image ne charge pas → change de lecteur</div>' +
      '<button type="button" class="next-src" id="vxPlayerNext">Autre lecteur</button>' +
      '<button type="button" id="vxPlayerClose">Fermer</button>';
    ov.appendChild(bar);
    document.getElementById("vxPlayerNext").onclick = function () {
      try {
        if (typeof window.tryNextSource === "function") window.tryNextSource();
        else if (typeof window.changeSource === "function") {
          var sel = document.getElementById("playerSource");
          if (sel && sel.options.length) {
            sel.selectedIndex = (sel.selectedIndex + 1) % sel.options.length;
            window.changeSource();
          }
        }
      } catch (e) {}
    };
    document.getElementById("vxPlayerClose").onclick = function () {
      if (typeof window.closePlayer === "function") window.closePlayer();
    };
  }

  function polishHeader() {
    var header = document.querySelector(".player-header");
    if (!header) return;
    // make close obvious
    var btns = header.querySelectorAll(".player-btn");
    btns.forEach(function (b) {
      if (/Fermer|close|✕|X/i.test(b.textContent) || b.getAttribute("title") === "Fermer") {
        b.classList.add("danger");
        b.textContent = "Fermer";
      }
    });
  }

  function boot() {
    inject();
    ensureHelp();
    polishHeader();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 800);

  // when player opens, refresh help
  var obs = new MutationObserver(function () {
    var ov = document.getElementById("playerOverlay");
    if (ov && ov.classList.contains("active")) {
      ensureHelp();
      polishHeader();
    }
  });
  if (document.body) obs.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class"] });
})();
