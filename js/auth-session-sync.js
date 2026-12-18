/** Auth session sync - remove logged-in / create-account contradiction */
(function () {
  async function ready() {
    try { if (window.Auth && Auth.init) await Auth.init(); } catch (e) {}
    var u = null;
    try { u = Auth && (Auth._user || (typeof Auth.user === 'function' ? Auth.user() : null)); } catch (e) {}
    if (u) {
      try { localStorage.setItem('vx_promo_account', '1'); } catch (e) {}
      var p = document.getElementById('accountPromo'); if (p) p.remove();
      var s = document.getElementById('accountPromoSad'); if (s) s.remove();
      var av = document.getElementById('nfAvatar');
      if (av) av.textContent = (u.username || u.name || 'V')[0].toUpperCase();
      var need = document.getElementById('profileNeedAccount'); if (need) need.remove();
      var need2 = document.querySelector('.profile-need'); if (need2) need2.remove();
    }
  }

  function wrap() {
    var prev = window.openAccount;
    if (prev && prev.__vxSessionSafe) return;
    function safeOpen() {
      var u = null;
      try { u = Auth && (Auth._user || (typeof Auth.user === 'function' ? Auth.user() : null)); } catch (e) {}
      if (u) {
        var ov = document.getElementById('authOverlay');
        if (ov) ov.style.display = 'none';
        if (confirm('Connecte : ' + (u.username || u.name || u.email) + '\n\nSe deconnecter ?')) {
          if (Auth.logout) Auth.logout().then(function () { location.reload(); });
        }
        return;
      }
      if (typeof prev === 'function') return prev();
    }
    safeOpen.__vxSessionSafe = true;
    window.openAccount = safeOpen;
  }

  document.addEventListener('DOMContentLoaded', function () { wrap(); ready(); });
  setTimeout(wrap, 600);
  setTimeout(ready, 900);
  setTimeout(ready, 2500);
  setTimeout(function () {
    try { if (Auth && Auth.client) { var c = Auth.client(); if (c && c.auth && c.auth.onAuthStateChange) c.auth.onAuthStateChange(function () { ready(); }); } } catch (e) {}
  }, 1200);
})();
