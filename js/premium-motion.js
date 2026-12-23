/** Premium motion helpers — text swap on hero, no DOM wipe */
(function () {
  var lastTitle = "";

  function softHeroText() {
    var content = document.querySelector(".nf-hero-content");
    if (!content) return;
    var h1 = content.querySelector("h1");
    if (!h1) return;
    var title = h1.textContent || "";
    if (!lastTitle) {
      lastTitle = title;
      return;
    }
    if (title === lastTitle) return;
    lastTitle = title;
    content.classList.add("is-swap");
    // force reflow then reveal — title already updated by featured-hero
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        content.classList.remove("is-swap");
      });
    });
  }

  // observe hero title changes from featured-hero
  function watchHero() {
    var h1 = document.querySelector(".nf-hero-content h1");
    if (!h1 || h1.dataset.motionWatch) return;
    h1.dataset.motionWatch = "1";
    var obs = new MutationObserver(function () {
      softHeroText();
    });
    obs.observe(h1, { characterData: true, childList: true, subtree: true });
  }

  // smooth scroll row buttons if any
  function enhanceRows() {
    document.querySelectorAll(".nf-cards").forEach(function (el) {
      if (el.dataset.smooth) return;
      el.dataset.smooth = "1";
      el.style.scrollBehavior = "smooth";
    });
  }

  function boot() {
    watchHero();
    enhanceRows();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 800);
  setTimeout(boot, 2500);
})();
