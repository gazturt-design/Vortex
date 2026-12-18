/** Popup compte - skip si deja connecte */
(function () {
  function goRegister() {
    if (typeof window.openRegisterFlow === 'function') {
      try { window.openRegisterFlow(); return; } catch (e) {}
    }
    try {
      window.authMode = 'register';
      var ov = document.getElementById('authOverlay');
      if (ov) {
        ov.style.display = 'flex';
        ov.style.zIndex = '9800';
        var name = document.getElementById('authName');
        if (name) name.style.display = 'block';
        var sub = document.getElementById('authSubtitle');
        if (sub) sub.textContent = 'Creer un compte';
      }
    } catch (err) {}
  }

  function showSad() {
    if (document.getElementById('accountPromoSad')) return;
    var el = document.createElement('div');
    el.id = 'accountPromoSad';
    el.style.cssText = 'position:fixed;inset:0;z-index:9701;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.55);backdrop-filter:blur(10px)';
    var box = document.createElement('div');
    box.style.cssText = 'width:min(320px,100%);background:rgba(20,20,20,.94);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:22px 20px;text-align:center';
    box.innerHTML = '<div style="font-size:2.4rem;margin-bottom:12px">:(</div><p style="color:#e8e8e8;font-size:.92rem;line-height:1.5;margin:0 0 18px">Dommage... Avec un compte tu pourrais reprendre tes series exactement ou tu t\'es arrete.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button type="button" id="sadOk" style="padding:10px 16px;border-radius:999px;background:#333;border:1px solid #555;color:#fff;font-size:.85rem;cursor:pointer">OK</button><button type="button" id="sadCreate" style="padding:10px 16px;border-radius:999px;background:#e50914;border:none;color:#fff;font-weight:700;font-size:.85rem;cursor:pointer">Creer un compte</button></div>';
    el.appendChild(box);
    document.body.appendChild(el);
    var close = function (e) { if (e) { e.preventDefault(); e.stopPropagation(); } el.remove(); };
    box.addEventListener('click', function (e) { e.stopPropagation(); });
    el.addEventListener('click', close);
    box.querySelector('#sadOk').addEventListener('click', close);
    box.querySelector('#sadCreate').addEventListener('click', function (e) { close(e); goRegister(); });
  }

  async function show() {
    try {
      if (localStorage.getItem('vx_promo_account') === '1') return;
      if (window.Auth && Auth.init) {
        try { await Auth.init(); } catch (e) {}
      }
      if (window.Auth && Auth._user) {
        try { localStorage.setItem('vx_promo_account', '1'); } catch (e) {}
        return;
      }
      if (window.Cookie && Cookie.get && Cookie.get('vx_uid')) {
        try { localStorage.setItem('vx_promo_account', '1'); } catch (e) {}
        return;
      }
    } catch (e) {}
    if (document.getElementById('accountPromo')) return;

    var el = document.createElement('div');
    el.id = 'accountPromo';
    el.style.cssText = 'position:fixed;inset:0;z-index:9700;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.55);backdrop-filter:blur(10px)';
    var box = document.createElement('div');
    box.style.cssText = 'width:min(360px,100%);background:rgba(20,20,20,.94);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:22px 20px';
    box.innerHTML = '<div style="color:#e50914;font-weight:900;font-size:1.15rem;margin-bottom:10px">VORTEX</div><p style="color:#e8e8e8;font-size:.92rem;line-height:1.5;margin:0 0 18px">Avec un compte, vous pouvez avoir l\'historique de visionnage pour continuer vos series et films plus tard :)</p><div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap"><button type="button" id="promoLater" style="padding:10px 14px;border-radius:999px;background:transparent;border:1px solid #555;color:#ccc;font-size:.85rem;cursor:pointer">Plus tard</button><button type="button" id="promoCreate" style="padding:10px 16px;border-radius:999px;background:#e50914;border:none;color:#fff;font-weight:700;font-size:.85rem;cursor:pointer">Creer un compte</button></div>';
    el.appendChild(box);
    document.body.appendChild(el);
    var dismiss = function (e, openSad) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      try { localStorage.setItem('vx_promo_account', '1'); } catch (err) {}
      el.remove();
      if (openSad) setTimeout(showSad, 180);
    };
    box.addEventListener('click', function (e) { e.stopPropagation(); });
    el.addEventListener('click', function (e) { dismiss(e, true); });
    box.querySelector('#promoLater').addEventListener('click', function (e) { dismiss(e, true); });
    box.querySelector('#promoCreate').addEventListener('click', function (e) { dismiss(e, false); goRegister(); });
  }

  setTimeout(function () { show(); }, 1400);
})();
