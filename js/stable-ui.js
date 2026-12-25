/** Stable UI — aggressive loading hide + stronger dedupe + flicker lock */
(function () {
  var lockedSrc = new WeakMap();

  function css() {
    if (document.getElementById("vxStableUiCss")) return;
    var s = document.createElement("style");
    s.id = "vxStableUiCss";
    s.textContent =
      "#loadingContainer{display:none!important;visibility:hidden!important;opacity:0!important;height:0!important;overflow:hidden!important}" +
      ".nf-card img,.nf-top-img,.nf-cards img{" +
      "opacity:1!important;transition:none!important;animation:none!important;" +
      "transform:none!important;filter:none!important;will-change:auto!important}" +
      ".nf-card,.nf-row,.vx-continue-row,.vx-continue-card{" +
      "animation:none!important;opacity:1!important}" +
      ".nf-hero-content,.nf-hero-content *{animation:none!important}" +
      ".nf-hero-content{opacity:1!important;transform:none!important}" +
      ".nf-row[data-deduped]{display:none!important}";
    document.head.appendChild(s);
  }

  function hideLoading() {
    var box = document.getElementById("loadingContainer");
    if (box) {
      box.style.display = "none";
      box.style.visibility = "hidden";
      box.style.opacity = "0";
      box.style.height = "0";
      box.style.overflow = "hidden";
    }
  }

  function dedupeRows() {
    var rows = document.getElementById("nfRows");
    if (!rows) return;
    var seen = {};
    [].slice.call(rows.children).forEach(function (row) {
      var titleEl = row.querySelector(".nf-row-title, h2, .row-title");
      var title = (titleEl ? titleEl.textContent : "").trim().toLowerCase().replace(/\s+/g, " ");
      if (!title || title.length < 3) return;
      if (seen[title]) {
        row.style.display = "none";
        row.setAttribute("data-deduped", "1");
      } else {
        seen[title] = true;
        if (row.getAttribute("data-deduped")) {
          row.style.display = "";
          row.removeAttribute("data-deduped");
        }
      }
    });
  }

  function stabilizeImg(img) {
    if (!img || img.tagName !== "IMG") return;
    img.style.opacity = "1";
    img.style.transition = "none";
    img.style.animation = "none";
    if (!img.dataset.vxStable) {
      img.dataset.vxStable = "1";
      img.addEventListener("error", function () {
        this.style.opacity = "1";
        this.style.background = "#222";
      }, { once: true });
    }
    try {
      var prev = lockedSrc.get(img);
      if (prev && img.src && prev === img.src) return;
      if (img.src) lockedSrc.set(img, img.src);
    } catch (e) {}
  }

  function scan() {
    document.querySelectorAll(".nf-card img, .nf-top-img, .nf-cards img").forEach(stabilizeImg);
  }

  function guardRender() {
    if (typeof window.renderAllRows !== "function") return false;
    if (window.renderAllRows.__stable) return true;
    var orig = window.renderAllRows;
    var calls = 0;
    window.renderAllRows = function () {
      calls++;
      if (calls > 1) return;
      var r = orig.apply(this, arguments);
      setTimeout(function () { scan(); dedupeRows(); }, 80);
      return r;
    };
    window.renderAllRows.__stable = true;
    return true;
  }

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
    obs = new MutationObserver(function () {
      if (watch._raf) return;
      watch._raf = requestAnimationFrame(function () {
        watch._raf = 0;
        scan();
        dedupeRows();
      });
    });
    obs.observe(root, { childList: true, subtree: true });
  }

  function boot() {
    css();
    hideLoading();
    dedupeRows();
    scan();
    guardRender();
    guardContinue();
    watch();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 200);
  setTimeout(boot, 800);
  setTimeout(function () {
    hideLoading();
    dedupeRows();
    scan();
  }, 1800);
  setTimeout(hideLoading, 3000);
  setInterval(function () {
    hideLoading();
    dedupeRows();
  }, 4000);
})();