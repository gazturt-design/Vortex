/** Rebind formulaire: pseudo au lieu d'email */
(function () {
  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }
  ready(function () {
    const form = document.getElementById("authLoginForm");
    if (!form) return;
    // clone to drop old listeners from nf-app
    const neo = form.cloneNode(true);
    form.parentNode.replaceChild(neo, form);

    document.getElementById("authToggleMode")?.addEventListener("click", () => {
      if (typeof authMode !== "undefined") {
        authMode = authMode === "login" ? "register" : "login";
        if (typeof updateAuthForm === "function") updateAuthForm();
      }
    });
    document.getElementById("authCloseBtn")?.addEventListener("click", () => {
      if (typeof closeAuth === "function") closeAuth();
    });

    neo.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = (document.getElementById("authUser")?.value || "").trim();
      const pass = document.getElementById("authPass")?.value || "";
      const name = (document.getElementById("authName")?.value || "").trim();
      const err = document.getElementById("authErr");
      if (err) err.textContent = "\u2026";
      try {
        if (!Auth?.configured?.()) throw new Error("Auth non configur\u00e9e");
        let res;
        if (typeof authMode !== "undefined" && authMode === "register") {
          res = await Auth.register(username, pass, name || username);
        } else {
          res = await Auth.login(username, pass);
        }
        if (!res?.ok) throw new Error(res?.error || "Erreur");
        if (res.needsConfirm) {
          if (err) err.textContent = res.message || "D\u00e9sactive la confirmation e-mail Supabase";
          return;
        }
        const user = res.user || Auth._user;
        if (user) {
          Cookie.set?.("vx_uid", user.id, 30);
          Cookie.set?.("vx_user", user.username || username, 30);
          const av = document.getElementById("nfAvatar");
          if (av) av.textContent = (user.username || user.name || username || "V")[0].toUpperCase();
          if (typeof Store !== "undefined") {
            await Store.init?.(user);
            if (typeof favoriteIds !== "undefined") {
              const remoteIds = (Store._data.watchlist || []).map((x) => String(x.id || x));
              favoriteIds = new Set([...(favoriteIds || []), ...remoteIds]);
              localStorage.setItem("vortex_favs", JSON.stringify([...favoriteIds]));
              Store._data.watchlist = [...favoriteIds].map((id) => ({
                id,
                title: "",
                type: "movie",
                poster: "",
                t: Date.now(),
              }));
              await Store._upsert?.();
              if (typeof renderFavoritesRow === "function") renderFavoritesRow();
            }
          }
          if (typeof closeAuth === "function") closeAuth();
        }
        if (err) err.textContent = "";
      } catch (ex) {
        if (err) err.textContent = ex.message || "Erreur";
      }
    });
  });
})();
