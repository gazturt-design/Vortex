/** Stable UI — stop poster flicker + lock images after first paint */
(function () {
  var lockedSrc = new WeakMap();

  function css() {
    if (document.getElementById("vxStableUiCss")) return;
    var s = document.createElement("style");
    s.id = "vxStableUiCss";
    s.textContent =
      ".nf-card img,.nf-top-img,.nf-cards img{" +
      "opacity:1!important;transition:none!important;animation:none!important;" +
      "transform:none!important;filter:none!important;will-change:auto!important}" +
      ".nf-card,.nf-row,.vx-continue-row,.vx-continue-card{" +
      "animation:none!important;opacity:1!important}" +
      /* do not force opacity on inactive hero layers */
      ".nf-hero-content,.nf-hero-content *{animation:none!important}" +
      ".nf-hero-content{opacity:1!important;transform:none!important}";
    document.head.appendChild(s);
  }

  function stabilizeImg(img) {
    if (!img || img.tagName !== "IMG") return;
    img.style.opacity = "1";
    img.style.transition = "none";
    img.style.animation = "none";
    if (!img.dataset.vxStable) {
      img.dataset.vxStable = "1";
      img.addEventListener(
        "error",
        function () {
          this.style.opacity = "1";
          this.style.background = "#222";
          // keep broken image box, don't retry loop
        },
        { once: true }
      );
    }
    // prevent src thrashing
    try {
      var prev = lockedSrc.get(img);
      if (prev && img.src && prev === img.src) return;
      if (img.src) lockedSrc.set(img, img.src);
    } catch (e) {}
  }

  function scan() {
    document.querySelectorAll(".nf-card img, .nf-top-img, .nf-cards img").forEach(stabilizeImg);
  }

  // block secondary full catalog wipes
  function guardRender() {
    if (typeof window.renderAllRows !== "function") return false;
    if (window.renderAllRows.__stable) return true;
    var orig = window.renderAllRows;
    var calls = 0;
    window.renderAllRows = function () {
      calls++;
      if (calls > 1) {
        // allow soft updates without wiping if catalog appends
        return;
      }
      var r = orig.apply(this, arguments);
      setTimeout(scan, 50);
      return r;
    };
    window.renderAllRows.__stable = true;
    return true;
  }

  // stop continue-watching double wipe flash
  function guardContinue() {
    if (typeof window.vxRenderContinue !== "function") return;
    if (window.vxRenderContinue.__stable) return;
    var orig = window.vxRenderContinue;
    var last = 0;
    window.vxRenderContinue = function () {
      var now = Date.now();
      if (now - last < 1500) return;
      last = now;
      return orig.apply(this, arguments);
    };
    window.vxRenderContinue.__stable = true;
  }

  var obs;
  function watch() {
    if (obs) return;
    var root = document.getElementById("nfRows") || document.body;
    if (!root) return;
    obs = new MutationObserver(function (muts) {
      var need = false;
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].addedNodes && muts[i].addedNodes.length) {
          need = true;
          break;
        }
      }
      if (need) {
        // rAF batch
        if (watch._raf) return;
        watch._raf = requestAnimationFrame(function () {
          watch._raf = 0;
          scan();
        });
      }
    });
    obs.observe(root, { childList: true, subtree: true });
  }

  function boot() {
    css();
    scan();
    guardRender();
    guardContinue();
    watch();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 400);
  setTimeout(function () {
    guardRender();
    guardContinue();
    scan();
  }, 2000);
})();
