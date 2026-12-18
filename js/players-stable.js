/** Lecteurs stables — change de source UNIQUEMENT si l'iframe ne charge pas */
(function () {
  let timer = null;
  let gen = 0;
  let loaded = false;
  let wired = false;

  function frame() {
    return document.getElementById("playerFrame");
  }

  function wire() {
    if (wired) return;
    const f = frame();
    if (!f) return;
    wired = true;
    f.addEventListener("load", () => {
      loaded = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      try {
        if (typeof window._sourceTimer !== "undefined" && window._sourceTimer) {
          clearTimeout(window._sourceTimer);
          window._sourceTimer = null;
        }
        window._sourceLoaded = true;
      } catch (e) {}
    });
  }

  function patch() {
    if (typeof window.loadCurrentSource !== "function") return false;
    wire();

    const origLoad = window.loadCurrentSource;
    const origTry = window.tryNextSource;
    const origChange = window.changeSource;
    const origClose = window.closePlayer;
    const origPlay = window.play;

    window.loadCurrentSource = function () {
      if (!window.currentPlayer) return;
      if (timer) clearTimeout(timer);
      timer = null;
      loaded = false;
      const g = ++gen;
      wire();
      try {
        origLoad();
      } catch (e) {
        console.warn(e);
      }
      try {
        if (typeof window._sourceTimer !== "undefined" && window._sourceTimer) {
          clearTimeout(window._sourceTimer);
          window._sourceTimer = null;
        }
      } catch (e) {}
      timer = setTimeout(() => {
        if (g !== gen) return;
        if (loaded) return;
        if (!window.currentPlayer) return;
        if (typeof window.tryNextSource === "function") window.tryNextSource();
      }, 14000);
    };

    window.tryNextSource = function () {
      if (loaded) return;
      if (typeof origTry === "function") origTry();
    };

    window.changeSource = function () {
      loaded = false;
      if (timer) clearTimeout(timer);
      if (typeof origChange === "function") origChange();
    };

    window.closePlayer = function () {
      if (timer) clearTimeout(timer);
      timer = null;
      loaded = false;
      gen++;
      if (typeof origClose === "function") origClose();
    };

    if (typeof origPlay === "function") {
      window.play = function () {
        loaded = false;
        if (timer) clearTimeout(timer);
        return origPlay.apply(this, arguments);
      };
    }
    return true;
  }

  function boot() {
    if (patch()) return;
    setTimeout(boot, 400);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 50));
  } else setTimeout(boot, 50);
  setTimeout(boot, 800);
  setTimeout(boot, 2000);
})();
