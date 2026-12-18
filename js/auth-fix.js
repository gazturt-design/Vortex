/** Auth UI — login par défaut */
(function () {
  function setMode(m) {
    try { if (typeof authMode !== "undefined") authMode = m; } catch (e) {}
    window.authMode = m;
  }

  function applyForm() {
    const mode = window.authMode || "login";
    const name = document.getElementById("authName");
    const sub = document.getElementById("authSubtitle");
    const tog = document.getElementById("authToggleMode");
    if (mode === "register") {
      if (name) name.style.display = "block";
      if (sub) sub.textContent = "Créer un compte";
      if (tog) tog.textContent = "Déjà un compte ? Connexion";
    } else {
      if (name) name.style.display = "none";
      if (sub) sub.textContent = "Connexion";
      if (tog) tog.textContent = "Créer un compte";
    }
    const err = document.getElementById("authErr");
    if (err) err.textContent = "";
  }

  function ensureWired() {
    const form = document.getElementById("authLoginForm");
    if (!form || form.dataset.vxAuth === "1") return;
    form.dataset.vxAuth = "1";

    document.getElementById("authToggleMode")?.addEventListener("click", (e) => {
      e.preventDefault();
      setMode((window.authMode || "login") === "login" ? "register" : "login");
      applyForm();
    });
    document.getElementById("authCloseBtn")?.addEventListener("click", (e) => {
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
        if (!window.Auth?.configured?.()) throw new Error("Auth non configurée (Supabase)");
        const mode = window.authMode || "login";
        let res;
        if (mode === "register") {
          res = await Auth.register(username, pass, name || username);
          if (res?.ok && res.recovered) setMode("login");
          if (res?.exists) { setMode("login"); applyForm(); }
        } else {
          res = await Auth.login(username, pass);
        }
        if (!res?.ok) throw new Error(res?.error || "Erreur");
        if (res.needsConfirm) {
          if (err) err.textContent = res.message || "Compte créé — désactive Confirm email dans Supabase.";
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

  window.openRegisterFlow = function () {
    ensureWired();
    setMode("register");
    applyForm();
    const ov = document.getElementById("authOverlay");
    if (ov) { ov.style.display = "flex"; ov.style.zIndex = "9800"; }
    setTimeout(() => document.getElementById("authUser")?.focus(), 40);
  };

  const prevOpen = window.openAccount;
  window.openAccount = function () {
    ensureWired();
    setMode("login");
    applyForm();
    try { if (typeof prevOpen === "function") prevOpen(); } catch (e) {}
    const ov = document.getElementById("authOverlay");
    if (ov) { ov.style.display = "flex"; ov.style.zIndex = "9800"; }
  };

  document.addEventListener("DOMContentLoaded", () => { ensureWired(); setMode("login"); applyForm(); });
  setTimeout(ensureWired, 500);
  setTimeout(ensureWired, 2000);
})();
