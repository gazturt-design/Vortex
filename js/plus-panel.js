/** Plus panel — parametres, profils, compte (style Netflix) */
(function () {
  function getUser() {
    try {
      var u = localStorage.getItem("vx_username") || localStorage.getItem("vortex_username");
      if (u) return u;
      if (window.vxAuth && window.vxAuth.user) return window.vxAuth.user.username || window.vxAuth.user.email || "Invité";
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

  function ensure() {
    if (document.getElementById("vxPlusPanel")) return document.getElementById("vxPlusPanel");
    var panel = document.createElement("div");
    panel.id = "vxPlusPanel";
    panel.innerHTML =
      '<div class="pp-head"><h2>Ma Vortex</h2><button type="button" class="pp-close" id="vxPlusClose">✕</button></div>' +
      '<div class="pp-user" id="vxPlusUser">' +
      '<div class="pp-avatar" id="vxPlusAvatar">V</div>' +
      '<div><div class="pp-name" id="vxPlusName">Invité</div><div class="pp-sub">Appuie pour gerer le compte</div></div>' +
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
      '<button type="button" class="pp-item" data-act="mature"><span class="pi">18</span>Contenu mature (off)<span class="pp-switch" id="swMat"><i></i></span></button>' +
      '<div class="pp-section">Application</div>' +
      '<button type="button" class="pp-item" data-act="platform"><span class="pi">📱</span>Changer de plateforme<span class="chev">›</span></button>' +
      '<button type="button" class="pp-item" data-act="clear"><span class="pi">🗑</span>Vider l\'historique local<span class="chev">›</span></button>' +
      '<button type="button" class="pp-item" data-act="about"><span class="pi">ℹ</span>A propos de Vortex<span class="chev">›</span></button>';
    document.body.appendChild(panel);

    panel.querySelector("#vxPlusClose").onclick = function () {
      panel.classList.remove("open");
    };

    panel.addEventListener("click", function (e) {
      var btn = e.target.closest(".pp-item");
      if (!btn) return;
      var act = btn.getAttribute("data-act");
      if (act === "autoplay") toggleSw("swAuto", "autoplay");
      if (act === "preview") toggleSw("swPrev", "preview");
      if (act === "data") toggleSw("swData", "data");
      if (act === "mature") toggleSw("swMat", "mature");
      if (act === "profiles") {
        panel.classList.remove("open");
        try {
          if (typeof window.showProfilePicker === "function") window.showProfilePicker();
          else if (typeof window.vxShowProfiles === "function") window.vxShowProfiles();
          else alert("Ouvre un compte pour gerer les profils.");
        } catch (err) {}
      }
      if (act === "account") {
        panel.classList.remove("open");
        try {
          if (typeof window.openAuth === "function") window.openAuth();
          else {
            var ao = document.getElementById("authOverlay");
            if (ao) {
              ao.style.display = "flex";
              ao.classList.add("active");
            }
          }
        } catch (err) {}
      }
      if (act === "list" || act === "history") {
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
      }
      if (act === "platform") {
        try {
          localStorage.removeItem("vortex_platform");
          localStorage.removeItem("vx_platform");
        } catch (err) {}
        location.reload();
      }
      if (act === "clear") {
        try {
          localStorage.removeItem("vx_continue_v1");
          localStorage.removeItem("vx_history");
          if (typeof window.vxRenderContinue === "function") window.vxRenderContinue();
          alert("Historique local vide.");
        } catch (err) {}
      }
      if (act === "about") {
        alert("Vortex · streaming demo\nInterface inspiree Netflix\nPeachify + lecteurs embeds");
      }
    });

    return panel;
  }

  function toggleSw(id, key) {
    var el = document.getElementById(id);
    if (!el) return;
    var on = !el.classList.contains("on");
    el.classList.toggle("on", on);
    setSetting(key, on);
  }

  function refreshUser() {
    var name = getUser();
    var n = document.getElementById("vxPlusName");
    var a = document.getElementById("vxPlusAvatar");
    if (n) n.textContent = name;
    if (a) a.textContent = (name || "V").charAt(0).toUpperCase();
    // switches from storage
    [["swAuto", "autoplay", false], ["swPrev", "preview", true], ["swData", "data", false], ["swMat", "mature", false]].forEach(function (x) {
      var el = document.getElementById(x[0]);
      if (!el) return;
      var on = getSetting(x[1], x[2]);
      el.classList.toggle("on", on);
    });
  }

  window.vxOpenPlus = function () {
    var p = ensure();
    refreshUser();
    p.classList.add("open");
  };

  window.vxClosePlus = function () {
    var p = document.getElementById("vxPlusPanel");
    if (p) p.classList.remove("open");
  };

  // expose settings for other modules
  window.vxSettings = {
    get: getSetting,
    set: setSetting,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensure);
  else ensure();
})();
