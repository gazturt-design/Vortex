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
    if (!name) return false;
    const glist = guestLoad();
    let g = glist.find((x) => x.id === id);
    if (!g && glist.length) {
      g = glist[0];
      id = g.id;
    }
    if (g) {
      g.name = name;
      g.avatar = name.charAt(0).toUpperCase();
      guestSave(glist);
    } else if (!glist.length) {
      guestSave([{ id: id || "guest_main", name, avatar: name.charAt(0).toUpperCase(), color: COLORS[0] }]);
    }
    if (window.Store && Store._ready && Store._userId) {
      const p = Store._data.profiles.find((x) => x.id === id);
      if (p) {
        p.name = name;
        p.avatar = name.charAt(0).toUpperCase();
        await Store._upsert();
      }
    }
    applyAvatar();
    return true;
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
    t.addEventListener("click", (e) => { if (e.target === t) close(); });
    t.querySelector("#needCreate")?.addEventListener("click", () => {
      close();
      try {
        if (typeof window.openRegisterFlow === "function") window.openRegisterFlow();
        else {
          window.authMode = "register";
          const ov = document.getElementById("authOverlay");
          if (ov) { ov.style.display = "flex"; ov.style.zIndex = "9800"; }
          const name = document.getElementById("authName");
          if (name) name.style.display = "block";
          const sub = document.getElementById("authSubtitle");
          if (sub) sub.textContent = "Créer un compte";
        }
      } catch (err) {}
    });
  }

  let manageMode = false;

  function escapeHtml(s) {
    return String(s || "").replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">");
  }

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
        '<div class="profile-avatar" style="background:' + (p.color || COLORS[0]) + '">' +
        (p.avatar || p.name || "?").charAt(0).toUpperCase() +
        '</div><div class="profile-name">' + escapeHtml(p.name) + '</div>' +
        (manageMode ? '<button type="button" class="profile-edit-btn">\u270e</button>' : "");
      if (!manageMode) {
        card.onclick = (e) => onProfileClick(e, card, p);
      } else {
        card.querySelector(".profile-edit-btn")?.addEventListener("click", (e) => {
          e.stopPropagation();
          openEdit(p);
        });
        card.onclick = (e) => {
          if (e.target.closest(".profile-edit-btn")) return;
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
      setTimeout(() => { screen.style.display = "none"; }, 450);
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
    const name = window.prompt("Modifier le prénom / nom du profil", p.name || "");
    if (name === null) return;
    const trimmed = name.trim();
    if (!trimmed) {
      if (getProfiles().length > 1 && window.confirm("Supprimer le profil « " + p.name + " » ?")) {
        removeProfile(p.id).then(() => renderPicker());
      }
      return;
    }
    renameProfile(p.id, trimmed).then(() => {
      renderPicker();
      applyAvatar();
    });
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
        '<button type="button" class="profile-manage" id="profileManageBtn">Gérer les profils</button></div>';
      document.body.appendChild(el);
    }
    if (!document.getElementById("profileStyles")) {
      const st = document.createElement("style");
      st.id = "profileStyles";
      st.textContent =
        ".profile-screen{position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;background:#141414;flex-direction:column;opacity:0;transition:opacity .45s cubic-bezier(.22,1,.36,1)}" +
        ".profile-screen.profile-screen-in{opacity:1}.profile-screen.hide{opacity:0;pointer-events:none}" +
        ".profile-inner{text-align:center;padding:24px;max-width:960px;width:100%}" +
        ".profile-logo{color:#e50914;font-weight:900;font-size:1.6rem;letter-spacing:.08em;margin-bottom:28px}" +
        ".profile-title{color:#fff;font-size:clamp(1.6rem,4vw,3rem);font-weight:500;margin:0 0 36px}" +
        ".profile-grid{display:flex;flex-wrap:wrap;gap:28px;justify-content:center}" +
        ".profile-card{width:120px;cursor:pointer;position:relative}" +
        ".profile-avatar{width:120px;height:120px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:3rem;font-weight:700;color:#fff;border:3px solid transparent}" +
        ".profile-avatar-add{background:#141414;border:3px solid #555;color:#888;font-size:3.2rem}" +
        ".profile-name{margin-top:12px;color:#808080;font-size:.95rem}" +
        ".profile-manage{margin-top:40px;background:transparent;border:1px solid #555;color:#808080;padding:10px 22px;cursor:pointer}" +
        ".profile-need-account{position:fixed;inset:0;z-index:9900;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);padding:20px}" +
        ".profile-need-box{width:min(340px,100%);background:#161616;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:24px;text-align:center}" +
        ".profile-need-text{color:#eee;margin:0 0 18px}" +
        ".profile-need-actions{display:flex;gap:10px;justify-content:center}" +
        ".profile-need-btn{padding:10px 16px;border-radius:999px;cursor:pointer}" +
        ".profile-need-ghost{background:transparent;border:1px solid #555;color:#ccc}" +
        ".profile-need-main{background:#e50914;border:none;color:#fff;font-weight:700}";
      document.head.appendChild(st);
    }

    document.getElementById("profileManageBtn")?.addEventListener("click", () => {
      manageMode = !manageMode;
      const btn = document.getElementById("profileManageBtn");
      if (btn) btn.textContent = manageMode ? "Terminé" : "Gérer les profils";
      renderPicker();
    });

    applyAvatar();
  }

  window.Profiles = { show: showPicker, hide: hidePicker, getActive, getProfiles, setActive, applyAvatar, refresh: renderPicker, needAccount: showNeedAccount };

  function afterAppReady() {
    wire();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", afterAppReady);
  else afterAppReady();
})();
