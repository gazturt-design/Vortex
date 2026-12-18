/**
 * Profils style Netflix — animations fluides + gate compte
 */
(function () {
  const COLORS = [
    "#e50914",
    "#1a73e8",
    "#00a86b",
    "#f5a623",
    "#9b59b6",
    "#e67e22",
    "#3498db",
    "#e91e63",
  ];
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

  function getActiveId() {
    if (window.Store && Store._ready && Store._userId && Store._data) {
      return Store._data.activeProfile || (getProfiles()[0] && getProfiles()[0].id);
    }
    return localStorage.getItem(LS_ACTIVE) || (getProfiles()[0] && getProfiles()[0].id);
  }

  function getActive() {
    const id = getActiveId();
    return getProfiles().find((p) => p.id === id) || getProfiles()[0] || null;
  }

  async function setActive(id) {
    if (window.Store && Store._ready && Store._userId && Store.setActiveProfile) {
      await Store.setActiveProfile(id);
    }
    try {
      localStorage.setItem(LS_ACTIVE, id);
    } catch (e) {}
    applyAvatar();
  }

  async function addProfile(name, color) {
    name = String(name || "").trim().slice(0, 20);
    if (!name) return null;
    const list = getProfiles();
    if (list.length >= MAX) return null;
    const profile = {
      id: uid(),
      name,
      avatar: name.charAt(0).toUpperCase(),
      color: color || COLORS[list.length % COLORS.length],
    };
    if (window.Store && Store._ready && Store._userId) {
      if (Store._data.profiles.length >= MAX) return null;
      Store._data.profiles.push(profile);
      await Store._upsert();
    } else {
      list.push(profile);
      guestSave(list);
    }
    return profile;
  }

  async function renameProfile(id, name) {
    name = String(name || "").trim().slice(0, 20);
    if (!name) return;
    if (window.Store && Store._ready && Store._userId) {
      const p = Store._data.profiles.find((x) => x.id === id);
      if (p) {
        p.name = name;
        p.avatar = name.charAt(0).toUpperCase();
        await Store._upsert();
      }
    } else {
      const list = guestLoad();
      const p = list.find((x) => x.id === id);
      if (p) {
        p.name = name;
        p.avatar = name.charAt(0).toUpperCase();
        guestSave(list);
      }
    }
  }

  async function removeProfile(id) {
    const list = getProfiles();
    if (list.length <= 1) return false;
    if (window.Store && Store._ready && Store._userId) {
      Store._data.profiles = Store._data.profiles.filter((x) => x.id !== id);
      if (Store._data.activeProfile === id) {
        Store._data.activeProfile = Store._data.profiles[0]?.id || null;
      }
      await Store._upsert();
    } else {
      const next = guestLoad().filter((x) => x.id !== id);
      guestSave(next);
      if (localStorage.getItem(LS_ACTIVE) === id) {
        localStorage.setItem(LS_ACTIVE, next[0]?.id || "");
      }
    }
    return true;
  }

  function applyAvatar() {
    const p = getActive();
    const el = document.getElementById("nfAvatar");
    if (!el || !p) return;
    el.textContent = (p.avatar || p.name || "V").charAt(0).toUpperCase();
    el.style.background = p.color || COLORS[0];
    el.title = p.name || "Profil";
  }

  function showNeedAccount() {
    let t = document.getElementById("profileNeedAccount");
    if (t) t.remove();
    t = document.createElement("div");
    t.id = "profileNeedAccount";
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
    requestAnimationFrame(() => t.classList.add("show"));

    const close = () => {
      t.classList.remove("show");
      setTimeout(() => t.remove(), 320);
    };
    t.querySelector("#needLater")?.addEventListener("click", close);
    t.addEventListener("click", (e) => {
      if (e.target === t) close();
    });
    t.querySelector("#needCreate")?.addEventListener("click", () => {
      close();
      try {
        if (typeof window.openRegisterFlow === "function") window.openRegisterFlow();
        else {
          window.authMode = "register";
          const ov = document.getElementById("authOverlay");
          if (ov) {
            ov.style.display = "flex";
            ov.style.zIndex = "9800";
          }
          const name = document.getElementById("authName");
          if (name) name.style.display = "block";
          const sub = document.getElementById("authSubtitle");
          if (sub) sub.textContent = "Créer un compte";
        }
      } catch (err) {}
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
        (p.color || COLORS[0]) +
        '">' +
        (p.avatar || p.name || "?").charAt(0).toUpperCase() +
        "</div>" +
        '<div class="profile-name">' +
        escapeHtml(p.name) +
        "</div>" +
        (manageMode
          ? '<button type="button" class="profile-edit-btn" data-id="' + p.id + '">\u270e</button>'
          : "");
      if (!manageMode) {
        card.onclick = (e) => onProfileClick(e, card, p);
      } else {
        card.querySelector(".profile-edit-btn")?.addEventListener("click", (e) => {
          e.stopPropagation();
          if (!isLoggedIn()) {
            showNeedAccount();
            return;
          }
          openEdit(p);
        });
      }
      grid.appendChild(card);
    });
    if (list.length < MAX) {
      const add = document.createElement("div");
      add.className = "profile-card profile-add";
      add.style.animationDelay = list.length * 0.06 + "s";
      add.innerHTML =
        '<div class="profile-avatar profile-avatar-add">+</div>' +
        '<div class="profile-name">Ajouter un profil</div>';
      add.onclick = () => {
        if (!isLoggedIn()) {
          showNeedAccount();
          return;
        }
        openCreate();
      };
      grid.appendChild(add);
    }
  }

  function onProfileClick(e, card, p) {
    e.preventDefault();
    e.stopPropagation();
    card.classList.add("profile-card-tap");
    setTimeout(() => card.classList.remove("profile-card-tap"), 280);

    if (!isLoggedIn()) {
      setTimeout(showNeedAccount, 180);
      return;
    }

    card.classList.add("profile-card-selected");
    const screen = document.getElementById("profileScreen");
    const others = screen?.querySelectorAll(".profile-card:not(.profile-card-selected)");
    others?.forEach((c) => c.classList.add("profile-card-fade"));
    setTimeout(async () => {
      await setActive(p.id);
      hidePicker(true);
    }, 420);
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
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
    if (btn) btn.textContent = "G\u00e9rer les profils";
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
    } else {
      screen.style.display = "none";
    }
    try {
      if (isLoggedIn()) sessionStorage.setItem("vx_profile_picked", "1");
    } catch (e) {}
    applyAvatar();
  }

  function openCreate() {
    const name = prompt("Nom du profil (max 20 caract\u00e8res)");
    if (!name || !name.trim()) return;
    addProfile(name.trim()).then(() => renderPicker());
  }

  function openEdit(p) {
    const name = prompt("Nouveau nom pour \u00ab " + p.name + " \u00bb", p.name);
    if (name === null) return;
    if (!name.trim()) {
      if (getProfiles().length > 1 && confirm("Supprimer le profil \u00ab " + p.name + " \u00bb ?")) {
        removeProfile(p.id).then(() => renderPicker());
      }
      return;
    }
    renameProfile(p.id, name.trim()).then(() => renderPicker());
  }

  function wire() {
    if (!document.getElementById("profileScreen")) {
      const el = document.createElement("div");
      el.id = "profileScreen";
      el.className = "profile-screen";
      el.innerHTML =
        '<div class="profile-inner">' +
        '<div class="profile-logo">VORTEX</div>' +
        '<h1 class="profile-title">Qui regarde ?</h1>' +
        '<div class="profile-grid" id="profileGrid"></div>' +
        '<button type="button" class="profile-manage" id="profileManageBtn">G\u00e9rer les profils</button>' +
        "</div>";
      document.body.appendChild(el);
    }
    if (!document.getElementById("profileStyles")) {
      const st = document.createElement("style");
      st.id = "profileStyles";
      st.textContent =
        ".profile-screen{position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;background:#141414;flex-direction:column;opacity:0;transition:opacity .45s cubic-bezier(.22,1,.36,1)}" +
        ".profile-screen.profile-screen-in{opacity:1}" +
        ".profile-screen.hide{opacity:0;pointer-events:none}" +
        ".profile-inner{text-align:center;padding:24px;max-width:960px;width:100%}" +
        ".profile-logo{color:#e50914;font-weight:900;font-size:1.6rem;letter-spacing:.08em;margin-bottom:28px;opacity:0;transform:translateY(-12px);animation:profIn .5s cubic-bezier(.22,1,.36,1) .05s forwards}" +
        ".profile-title{color:#fff;font-size:clamp(1.6rem,4vw,3rem);font-weight:500;margin:0 0 36px;opacity:0;transform:translateY(10px);animation:profIn .55s cubic-bezier(.22,1,.36,1) .12s forwards}" +
        ".profile-grid{display:flex;flex-wrap:wrap;gap:28px;justify-content:center;align-items:flex-start}" +
        ".profile-card{width:120px;cursor:pointer;position:relative;opacity:0;transform:translateY(18px) scale(.92);animation:profCardIn .5s cubic-bezier(.22,1,.36,1) forwards;transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .35s ease;will-change:transform,opacity}" +
        ".profile-card:hover{transform:translateY(0) scale(1.08)}" +
        ".profile-card:hover .profile-avatar{border-color:#fff;box-shadow:0 12px 32px rgba(0,0,0,.45)}" +
        ".profile-card-tap .profile-avatar{transform:scale(.92);transition:transform .15s cubic-bezier(.22,1,.36,1)}" +
        ".profile-card-selected{z-index:2;transform:scale(1.12)!important;transition:transform .4s cubic-bezier(.22,1,.36,1),opacity .4s ease}" +
        ".profile-card-selected .profile-avatar{border-color:#fff;box-shadow:0 0 0 3px rgba(229,9,20,.55),0 16px 40px rgba(0,0,0,.5)}" +
        ".profile-card-fade{opacity:0!important;transform:scale(.85)!important;pointer-events:none}" +
        ".profile-avatar{width:120px;height:120px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:3rem;font-weight:700;color:#fff;border:3px solid transparent;box-sizing:border-box;transition:border-color .3s ease,box-shadow .35s cubic-bezier(.22,1,.36,1),transform .2s ease}" +
        ".profile-avatar-add{background:#141414;border:3px solid #555;color:#888;font-size:3.2rem}" +
        ".profile-card:hover .profile-avatar-add{border-color:#fff;color:#fff}" +
        ".profile-name{margin-top:12px;color:#808080;font-size:.95rem;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:color .25s ease}" +
        ".profile-card:hover .profile-name{color:#fff}" +
        ".profile-manage{margin-top:40px;background:transparent;border:1px solid #555;color:#808080;padding:10px 22px;font-size:.9rem;cursor:pointer;letter-spacing:.08em;text-transform:uppercase;opacity:0;animation:profIn .5s cubic-bezier(.22,1,.36,1) .35s forwards;transition:border-color .25s ease,color .25s ease,transform .2s ease}" +
        ".profile-manage:hover{border-color:#fff;color:#fff;transform:translateY(-1px)}" +
        ".profile-edit-btn{position:absolute;top:4px;right:4px;width:28px;height:28px;border-radius:50%;border:none;background:rgba(0,0,0,.7);color:#fff;cursor:pointer;font-size:.85rem;transition:transform .2s ease,background .2s ease}" +
        ".profile-edit-btn:hover{transform:scale(1.1);background:rgba(229,9,20,.9)}" +
        "#nfAvatar{background:#e50914;transition:background .3s ease,transform .25s ease}" +
        "#nfAvatar:active{transform:scale(.94)}" +
        "@keyframes profIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}" +
        "@keyframes profCardIn{from{opacity:0;transform:translateY(18px) scale(.92)}to{opacity:1;transform:translateY(0) scale(1)}}" +
        ".profile-need-account{position:fixed;inset:0;z-index:9900;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0);padding:20px;transition:background .3s ease}" +
        ".profile-need-account.show{background:rgba(0,0,0,.55)}" +
        ".profile-need-box{width:min(340px,100%);background:rgba(22,22,22,.96);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:24px 20px;text-align:center;transform:scale(.9) translateY(12px);opacity:0;transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .35s ease;box-shadow:0 24px 60px rgba(0,0,0,.55)}" +
        ".profile-need-account.show .profile-need-box{transform:scale(1) translateY(0);opacity:1}" +
        ".profile-need-face{font-size:1.1rem;color:#e50914;font-weight:800;letter-spacing:.12em;margin-bottom:10px;text-transform:lowercase}" +
        ".profile-need-text{color:#eee;font-size:1rem;line-height:1.45;margin:0 0 18px}" +
        ".profile-need-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}" +
        ".profile-need-btn{padding:10px 16px;border-radius:999px;font-size:.85rem;cursor:pointer;transition:transform .2s ease,background .2s ease,border-color .2s ease}" +
        ".profile-need-btn:active{transform:scale(.96)}" +
        ".profile-need-ghost{background:transparent;border:1px solid #555;color:#ccc}" +
        ".profile-need-ghost:hover{border-color:#aaa;color:#fff}" +
        ".profile-need-main{background:#e50914;border:none;color:#fff;font-weight:700}" +
        ".profile-need-main:hover{background:#f6121d}";
      document.head.appendChild(st);
    }

    document.getElementById("profileManageBtn")?.addEventListener("click", () => {
      if (!isLoggedIn()) {
        showNeedAccount();
        return;
      }
      manageMode = !manageMode;
      const btn = document.getElementById("profileManageBtn");
      if (btn) btn.textContent = manageMode ? "Termin\u00e9" : "G\u00e9rer les profils";
      renderPicker();
    });

    const av = document.getElementById("nfAvatar");
    if (av && !av.dataset.profileWired) {
      av.dataset.profileWired = "1";
      av.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        sessionStorage.removeItem("vx_profile_picked");
        showPicker(true);
      });
      let last = 0;
      av.addEventListener("click", (e) => {
        const now = Date.now();
        if (now - last < 350) {
          e.stopPropagation();
          e.preventDefault();
          sessionStorage.removeItem("vx_profile_picked");
          showPicker(true);
        }
        last = now;
      });
    }

    applyAvatar();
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

  function afterAppReady() {
    wire();
    const tryShow = () => {
      const rows = document.getElementById("nfRows");
      const plat = document.getElementById("platformScreen");
      const platHidden =
        !plat || plat.style.display === "none" || plat.classList.contains("hide");
      if (rows && platHidden) showPicker(false);
      else setTimeout(tryShow, 400);
    };
    setTimeout(tryShow, 700);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", afterAppReady);
  } else {
    afterAppReady();
  }
})();
