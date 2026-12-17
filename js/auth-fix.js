/** Fix inscription / Créer un compte */
(function () {
  function setMode(m) {
    try {
      if (typeof authMode !== "undefined") authMode = m;
    } catch (e) {}
    window.authMode = m;
  }

  function ensureWired() {
    if (window.__vxAuthWired2) return;
    const form = document.getElementById("authLoginForm");
    const tog = document.getElementById("authToggleMode");
    const closeBtn = document.getElementById("authCloseBtn");
    if (!form) return;

    window.__vxAuthWired2 = true;

    tog?.addEventListener("click", (e) => {
      e.preventDefault();
      const next = (window.authMode || "login") === "login" ? "register" : "login";
      setMode(next);
      applyForm();
    });

    closeBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      const ov = document.getElementById("authOverlay");
      if (ov) ov.style.display = "none";
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const username = document.getElementById("authUser")?.value?.trim() || "";
      const pass = document.getElementById("authPass")?.value || "";
      const name = document.getElementById("authName")?.value?.trim() || "";
      const err = document.getElementById("authErr");
      if (err) err.textContent = "\u2026";
      try {
        if (!window.Auth?.configured?.()) throw new Error("Auth non configur\u00e9e (Supabase)");
        const mode = window.authMode || "login";
        let res;
        if (mode === "register") {
          res = await Auth.register(username, pass, name || username);
        } else {
          res = await Auth.login(username, pass);
        }
        if (!res?.ok) throw new Error(res?.error || "Erreur");
        if (res.needsConfirm) {
          if (err)
            err.textContent =
              res.message ||
              "Compte cr\u00e9\u00e9 \u2014 d\u00e9sactive la confirmation e-mail dans Supabase.";
          return;
        }
        const user = res.user || Auth._user;
        if (user) {
          try {
            Cookie?.set?.("vx_uid", user.id, 30);
            const av = document.getElementById("nfAvatar");
            if (av) av.textContent = (user.username || user.name || "V")[0].toUpperCase();
            await Store?.init?.(user);
          } catch (x) {}
          const ov = document.getElementById("authOverlay");
          if (ov) ov.style.display = "none";
        }
        if (err) err.textContent = "";
      } catch (ex) {
        if (err) err.textContent = ex.message || "Erreur";
      }
    });
  }

  function applyForm() {
    const mode = window.authMode || "login";
    const name = document.getElementById("authName");
    const sub = document.getElementById("authSubtitle");
    const tog = document.getElementById("authToggleMode");
    if (mode === "register") {
      if (name) name.style.display = "block";
      if (sub) sub.textContent = "Cr\u00e9er un compte";
      if (tog) tog.textContent = "D\u00e9j\u00e0 un compte ? Connexion";
    } else {
      if (name) name.style.display = "none";
      if (sub) sub.textContent = "Connexion";
      if (tog) tog.textContent = "Cr\u00e9er un compte";
    }
    const err = document.getElementById("authErr");
    if (err) err.textContent = "";
  }

  window.openRegisterFlow = function () {
    ensureWired();
    setMode("register");
    applyForm();
    const ov = document.getElementById("authOverlay");
    if (ov) {
      ov.style.display = "flex";
      ov.style.zIndex = "9800";
    }
    setTimeout(() => document.getElementById("authUser")?.focus(), 40);
  };

  document.addEventListener("DOMContentLoaded", ensureWired);
  setTimeout(ensureWired, 500);
  setTimeout(ensureWired, 2000);
})();
