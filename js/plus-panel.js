/** Plus panel — parametres, profils, compte (Auth coherent) */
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

  function getUserLabel() {
    var u = currentUser();
    if (u) return u.username || u.name || u.email || "Compte";
    try {
      var ls = localStorage.getItem("vx_username") || localStorage.getItem("vortex_username");
      if (ls) return ls;
    } catch (e) {}
    return "Invité";
  }

  function getSetting(key, def) {
    try {
      var v = localStorage.getItem("vx_set_" + key);
      if (v === null) return def;
      return v === "1" || v === "true";
    } catch (e) {
      return def;
    }
  }
  function setSetting(key, on) {
    try {
      localStorage.setItem("vx_set_" + key, on ? "1" : "0");
    } catch (e) {}
  }

  function refreshUserUI() {
    var label = getUserLabel();
    var logged = !!currentUser() || label !== "Invité";
    var name = document.getElementById("vxPlusName");
    if (name) name.textContent = label;
    var sub = document.querySelector("#vxPlusUser .pp-sub");
    if (sub) sub.textContent = logged ? "Connecte · gerer le compte" : "Appuie pour te connecter";
    var av = document.getElementById("vxPlusAvatar");
    if (av) av.textContent = (label || "V")[0].toUpperCase();
  }

  function ensure() {
    if (document.getElementById("vxPlusPanel")) return document.getElementById("vxPlusPanel");
    var panel = document.createElement("div");
    panel.id = "vxPlusPanel";
    panel.innerHTML =
      '<div class="pp-head"><h2>Ma Vortex</h2><button type="button" class="pp-close" id="vxPlusClose">✕</button></div>' +
      '<div class="pp-user" id="vxPlusUser">' +
      '<div class="pp-avatar" id="vxPlusAvatar">V</div>' +
      '<div><div class="pp-name" id="vxPlusName">Invité</div><div class="pp-sub">Appuie pour te connecter</div></div>' +
      "</div>" +
      '<div class="pp-section">Compte</div>' +
      '<button type="button" class="pp-item" data-act="profiles"><span class="pi">👤</span>Profils<span class="chev">›</span></button>' +
      '<button type="button" class="pp-item" data-act="account"><span class="pi">🔑</span>Connexion / Compte<span class="chev">›</span></button>' +
      '<button type="button" class="pp-item" data-act="list"><span class="pi">♡</span>Ma liste<span class="chev">›</span></button>' +
      '<button type="button" class="pp-item" data-act="history"><span class="pi">⏱</span>Historique<span class="chev">›</span></button>' +
      '<div class="pp-section">Parametres</div>' +
      '<button type="button" class="pp-item" data-act="autoplay"><span class="pi">▶</span>Lecture auto prochaine ep<span class="pp-switch" id="swAuto"><i></i></span></button>' +
      '<button type="button" class="pp-item" data-act="preview"><span class="pi">◎</span>Apercus en vedette<span class="pp-switch on" id="swPrev"><i></i></span></button>' +
      '<button type="button" class="pp-item" data-act="data"><span class="pi">📶</span>Economiseur de data<span class="pp-switch" id="swData"><i></i></span></button>' +
      '<button type="button" class="pp-item" data-act="logout" id="vxPlusLogout" style="display:none"><span class="pi">↩</span>Se deconnecter<span class="chev">›</span></button>';

    var style = document.createElement("style");
    style.id = "vxPlusCss";
    style.textContent =
      "#vxPlusPanel{position:fixed;left:0;right:0;bottom:0;top:0;z-index:9100;background:#0b0b0b;padding:16px 16px calc(90px + env(safe-area-inset-bottom));overflow:auto;display:none}" +
      "#vxPlusPanel.open{display:block}" +
      ".pp-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}" +
      ".pp-head h2{margin:0;font-size:1.35rem}" +
      ".pp-close{background:rgba(255,255,255,.1);border:none;color:#fff;width:36px;height:36px;border-radius:50%;font-size:1rem}" +
      ".pp-user{display:flex;gap:12px;align-items:center;padding:12px;border-radius:12px;background:rgba(255,255,255,.06);margin-bottom:16px;cursor:pointer}" +
      ".pp-avatar{width:48px;height:48px;border-radius:8px;background:#e50914;display:flex;align-items:center;justify-content:center;font-weight:800}" +
      ".pp-name{font-weight:700}" +
      ".pp-sub{font-size:.75rem;color:#999}" +
      ".pp-section{font-size:.7rem;text-transform:uppercase;letter-spacing:.06em;color:#888;margin:14px 0 6px}" +
      ".pp-item{width:100%;display:flex;align-items:center;gap:10px;padding:14px 10px;background:transparent;border:none;border-bottom:1px solid rgba(255,255,255,.06);color:#fff;font-size:.95rem;text-align:left;cursor:pointer}" +
      ".pp-item .chev{margin-left:auto;opacity:.4}" +
      ".pp-switch{margin-left:auto;width:40px;height:22px;border-radius:99px;background:#333;position:relative}" +
      ".pp-switch i{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .2s}" +
      ".pp-switch.on{background:#e50914}" +
      ".pp-switch.on i{left:20px}";
    document.head.appendChild(style);
    document.body.appendChild(panel);

    document.getElementById("vxPlusClose").onclick = function () {
      panel.classList.remove("open");
    };

    document.getElementById("vxPlusUser").onclick = function () {
      panel.classList.remove("open");
      if (typeof window.openAccount === "function") window.openAccount();
      else if (typeof window.openAuth === "function") window.openAuth();
    };

    panel.querySelectorAll(".pp-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = btn.getAttribute("data-act");
        if (act === "profiles") {
          panel.classList.remove("open");
          if (typeof Profiles !== "undefined" && Profiles.show) Profiles.show();
          else if (currentUser() && typeof Profiles !== "undefined") Profiles.show();
          else if (typeof window.openAccount === "function") window.openAccount();
        } else if (act === "account") {
          panel.classList.remove("open");
          if (typeof window.openAccount === "function") window.openAccount();
        } else if (act === "logout") {
          if (currentUser() && Auth.logout) {
            Auth.logout().then(function () {
              location.reload();
            });
          }
        } else if (act === "list" || act === "history") {
          panel.classList.remove("open");
          document.querySelectorAll(".nf-row").forEach(function (row) {
            var t = ((row.querySelector(".nf-row-title") || {}).textContent || "").toLowerCase();
            var show =
              act === "list"
                ? /ma liste|favori/.test(t)
                : /continuer|continue|historique|attente/.test(t);
            row.style.display = show ? "" : "none";
          });
          var hero = document.querySelector(".nf-hero");
          if (hero) hero.style.display = "none";
          var app = document.getElementById("nfApp");
          if (app) app.scrollTo({ top: 0, behavior: "smooth" });
        } else if (act === "autoplay") {
          var on = !getSetting("autoplay", true);
          setSetting("autoplay", on);
          document.getElementById("swAuto").classList.toggle("on", on);
        } else if (act === "preview") {
          var on2 = !getSetting("preview", true);
          setSetting("preview", on2);
          document.getElementById("swPrev").classList.toggle("on", on2);
        } else if (act === "data") {
          var on3 = !getSetting("data", false);
          setSetting("data", on3);
          document.getElementById("swData").classList.toggle("on", on3);
        }
      });
    });

    return panel;
  }

  window.vxOpenPlus = function () {
    var p = ensure();
    refreshUserUI();
    document.getElementById("swAuto").classList.toggle("on", getSetting("autoplay", true));
    document.getElementById("swPrev").classList.toggle("on", getSetting("preview", true));
    document.getElementById("swData").classList.toggle("on", getSetting("data", false));
    var lo = document.getElementById("vxPlusLogout");
    if (lo) lo.style.display = currentUser() ? "flex" : "none";
    p.classList.add("open");
  };

  window.vxClosePlus = function () {
    var p = document.getElementById("vxPlusPanel");
    if (p) p.classList.remove("open");
  };

  // expose for session sync
  window.vxRefreshPlusUser = refreshUserUI;

  setTimeout(function () {
    ensure();
    refreshUserUI();
  }, 800);
})();
