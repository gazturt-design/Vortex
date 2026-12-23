/**
 * Profils style Netflix — animations + rename invité + gate compte à la sélection
 */
(function () {
  const COLORS = ["#e50914","#1a73e8","#00a86b","#f5a623","#9b59b6","#e67e22","#3498db","#e91e63"];
  const MAX = 5;
  const LS_KEY = "vx_profiles_guest";
  const LS_ACTIVE = "vx_active_profile";

  function uid() {
    return "p_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function isLoggedIn() {
    try {
      if (window.Auth) {
        const u = Auth._user || (typeof Auth.user === "function" ? Auth.user() : null);
        if (u) return true;
      }
    } catch (e) {}
    try {
      if (localStorage.getItem("vx_uid") || localStorage.getItem("vx_username")) return true;
      if (window.Cookie && Cookie.get && Cookie.get("vx_uid")) return true;
    } catch (e) {}
    return false;
  }

  function guestLoad() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [];
  }

  function guestSave(list) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function getProfiles() {
    if (window.Store && Store._ready && Store._userId && Store.profiles) {
      const list = Store.profiles();
      if (list && list.length) return list;
    }
    let g = guestLoad();
    if (!g.length) {
      g = [{ id: "guest_main", name: "Moi", avatar: "M", color: COLORS[0] }];
      guestSave(g);
    }
    return g;
  }

  function getActive() {
    if (window.Store && Store._ready && Store._userId && Store._data) {
      try {
        const id = Store._data.activeProfileId;
        if (id) return getProfiles().find((p) => p.id === id) || getProfiles()[0];
      } catch (e) {}
    }
    try {
      const id = localStorage.getItem(LS_ACTIVE);
      if (id) return getProfiles().find((p) => p.id === id) || getProfiles()[0];
    } catch (e) {}
    return getProfiles()[0];
  }

  async function setActive(id) {
    if (window.Store && Store._ready && Store._userId && Store.setActiveProfile) {
      try {
        await Store.setActiveProfile(id);
      } catch (e) {}
    }
    try {
      localStorage.setItem(LS_ACTIVE, id);
    } catch (e) {}
    applyAvatar();
  }

  async function addProfile(name) {
    const n = (name || "").trim().slice(0, 20) || "Profil";
    if (window.Store && Store._ready && Store._userId) {
      try {
        if (Store.addProfile) await Store.addProfile({ name: n, color: COLORS[getProfiles().length % COLORS.length] });
      } catch (e) {}
      return;
    }
    const list = guestLoad();
    list.push({ id: uid(), name: n, avatar: n[0].toUpperCase(), color: COLORS[list.length % COLORS.length] });
    guestSave(list);
  }

  async function renameProfile(id, name) {
    const n = (name || "").trim().slice(0, 20);
    if (!n) return;
    if (window.Store && Store._ready && Store._userId) {
      try {
        if (Store.renameProfile) await Store.renameProfile(id, n);
      } catch (e) {}
      return;
    }
    const list = guestLoad().map((p) => (p.id === id ? Object.assign({}, p, { name: n, avatar: n[0].toUpperCase() }) : p));
    guestSave(list);
  }

  function applyAvatar() {
    const p = getActive();
    if (!p) return;
    const av = document.getElementById("nfAvatar");
    if (av) {
      av.textContent = (p.avatar || p.name || "V")[0].toUpperCase();
      if (p.color) av.style.background = p.color;
    }
  }

  function showNeedAccount() {
    // if session exists, never gate
    if (isLoggedIn()) return;
    if (document.querySelector(".profile-need-account")) return;
    const t = document.createElement("div");
    t.className = "profile-need-account";
    t.innerHTML =
      '<div class="profile-need-box">' +
      '<div class="profile-need-face">hehe</div>' +
      '<p class="profile-need-text">non non non, il faut un compte pour ça hehe</p>' +
      '<div class="profile-need-actions">' +
      '<button type="button" class="profile-need-btn profile-need-ghost" id="needLater">Plus tard</button>' +
      '<button type="button" class="profile-need-btn profile-need-main" id="needCreate">Créer un compte</button>' +
      "</div></div>";
    document.body.appendChild(t);
    const close = () => t.remove();
    t.querySelector("#needLater")?.addEventListener("click", close);
    t.querySelector("#needCreate")?.addEventListener("click", () => {
      close();
      if (typeof window.openRegisterFlow === "function") window.openRegisterFlow();
      else {
        const ov = document.getElementById("authOverlay");
        if (ov) {
          ov.style.display = "flex";
          const sub = document.getElementById("authSubtitle");
          if (sub) sub.textContent = "Créer un compte";
        }
      }
    });
    t.addEventListener("click", (e) => {
      if (e.target === t) close();
    });
  }

  let manageMode = false;

  function renderPicker() {
    const grid = document.getElementById("profileGrid");
    if (!grid) return;
    const list = getProfiles();
    grid.innerHTML = "";
    list.forEach((p, i) => {
      const card = document.createElement("div");
      card.className = "profile-card";
      card.style.animationDelay = i * 0.06 + "s";
      card.innerHTML =
        '<div class="profile-avatar" style="background:' +
        (p.color || COLORS[i % COLORS.length]) +
        '">' +
        (p.avatar || p.name || "?")[0].toUpperCase() +
        '</div><div class="profile-name">' +
        (p.name || "Profil") +
        "</div>";
      card.onclick = (e) => onProfileClick(e, card, p);
      if (manageMode) {
        card.onclick = (e) => {
          e.preventDefault();
          openEdit(p);
        };
      }
      grid.appendChild(card);
    });
    if (list.length < MAX) {
      const add = document.createElement("div");
      add.className = "profile-card profile-add";
      add.style.animationDelay = list.length * 0.06 + "s";
      add.innerHTML =
        '<div class="profile-avatar profile-avatar-add">+</div><div class="profile-name">Ajouter un profil</div>';
      add.onclick = () => openCreate();
      grid.appendChild(add);
    }
  }

  function onProfileClick(e, card, p) {
    e.preventDefault();
    e.stopPropagation();
    card.classList.add("profile-card-tap");
    setTimeout(() => card.classList.remove("profile-card-tap"), 280);

    // wait briefly for Auth.init race
    const go = async () => {
      try {
        if (window.Auth && Auth.init) await Auth.init();
      } catch (err) {}
      if (!isLoggedIn()) {
        setTimeout(showNeedAccount, 180);
        return;
      }
      card.classList.add("profile-card-selected");
      const screen = document.getElementById("profileScreen");
      screen?.querySelectorAll(".profile-card:not(.profile-card-selected)")?.forEach((c) => c.classList.add("profile-card-fade"));
      setTimeout(async () => {
        await setActive(p.id);
        hidePicker(true);
      }, 420);
    };
    go();
  }

  function showPicker(force) {
    const screen = document.getElementById("profileScreen");
    if (!screen) return;
    if (!force && sessionStorage.getItem("vx_profile_picked") === "1" && isLoggedIn()) {
      applyAvatar();
      return;
    }
    manageMode = false;
    const btn = document.getElementById("profileManageBtn");
    if (btn) btn.textContent = "Gérer les profils";
    renderPicker();
    screen.style.display = "flex";
    void screen.offsetWidth;
    screen.classList.remove("hide");
    screen.classList.add("profile-screen-in");
  }

  function hidePicker(animated) {
    const screen = document.getElementById("profileScreen");
    if (!screen) return;
    if (animated) {
      screen.classList.add("hide");
      screen.classList.remove("profile-screen-in");
      setTimeout(() => {
        screen.style.display = "none";
      }, 450);
    } else screen.style.display = "none";
    try {
      if (isLoggedIn()) sessionStorage.setItem("vx_profile_picked", "1");
    } catch (e) {}
    applyAvatar();
  }

  function openCreate() {
    const name = window.prompt("Nom du profil (max 20 caractères)");
    if (!name || !name.trim()) return;
    addProfile(name.trim()).then(() => renderPicker());
  }

  function openEdit(p) {
    const name = window.prompt("Nouveau nom", p.name || "");
    if (!name || !name.trim()) return;
    renameProfile(p.id, name.trim()).then(() => renderPicker());
  }

  function injectStyles() {
    if (document.getElementById("vxProfileCss")) return;
    const s = document.createElement("style");
    s.id = "vxProfileCss";
    s.textContent =
      "#profileScreen{position:fixed;inset:0;z-index:9600;background:#141414;display:none;flex-direction:column;align-items:center;justify-content:center;padding:24px}" +
      ".profile-screen-in{animation:vxProfIn .35s ease}" +
      "@keyframes vxProfIn{from{opacity:0;transform:scale(.98)}to{opacity:1;transform:none}}" +
      "#profileScreen.hide{opacity:0;transition:opacity .4s}" +
      ".profile-grid{display:flex;flex-wrap:wrap;gap:20px;justify-content:center;max-width:900px}" +
      ".profile-card{width:110px;text-align:center;cursor:pointer;animation:vxCardIn .4s ease both}" +
      "@keyframes vxCardIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}" +
      ".profile-card-tap{transform:scale(.94)!important;transition:transform .15s}" +
      ".profile-card-selected{transform:scale(1.08);transition:transform .3s}" +
      ".profile-card-fade{opacity:.25;transition:opacity .35s}" +
      ".profile-avatar{width:96px;height:96px;border-radius:8px;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;font-size:2.2rem;font-weight:800;color:#fff;border:3px solid transparent}" +
      ".profile-card:hover .profile-avatar{border-color:#fff}" +
      ".profile-avatar-add{background:#222;border:2px dashed #555;font-size:2rem;color:#888}" +
      ".profile-name{color:#ccc;font-size:.9rem}" +
      ".profile-need-account{position:fixed;inset:0;z-index:9900;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);padding:20px}" +
      ".profile-need-box{width:min(340px,100%);background:#161616;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:24px;text-align:center}" +
      ".profile-need-text{color:#eee;margin:0 0 18px}" +
      ".profile-need-actions{display:flex;gap:10px;justify-content:center}" +
      ".profile-need-btn{padding:10px 16px;border-radius:999px;cursor:pointer}" +
      ".profile-need-ghost{background:transparent;border:1px solid #555;color:#ccc}" +
      ".profile-need-main{background:#e50914;border:none;color:#fff;font-weight:700}";
    document.head.appendChild(s);
  }

  function ensureScreen() {
    if (document.getElementById("profileScreen")) return;
    injectStyles();
    const screen = document.createElement("div");
    screen.id = "profileScreen";
    screen.innerHTML =
      '<div style="text-align:center;margin-bottom:28px"><div style="color:#e50914;font-weight:900;font-size:1.6rem">VORTEX</div>' +
      '<div style="color:#fff;font-size:1.4rem;margin-top:12px">Qui regarde ?</div></div>' +
      '<div class="profile-grid" id="profileGrid"></div>' +
      '<button type="button" id="profileManageBtn" style="margin-top:28px;background:transparent;border:1px solid #555;color:#aaa;padding:10px 18px;border-radius:4px;cursor:pointer">Gérer les profils</button>';
    document.body.appendChild(screen);
    document.getElementById("profileManageBtn").onclick = () => {
      manageMode = !manageMode;
      document.getElementById("profileManageBtn").textContent = manageMode ? "Terminé" : "Gérer les profils";
      renderPicker();
    };
  }

  window.Profiles = {
    show: showPicker,
    hide: hidePicker,
    getActive,
    getProfiles,
    setActive,
    applyAvatar,
    refresh: renderPicker,
    needAccount: showNeedAccount,
  };

  document.addEventListener("DOMContentLoaded", () => {
    ensureScreen();
    injectStyles();
    applyAvatar();
  });
  setTimeout(() => {
    ensureScreen();
    applyAvatar();
  }, 500);
})();
