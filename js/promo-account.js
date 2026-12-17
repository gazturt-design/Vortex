/** Popup compte — historique + follow-up triste */
(function () {
  function showSad() {
    if (document.getElementById("accountPromoSad")) return;
    const el = document.createElement("div");
    el.id = "accountPromoSad";
    el.setAttribute("role", "dialog");
    el.style.cssText =
      "position:fixed;inset:0;z-index:9701;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);";

    const box = document.createElement("div");
    box.style.cssText =
      "width:min(320px,100%);background:rgba(20,20,20,.94);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:22px 20px;box-shadow:0 24px 60px rgba(0,0,0,.55);text-align:center";
    box.innerHTML =
      '<div style="font-size:2.4rem;line-height:1;margin-bottom:12px">:(</div>' +
      '<p style="color:#e8e8e8;font-size:.92rem;line-height:1.5;margin:0 0 18px">' +
      "Dommage\u2026 Avec un compte tu pourrais reprendre tes s\u00e9ries exactement o\u00f9 tu t'es arr\u00eat\u00e9." +
      "</p>" +
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
      '<button type="button" id="sadOk" style="padding:10px 16px;border-radius:999px;background:#333;border:1px solid #555;color:#fff;font-size:.85rem;cursor:pointer">OK</button>' +
      '<button type="button" id="sadCreate" style="padding:10px 16px;border-radius:999px;background:#e50914;border:none;color:#fff;font-weight:700;font-size:.85rem;cursor:pointer">Cr\u00e9er un compte</button>' +
      "</div>";

    el.appendChild(box);
    document.body.appendChild(el);

    const close = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      el.remove();
    };

    box.addEventListener("click", (e) => e.stopPropagation());
    el.addEventListener("click", close);
    box.querySelector("#sadOk")?.addEventListener("click", close);
    box.querySelector("#sadCreate")?.addEventListener("click", (e) => {
      close(e);
      try {
        if (typeof authMode !== "undefined") authMode = "register";
        if (typeof updateAuthForm === "function") updateAuthForm();
        const ov = document.getElementById("authOverlay");
        if (ov) ov.style.display = "flex";
        else if (typeof openAccount === "function") openAccount();
      } catch (err) {}
    });
  }

  function show() {
    try {
      if (localStorage.getItem("vx_promo_account") === "1") return;
      if (window.Auth && Auth._user) return;
    } catch (e) {}
    if (document.getElementById("accountPromo")) return;

    const el = document.createElement("div");
    el.id = "accountPromo";
    el.setAttribute("role", "dialog");
    el.style.cssText =
      "position:fixed;inset:0;z-index:9700;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);";

    const box = document.createElement("div");
    box.style.cssText =
      "width:min(360px,100%);background:rgba(20,20,20,.94);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:22px 20px;box-shadow:0 24px 60px rgba(0,0,0,.55)";
    box.innerHTML =
      '<div style="color:#e50914;font-weight:900;font-size:1.15rem;letter-spacing:.04em;margin-bottom:10px">VORTEX</div>' +
      '<p style="color:#e8e8e8;font-size:.92rem;line-height:1.5;margin:0 0 18px">' +
      "Avec un compte, vous pouvez avoir l'historique de visionnage pour continuer vos s\u00e9ries et films plus tard :)" +
      "</p>" +
      '<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">' +
      '<button type="button" id="promoLater" style="padding:10px 14px;border-radius:999px;background:transparent;border:1px solid #555;color:#ccc;font-size:.85rem;cursor:pointer">Plus tard</button>' +
      '<button type="button" id="promoCreate" style="padding:10px 16px;border-radius:999px;background:#e50914;border:none;color:#fff;font-weight:700;font-size:.85rem;cursor:pointer">Cr\u00e9er un compte</button>' +
      "</div>";

    el.appendChild(box);
    document.body.appendChild(el);

    const dismiss = (e, openSad) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      try {
        localStorage.setItem("vx_promo_account", "1");
      } catch (err) {}
      el.remove();
      if (openSad) setTimeout(showSad, 180);
    };

    box.addEventListener("click", (e) => e.stopPropagation());
    el.addEventListener("click", (e) => dismiss(e, true));
    box.querySelector("#promoLater")?.addEventListener("click", (e) => dismiss(e, true));
    box.querySelector("#promoCreate")?.addEventListener("click", (e) => {
      dismiss(e, false);
      try {
        if (typeof authMode !== "undefined") authMode = "register";
        if (typeof updateAuthForm === "function") updateAuthForm();
        const ov = document.getElementById("authOverlay");
        if (ov) ov.style.display = "flex";
        else if (typeof openAccount === "function") openAccount();
      } catch (err) {}
    });
  }

  setTimeout(show, 1200);
})();
