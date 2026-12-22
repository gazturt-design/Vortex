/** Animation guard — light, debounced, no busy loops */
(function () {
  var scheduled = false;

  function killNow() {
    document.querySelectorAll(".is-out, .nf-fade-text").forEach(function (el) {
      el.classList.remove("is-out", "nf-fade-text");
      el.style.opacity = "1";
      el.style.transform = "none";
      el.style.filter = "none";
    });
    var active = document.querySelector(".nf-hero-layer.active");
    if (active) {
      active.style.opacity = "1";
      active.style.transform = "none";
      active.style.animation = "none";
    }
  }

  function kill() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      killNow();
    });
  }

  function boot() {
    killNow();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 400);
  setTimeout(boot, 1500);

  var rows = document.getElementById("nfRows");
  function watch(el) {
    if (!el || el.dataset.animWatch) return;
    el.dataset.animWatch = "1";
    var t = null;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(kill, 80);
    }).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  }
  watch(rows);
  watch(document.querySelector(".nf-hero"));
  if (!rows) setTimeout(function () { watch(document.getElementById("nfRows")); }, 800);
})();
