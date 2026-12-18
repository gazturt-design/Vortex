/** Désactive définitivement le bouclier anti-pub */
(function () {
  function kill() {
    try {
      window.adShieldEnabled = false;
      const btn = document.getElementById("adShieldBtn");
      if (btn) btn.style.display = "none";
      const shield = document.getElementById("adShield");
      if (shield) {
        shield.classList.remove("enabled");
        shield.style.display = "none";
        shield.style.pointerEvents = "none";
        shield.querySelectorAll(".ad-shield-layer").forEach((el) => {
          el.style.pointerEvents = "none";
          el.style.display = "none";
        });
      }
      if (typeof window.updateAdShield === "function") {
        window.updateAdShield = function () {
          window.adShieldEnabled = false;
          if (btn) btn.style.display = "none";
          if (shield) {
            shield.classList.remove("enabled");
            shield.style.display = "none";
          }
        };
      }
      if (typeof window.toggleAdShield === "function") {
        window.toggleAdShield = function () {};
      }
    } catch (e) {}
  }
  kill();
  document.addEventListener("DOMContentLoaded", kill);
  setTimeout(kill, 200);
  setTimeout(kill, 1000);
  setTimeout(kill, 3000);
})();
