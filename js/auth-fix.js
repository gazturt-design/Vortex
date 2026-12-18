/** Auth UI - never show create form when already logged in */
(function () {
  function setMode(m) {
    try {
      window.authMode = m;
      if (typeof authMode !== 'undefined') authMode = m;
      if (typeof setAuthMode === 'function') setAuthMode(m);
    } catch (e) { window.authMode = m; }
  }

  function currentUser() {
    try {
      if (window.Auth) {
        if (Auth._user) return Auth._user;
        if (typeof Auth.user === 'function') return Auth.user();
      }
    } catch (e) {}
    return null;
  }

  function applyForm() {
    var mode = window.authMode || 'login';
    var name = document.getElementById('authName');
    var sub = document.getElementById('authSubtitle');
    var tog = document.getElementById('authToggleMode');
    if (mode === 'register') {
      if (name) name.style.display = 'block';
      if (sub) sub.textContent = 'Creer un compte';
      if (tog) tog.textContent = 'Deja un compte ? Connexion';
    } else {
      if (name) name.style.display = 'none';
      if (sub) sub.textContent = 'Connexion';
      if (tog) tog.textContent = 'Creer un compte';
    }
    var err = document.getElementById('authErr');
    if (err) err.textContent = '';
  }

  function closeAuth() {
    var ov = document.getElementById('authOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openAuthOverlay(mode) {
    setMode(mode || 'login');
    applyForm();
    var ov = document.getElementById('authOverlay');
    if (ov) { ov.style.display = 'flex'; ov.style.zIndex = '9800'; }
    setTimeout(function () { var u = document.getElementById('authUser'); if (u) u.focus(); }, 40);
  }

  function ensureWired() {
    if (window.__vxAuthFixWired) return;
    window.__vxAuthFixWired = true;

    var tog = document.getElementById('authToggleMode');
    if (tog) tog.addEventListener('click', function () {
      var next = (window.authMode || 'login') === 'login' ? 'register' : 'login';
      setMode(next); applyForm();
    });

    var closeBtn = document.getElementById('authCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeAuth);

    var form = document.getElementById('authLoginForm');
    if (form) form.addEventListener('submit', async function (e) {
      e.preventDefault(); e.stopPropagation();
      var err = document.getElementById('authErr');
      var username = (document.getElementById('authUser') && document.getElementById('authUser').value || '').trim();
      var pass = (document.getElementById('authPass') && document.getElementById('authPass').value) || '';
      var name = (document.getElementById('authName') && document.getElementById('authName').value || '').trim();
      if (!username || !pass) { if (err) err.textContent = 'Pseudo et mot de passe requis.'; return; }
      try {
        if (!window.Auth) throw new Error('Auth indisponible');
        if (Auth.init) await Auth.init();
        var res;
        if ((window.authMode || 'login') === 'register') res = await Auth.register(username, pass, name || username);
        else res = await Auth.login(username, pass);
        if (!res || !res.ok) throw new Error((res && res.error) || 'Erreur');
        if (res.needsConfirm) { if (err) err.textContent = res.message || 'Compte cree — desactive Confirm email dans Supabase.'; return; }
        var user = res.user || Auth._user;
        if (user) {
          try {
            localStorage.setItem('vx_promo_account', '1');
            if (window.Cookie && Cookie.set) Cookie.set('vx_uid', user.id, 30);
            var av = document.getElementById('nfAvatar');
            if (av) av.textContent = (user.username || user.name || 'V')[0].toUpperCase();
            if (window.Store && Store.init) await Store.init(user);
          } catch (x) {}
          closeAuth();
        }
        if (err) err.textContent = '';
      } catch (ex) {
        if (err) err.textContent = ex.message || 'Erreur';
      }
    });
  }

  window.openRegisterFlow = function () {
    var u = currentUser();
    if (u) {
      if (confirm('Deja connecte en tant que ' + (u.username || u.name) + '.\n\nSe deconnecter ?')) {
        if (Auth.logout) Auth.logout().then(function () { location.reload(); });
      }
      return;
    }
    ensureWired();
    openAuthOverlay('register');
  };

  var prevOpen = window.openAccount;
  window.openAccount = function () {
    ensureWired();
    var u = currentUser();
    if (u) {
      closeAuth();
      if (confirm('Connecte : ' + (u.username || u.name || u.email) + '\n\nSe deconnecter ?')) {
        if (Auth.logout) Auth.logout().then(function () { location.reload(); });
      }
      return;
    }
    if (typeof prevOpen === 'function') {
      try { prevOpen(); } catch (e) {}
    }
    openAuthOverlay('login');
  };

  async function syncAvatar() {
    try {
      if (window.Auth && Auth.init) await Auth.init();
      var u = currentUser();
      if (!u) return;
      var av = document.getElementById('nfAvatar');
      if (av) av.textContent = (u.username || u.name || 'V')[0].toUpperCase();
      try { localStorage.setItem('vx_promo_account', '1'); } catch (e) {}
    } catch (e) {}
  }

  document.addEventListener('DOMContentLoaded', function () {
    ensureWired(); setMode('login'); applyForm(); syncAvatar();
  });
  setTimeout(ensureWired, 400);
  setTimeout(syncAvatar, 800);
  setTimeout(syncAvatar, 2000);
})();
