/** Auth session sync — no logged-in / create-account contradiction */
(function () {
  function currentUser() {
    try {
      if (window.Auth) {
        if (Auth._user) return Auth._user;
        if (typeof Auth.user === "function") return Auth.user();
      }
    } catch (e) {}
    return null;
  }

  function stripPrompts() {
    var ids = ["vxPromoBox", "vxPromoSad", "accountPromo", "accountPromoSad", "profileNeedAccount"];
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.remove();
    });
    document.querySelectorAll(".profile-need-account, .profile-need").forEach(function (el) {
      el.remove();
    });
  }

  async function ready() {
    try {
      if (window.Auth && Auth.init) await Auth.init();
    } catch (e) {}
    var u = currentUser();
    if (!u) return;

    try {
      localStorage.setItem("vx_promo_account", "1");
      localStorage.setItem("vx_promo_seen_v2", "1");
      if (u.username) localStorage.setItem("vx_username", u.username);
      else if (u.name) localStorage.setItem("vx_username", u.name);
    } catch (e) {}

    stripPrompts();

    var av = document.getElementById("nfAvatar");
    if (av) av.textContent = (u.username || u.name || "V")[0].toUpperCase();

    var name = document.getElementById("vxPlusName");
    if (name) name.textContent = u.username || u.name || "Compte";
    var sub = document.querySelector("#vxPlusUser .pp-sub");
    if (sub) sub.textContent = "Connecte";
    var pav = document.getElementById("vxPlusAvatar");
    if (pav) pav.textContent = (u.username || u.name || "V")[0].toUpperCase();

    var ov = document.getElementById("authOverlay");
    if (ov && ov.style.display !== "none") {
      // don't force-close if user is actively logging in, but if session exists hide
      ov.style.display = "none";
    }
  }

  function wrap() {
    var prev = window.openAccount;
    if (prev && prev.__vxSessionSafe) return;
    function safeOpen() {
      var u = currentUser();
      if (u) {
        var ov = document.getElementById("authOverlay");
        if (ov) ov.style.display = "none";
        if (confirm("Connecte : " + (u.username || u.name || u.email) + "\n\nSe deconnecter ?")) {
          if (Auth.logout) Auth.logout().then(function () {
            try {
              localStorage.removeItem("vx_username");
              localStorage.removeItem("vx_promo_account");
            } catch (e) {}
            location.reload();
          });
        }
        return;
      }
      if (typeof prev === "function") return prev();
    }
    safeOpen.__vxSessionSafe = true;
    window.openAccount = safeOpen;
  }

  document.addEventListener("DOMContentLoaded", function () {
    wrap();
    ready();
  });
  setTimeout(wrap, 600);
  setTimeout(ready, 400);
  setTimeout(ready, 1200);
  setTimeout(ready, 3000);
  setTimeout(function () {
    try {
      if (Auth && Auth.client) {
        var c = Auth.client();
        if (c && c.auth && c.auth.onAuthStateChange) {
          c.auth.onAuthStateChange(function () {
            ready();
          });
        }
      }
    } catch (e) {}
  }, 1200);
})();
