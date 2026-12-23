/** Motion FX v2 — fondus, stagger, header glass, micro-interactions */
(function () {
  var CLOSE_MS = 340;

  function cssGuard() {
    if (document.getElementById("vxMotionFxCss")) return;
    var s = document.createElement("style");
    s.id = "vxMotionFxCss";
    s.textContent =
      ".details-modal{display:block!important}" +
      ".player-overlay{display:flex!important}";
    document.head.appendChild(s);
  }

  function pressCard(el) {
    if (!el) return;
    el.classList.add("vx-press");
    setTimeout(function () {
      el.classList.remove("vx-press");
    }, 150);
  }

  function staggerChildren(root, sel, step) {
    if (!root) return;
    var nodes = root.querySelectorAll(sel);
    nodes.forEach(function (n, i) {
      n.style.animationDelay = Math.min(i * (step || 0.04), 0.7) + "s";
    });
  }

  function hookOpenDetails() {
    if (typeof window.openDetails !== "function" || window.openDetails.__vxFx2) {
      if (typeof window.openDetails === "function") window.openDetails.__vxFx2 = true;
      return;
    }
    var orig = window.openDetails;
    window.openDetails = function (id, type) {
      cssGuard();
      var modal = document.getElementById("detailsModal");
      if (modal) {
        modal.classList.remove("vx-closing", "active");
        void modal.offsetWidth;
      }
      var r = orig.apply(this, arguments);
      if (modal) {
        requestAnimationFrame(function () {
          modal.classList.add("active");
          setTimeout(function () {
            staggerChildren(modal, ".dm-episodes > *, .dm-ep, .dm-seasons > *", 0.035);
          }, 280);
        });
      }
      return r;
    };
    window.openDetails.__vxFx = true;
    window.openDetails.__vxFx2 = true;
  }

  function hookCloseDetails() {
    if (typeof window.closeDetails !== "function" || window.closeDetails.__vxFx2) return;
    var orig = window.closeDetails;
    window.closeDetails = function () {
      var modal = document.getElementById("detailsModal");
      if (!modal || (!modal.classList.contains("active") && !modal.classList.contains("vx-closing"))) {
        return orig.apply(this, arguments);
      }
      modal.classList.add("vx-closing");
      modal.classList.remove("active");
      setTimeout(function () {
        modal.classList.remove("vx-closing");
        try {
          orig.apply(null, []);
        } catch (e) {}
      }, CLOSE_MS);
    };
    window.closeDetails.__vxFx = true;
    window.closeDetails.__vxFx2 = true;
  }

  function hookPlay() {
    if (typeof window.play !== "function" || window.play.__vxFx2) return;
    var orig = window.play;
    window.play = function () {
      cssGuard();
      var modal = document.getElementById("detailsModal");
      if (modal && modal.classList.contains("active")) {
        modal.classList.add("vx-closing");
        modal.classList.remove("active");
      }
      var r = orig.apply(this, arguments);
      var ov = document.getElementById("playerOverlay");
      if (ov) {
        ov.classList.remove("active");
        void ov.offsetWidth;
        requestAnimationFrame(function () {
          ov.classList.add("active");
        });
      }
      return r;
    };
    window.play.__vxFx = true;
    window.play.__vxFx2 = true;
  }

  function hookClosePlayer() {
    if (typeof window.closePlayer !== "function" || window.closePlayer.__vxFx2) return;
    var orig = window.closePlayer;
    window.closePlayer = function () {
      var ov = document.getElementById("playerOverlay");
      if (ov) ov.classList.remove("active");
      setTimeout(function () {
        orig.apply(null, []);
      }, 300);
    };
    window.closePlayer.__vxFx = true;
    window.closePlayer.__vxFx2 = true;
  }

  function bindCardPress() {
    if (window.__vxPressBound) return;
    window.__vxPressBound = true;
    document.addEventListener(
      "click",
      function (e) {
        var card = e.target.closest && e.target.closest(".nf-card, .vx-ex-card, .vx-continue-card, .nf-card-top");
        if (card) pressCard(card);
      },
      true
    );
  }

  function revealRows() {
    var rows = document.querySelectorAll("#nfRows .nf-row:not(.vx-row-in)");
    var i = 0;
    rows.forEach(function (row) {
      if (row.style.display === "none" || row.getAttribute("data-vx-hidden")) return;
      row.style.animationDelay = Math.min(i * 0.07, 0.75) + "s";
      row.classList.add("vx-row-in");
      i++;
    });
  }

  function headerScroll() {
    if (window.__vxHeaderScroll) return;
    window.__vxHeaderScroll = true;
    var last = 0;
    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      var hdr = document.querySelector(".nf-header");
      if (hdr) hdr.classList.toggle("vx-scrolled", y > 24);
      var content = document.querySelector(".nf-hero-content");
      if (content && y < 420) {
        content.style.transform = "translateY(" + Math.round(y * 0.18) + "px)";
        content.style.opacity = String(Math.max(0.35, 1 - y / 380));
      } else if (content && y >= 420) {
        content.style.opacity = "0.35";
      }
      last = y;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* exclusive sheet: stagger cards when grid fills */
  function watchProvGrid() {
    if (window.__vxProvWatch) return;
    window.__vxProvWatch = true;
    var obs = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (!m.addedNodes) return;
        var grid = document.getElementById("vxProvSheetBody");
        if (grid) staggerChildren(grid, ".vx-ex-card", 0.03);
      });
    });
    var boot = setInterval(function () {
      var body = document.getElementById("vxProvSheetBody");
      if (body) {
        clearInterval(boot);
        obs.observe(body, { childList: true });
      }
    }, 500);
  }

  function boot() {
    cssGuard();
    hookOpenDetails();
    hookCloseDetails();
    hookPlay();
    hookClosePlayer();
    bindCardPress();
    revealRows();
    headerScroll();
    watchProvGrid();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 500);
  setTimeout(boot, 1800);
  setTimeout(revealRows, 2600);
  setTimeout(revealRows, 5500);
})();
