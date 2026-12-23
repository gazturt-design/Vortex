/** Transitions fluides type Netflix — ouverture fiche / lecteur */
(function () {
  var CLOSE_MS = 320;

  function cssGuard() {
    /* ensure modal uses opacity path even if nf.css sets display:none */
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
    }, 160);
  }

  /* wrap openDetails for entry animation + card press */
  function hookOpenDetails() {
    if (typeof window.openDetails !== "function" || window.openDetails.__vxFx) return;
    var orig = window.openDetails;
    window.openDetails = function (id, type) {
      cssGuard();
      var modal = document.getElementById("detailsModal");
      if (modal) {
        modal.classList.remove("vx-closing");
        // restart enter animation
        modal.classList.remove("active");
        void modal.offsetWidth;
      }
      var r = orig.apply(this, arguments);
      if (modal) {
        requestAnimationFrame(function () {
          modal.classList.add("active");
        });
      }
      return r;
    };
    window.openDetails.__vxFx = true;
  }

  function hookCloseDetails() {
    if (typeof window.closeDetails !== "function" || window.closeDetails.__vxFx) return;
    var orig = window.closeDetails;
    window.closeDetails = function () {
      var modal = document.getElementById("detailsModal");
      if (!modal || !modal.classList.contains("active")) {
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
  }

  function hookPlay() {
    if (typeof window.play !== "function" || window.play.__vxFx) return;
    var orig = window.play;
    window.play = function () {
      cssGuard();
      // close details with fade if open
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
  }

  function hookClosePlayer() {
    if (typeof window.closePlayer !== "function" || window.closePlayer.__vxFx) return;
    var orig = window.closePlayer;
    window.closePlayer = function () {
      var ov = document.getElementById("playerOverlay");
      if (ov) ov.classList.remove("active");
      setTimeout(function () {
        orig.apply(null, []);
      }, 280);
    };
    window.closePlayer.__vxFx = true;
  }

  /* card click → subtle press then openDetails already does fade */
  function bindCardPress() {
    document.addEventListener(
      "click",
      function (e) {
        var card = e.target.closest && e.target.closest(".nf-card, .vx-ex-card, .vx-continue-card");
        if (card) pressCard(card);
      },
      true
    );
  }

  /* staggered row reveal once */
  function revealRows() {
    var rows = document.querySelectorAll("#nfRows .nf-row:not(.vx-row-in)");
    var i = 0;
    rows.forEach(function (row) {
      if (row.style.display === "none") return;
      row.style.animationDelay = Math.min(i * 0.06, 0.6) + "s";
      row.classList.add("vx-row-in");
      i++;
    });
  }

  function boot() {
    cssGuard();
    hookOpenDetails();
    hookCloseDetails();
    hookPlay();
    hookClosePlayer();
    bindCardPress();
    revealRows();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 600);
  setTimeout(boot, 2000);
  setTimeout(revealRows, 2500);
  setTimeout(revealRows, 5000);
})();
