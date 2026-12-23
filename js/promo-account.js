/** Promo compte — skip si deja connecte */
(function () {
  var KEY = "vx_promo_seen_v2";

  function seen() {
    try {
      return localStorage.getItem(KEY) === "1" || localStorage.getItem("vx_promo_account") === "1";
    } catch (e) {
      return false;
    }
  }

  function mark() {
    try {
      localStorage.setItem(KEY, "1");
      localStorage.setItem("vx_promo_account", "1");
    } catch (e) {}
  }

  function currentUser() {
    try {
      if (window.Auth) {
        if (Auth._user) return Auth._user;
        if (typeof Auth.user === "function") return Auth.user();
      }
    } catch (e) {}
    try {
      if (localStorage.getItem("vx_uid") || Cookie.get && Cookie.get("vx_uid")) {
        // session cookie present — treat as logged until Auth loads
        return { username: localStorage.getItem("vx_username") || "User" };
      }
    } catch (e) {}
    return null;
  }

  function goRegister() {
    try {
      if (currentUser()) {
        mark();
        return;
      }
      if (typeof window.openRegisterFlow === "function") {
        window.openRegisterFlow();
        return;
      }
      window.authMode = "register";
      var ov = document.getElementById("authOverlay");
      if (ov) {
        ov.style.display = "flex";
        ov.style.zIndex = "9800";
      }
      var name = document.getElementById("authName");
      if (name) name.style.display = "block";
      var sub = document.getElementById("authSubtitle");
      if (sub) sub.textContent = "Creer un compte";
    } catch (e) {}
  }

  function show() {
    if (seen()) return;
    if (currentUser()) {
      mark();
      return;
    }
    if (document.getElementById("vxPromoBox")) return;

    var box = document.createElement("div");
    box.id = "vxPromoBox";
    box.style.cssText =
      "position:fixed;inset:0;z-index:9700;display:flex;align-items:center;justify-content:center;" +
      "background:rgba(0,0,0,.55);padding:20px";

    var inner = document.createElement("div");
    inner.style.cssText =
      "width:min(340px,100%);background:#161616;border:1px solid rgba(255,255,255,.12);" +
      "border-radius:16px;padding:22px 18px;text-align:left";

    inner.innerHTML =
      '<div style="color:#e50914;font-weight:900;margin-bottom:8px">VORTEX</div>' +
      '<p style="color:#ddd;font-size:.92rem;line-height:1.45;margin:0 0 16px">' +
      "Avec un compte, vous gardez votre historique et reprenez vos series plus tard.</p>" +
      '<div style="display:flex;gap:10px;justify-content:flex-end">' +
      '<button type="button" id="promoLater" style="padding:10px 14px;border-radius:999px;' +
      'background:transparent;border:1px solid #555;color:#ccc;font-size:.85rem">Plus tard</button>' +
      '<button type="button" id="promoCreate" style="padding:10px 14px;border-radius:999px;' +
      'background:#e50914;border:none;color:#fff;font-weight:700;font-size:.85rem">Creer un compte</button>' +
      "</div>";

    box.appendChild(inner);
    document.body.appendChild(box);

    function dismiss() {
      mark();
      box.remove();
    }

    box.addEventListener("click", function (e) {
      if (e.target === box) dismiss();
    });
    inner.querySelector("#promoLater").addEventListener("click", function () {
      dismiss();
      // sad popup optional
      try {
        var sad = document.createElement("div");
        sad.id = "vxPromoSad";
        sad.style.cssText =
          "position:fixed;inset:0;z-index:9701;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.4)";
        sad.innerHTML =
          '<div style="background:#161616;border-radius:16px;padding:20px 24px;color:#ccc;text-align:center">:(</div>';
        document.body.appendChild(sad);
        setTimeout(function () {
          sad.remove();
        }, 1200);
        sad.onclick = function () {
          sad.remove();
        };
      } catch (e) {}
    });
    inner.querySelector("#promoCreate").addEventListener("click", function () {
      dismiss();
      goRegister();
    });
  }

  function boot() {
    // wait for Auth.init
    var n = 0;
    function tick() {
      if (currentUser()) {
        mark();
        var b = document.getElementById("vxPromoBox");
        if (b) b.remove();
        return;
      }
      if (n === 0 || n === 4) {
        // only attempt show after auth had a chance
        if (n >= 4) show();
      }
      if (n++ < 12) setTimeout(tick, 400);
      else if (!currentUser() && !seen()) show();
    }
    tick();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
