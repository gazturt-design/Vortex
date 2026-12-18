/**
 * Profils style Netflix — sélection, création, édition
 * Sync Store (compte) + localStorage (invité)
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
      g = [
        {
          id: "guest_main",
          name: "Moi",
          avatar: "M",
          color: COLORS[0],
        },
      ];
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
    if (window.Store && Store._ready && Store._userId && Store.addProfile) {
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

  let manageMode = false;

  function renderPicker() {
    const grid = document.getElementById("profileGrid");
    if (!grid) return;
    const list = getProfiles();
    grid.innerHTML = "";
    list.forEach((p) => {
      const card = document.createElement("div");
      card.className = "profile-card";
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
          ? '<button type="button" class="profile-edit-btn" data-id="' +
            p.id +
            '">\u270e</button>'
          : "");
      if (!manageMode) {
        card.onclick = async () => {
          await setActive(p.id);
          hidePicker();
        };
      } else {
        card.querySelector(".profile-edit-btn")?.addEventListener("click", (e) => {
          e.stopPropagation();
          openEdit(p);
        });
      }
      grid.appendChild(card);
    });
    if (list.length < MAX) {
      const add = document.createElement("div");
      add.className = "profile-card profile-add";
      add.innerHTML =
        '<div class="profile-avatar profile-avatar-add">+</div>' +
        '<div class="profile-name">Ajouter un profil</div>';
      add.onclick = () => openCreate();
      grid.appendChild(add);
    }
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
    if (!force && sessionStorage.getItem("vx_profile_picked") === "1") {
      applyAvatar();
      return;
    }
    manageMode = false;
    const btn = document.getElementById("profileManageBtn");
    if (btn) btn.textContent = "G\u00e9rer les profils";
    renderPicker();
    screen.style.display = "flex";
    screen.classList.remove("hide");
  }

  function hidePicker() {
    const screen = document.getElementById("profileScreen");
    if (!screen) return;
    screen.classList.add("hide");
    setTimeout(() => {
      screen.style.display = "none";
    }, 400);
    try {
      sessionStorage.setItem("vx_profile_picked", "1");
    } catch (e) {}
    applyAvatar();
  }

  function openCreate() {
    const name = prompt("Nom du profil (max 20 caract\u00e8res)");
    if (!name || !name.trim()) return;
    addProfile(name.trim()).then(() => {
      renderPicker();
    });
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
        ".profile-screen{position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;background:#141414;flex-direction:column;transition:opacity .35s ease}" +
        ".profile-screen.hide{opacity:0;pointer-events:none}" +
        ".profile-inner{text-align:center;padding:24px;max-width:960px;width:100%}" +
        ".profile-logo{color:#e50914;font-weight:900;font-size:1.6rem;letter-spacing:.08em;margin-bottom:28px}" +
        ".profile-title{color:#fff;font-size:clamp(1.6rem,4vw,3rem);font-weight:500;margin:0 0 36px}" +
        ".profile-grid{display:flex;flex-wrap:wrap;gap:28px;justify-content:center;align-items:flex-start}" +
        ".profile-card{width:120px;cursor:pointer;position:relative;transition:transform .2s ease}" +
        ".profile-card:hover{transform:scale(1.06)}" +
        ".profile-card:hover .profile-avatar{border-color:#fff}" +
        ".profile-avatar{width:120px;height:120px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:3rem;font-weight:700;color:#fff;border:3px solid transparent;box-sizing:border-box}" +
        ".profile-avatar-add{background:#141414;border:3px solid #555;color:#888;font-size:3.2rem}" +
        ".profile-card:hover .profile-avatar-add{border-color:#fff;color:#fff}" +
        ".profile-name{margin-top:12px;color:#808080;font-size:.95rem;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        ".profile-card:hover .profile-name{color:#fff}" +
        ".profile-manage{margin-top:40px;background:transparent;border:1px solid #555;color:#808080;padding:10px 22px;font-size:.9rem;cursor:pointer;letter-spacing:.08em;text-transform:uppercase}" +
        ".profile-manage:hover{border-color:#fff;color:#fff}" +
        ".profile-edit-btn{position:absolute;top:4px;right:4px;width:28px;height:28px;border-radius:50%;border:none;background:rgba(0,0,0,.7);color:#fff;cursor:pointer;font-size:.85rem}" +
        "#nfAvatar{background:#e50914}";
      document.head.appendChild(st);
    }

    document.getElementById("profileManageBtn")?.addEventListener("click", () => {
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
  };

  function afterAppReady() {
    wire();
    const tryShow = () => {
      const rows = document.getElementById("nfRows");
      const plat = document.getElementById("platformScreen");
      const platHidden =
        !plat ||
        plat.style.display === "none" ||
        plat.classList.contains("hide");
      if (rows && platHidden) {
        showPicker(false);
      } else {
        setTimeout(tryShow, 400);
      }
    };
    setTimeout(tryShow, 700);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", afterAppReady);
  } else {
    afterAppReady();
  }
})();
