/** Popup compte — historique + follow-up triste */
(function () {
  function openRegisterFlow() {
    if (typeof window.openRegisterFlow === "function" && window.openRegisterFlow !== openRegisterFlow) {
      // use auth-fix version if present
    }
    try {
      window.authMode = "register";
      if (typeof wireAuthUI === "function") {
        try { wireAuthUI(); } catch (e) {}
      }
      if (typeof updateAuthForm === "function") updateAuthForm();
      const ov = document.getElementById("authOverlay");
      if (ov) {
        ov.style.display = "flex";
        ov.style.zIndex = "9800";
        const name = document.getElementById("authName");
        if (name) name.style.display = "block";
        const sub = document.getElementById("authSubtitle");
        if (sub) sub.textContent = "Cr\u00e9er un compte";
        const tog = document.getElementById("authToggleMode");
        if (tog) tog.textContent = "D\u00e9j\u00e0 un compte ? Connexion";
        const err = document.getElementById("authErr");
        if (err) err.textContent = "";
        setTimeout(() => document.getElementById("authUser")?.focus(), 50);
        return;
      }
    } catch (err) {
      console.warn("openRegisterFlow", err);
    }
  }

  // Prefer auth-fix.js implementation when available
  function goRegister() {
    if (window.__vxAuthWired2 && typeof window.openRegisterFlow === "function") {
      try {
        // call the auth-fix one by re-fetching from window after auth-fix loaded
        const fn = window.openRegisterFlow;
        // If our local shadows, still open overlay
        window.authMode = "register";
        fn();
        return;
      } catch (e) {}
    }
    openRegisterFlow();
  }

  function showSad() {
    if (document.getElementById("accountPromoSad")) return;
    const el = document.createElement("div");
    el.id = "accountPromoSad";
    el.style.cssText =
      "position:fixed;inset:0;z-index:9701;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.55);backdrop-filter:blur(10px)";
    const box = document.createElement("div");
    box.style.cssText =
      "width:min(320px,100%);background:rgba(20,20,20,.94);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:22px 20px;text-align:center";
    box.innerHTML =
      '<div style="font-size:2.4rem;margin-bottom:12px">:(</div>' +
      '<p style="color:#e8e8e8;font-size:.92rem;line-height:1.5;margin:0 0 18px">Dommage\u2026 Avec un compte tu pourrais reprendre tes s\u00e9ries exactement o\u00f9 tu t\'es arr\u00eat\u00e9.</p>' +
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
      '<button type="button" id="sadOk" style="padding:10px 16px;border-radius:999px;background:#333;border:1px solid #555;color:#fff;font-size:.85rem;cursor:pointer">OK</button>' +
      '<button type="button" id="sadCreate" style="padding:10px 16px;border-radius:999px;background:#e50914;border:none;color:#fff;font-weight:700;font-size:.85rem;cursor:pointer">Cr\u00e9er un compte</button>' +
      "</div>";
    el.appendChild(box);
    document.body.appendChild(el);
    const close = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } el.remove(); };
    box.addEventListener("click", (e) => e.stopPropagation());
    el.addEventListener("click", close);
    box.querySelector("#sadOk")?.addEventListener("click", close);
    box.querySelector("#sadCreate")?.addEventListener("click", (e) => { close(e); goRegister(); });
  }

  function show() {
    try {
      if (localStorage.getItem("vx_promo_account") === "1") return;
      if (window.Auth && Auth._user) return;
    } catch (e) {}
    if (document.getElementById("accountPromo")) return;
    const el = document.createElement("div");
    el.id = "accountPromo";
    el.style.cssText =
      "position:fixed;inset:0;z-index:9700;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.55);backdrop-filter:blur(10px)";
    const box = document.createElement("div");
    box.style.cssText =
      "width:min(360px,100%);background:rgba(20,20,20,.94);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:22px 20px";
    box.innerHTML =
      '<div style="color:#e50914;font-weight:900;font-size:1.15rem;margin-bottom:10px">VORTEX</div>' +
      '<p style="color:#e8e8e8;font-size:.92rem;line-height:1.5;margin:0 0 18px">Avec un compte, vous pouvez avoir l\'historique de visionnage pour continuer vos s\u00e9ries et films plus tard :)</p>' +
      '<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">' +
      '<button type="button" id="promoLater" style="padding:10px 14px;border-radius:999px;background:transparent;border:1px solid #555;color:#ccc;font-size:.85rem;cursor:pointer">Plus tard</button>' +
      '<button type="button" id="promoCreate" style="padding:10px 16px;border-radius:999px;background:#e50914;border:none;color:#fff;font-weight:700;font-size:.85rem;cursor:pointer">Cr\u00e9er un compte</button>' +
      "</div>";
    el.appendChild(box);
    document.body.appendChild(el);
    const dismiss = (e, openSad) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      try { localStorage.setItem("vx_promo_account", "1"); } catch (err) {}
      el.remove();
      if (openSad) setTimeout(showSad, 180);
    };
    box.addEventListener("click", (e) => e.stopPropagation());
    el.addEventListener("click", (e) => dismiss(e, true));
    box.querySelector("#promoLater")?.addEventListener("click", (e) => dismiss(e, true));
    box.querySelector("#promoCreate")?.addEventListener("click", (e) => {
      dismiss(e, false);
      goRegister();
    });
  }

  setTimeout(show, 1200);
})();
