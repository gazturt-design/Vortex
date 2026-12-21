/**
 * Collections personnelles
 * Ma Liste + listes custom ("À revoir", "Avec mon frère", etc.)
 */
(function () {
  const IMG = "https://image.tmdb.org/t/p/w500";

  function ensureUI() {
    if (document.getElementById("vxCollectionsModal")) return;

    const modal = document.createElement("div");
    modal.id = "vxCollectionsModal";
    modal.innerHTML =
      `<div class="vx-col-backdrop"></div>` +
      `<div class="vx-col-panel">` +
      `<div class="vx-col-header">` +
      `<h2>Mes collections</h2>` +
      `<button type="button" class="vx-col-close" id="vxColClose">×</button>` +
      `</div>` +
      `<div class="vx-col-create">` +
      `<input id="vxColName" placeholder="Nouvelle liste (ex: À revoir)" maxlength="40"/>` +
      `<button type="button" id="vxColAdd">Créer</button>` +
      `</div>` +
      `<div id="vxColList" class="vx-col-list"></div>` +
      `</div>`;
    document.body.appendChild(modal);

    if (!document.getElementById("vx-collections-css")) {
      const st = document.createElement("style");
      st.id = "vx-collections-css";
      st.textContent =
        "#vxCollectionsModal{position:fixed;inset:0;z-index:9700;display:none;align-items:center;justify-content:center}" +
        "#vxCollectionsModal.open{display:flex}" +
        ".vx-col-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.7);backdrop-filter:blur(8px)}" +
        ".vx-col-panel{position:relative;width:min(420px,92%);max-height:80vh;overflow:auto;background:#141414;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:18px}" +
        ".vx-col-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}" +
        ".vx-col-header h2{margin:0;color:#fff;font-size:1.2rem}" +
        ".vx-col-close{background:none;border:none;color:#aaa;font-size:1.5rem;cursor:pointer}" +
        ".vx-col-create{display:flex;gap:8px;margin-bottom:16px}" +
        ".vx-col-create input{flex:1;padding:10px 12px;border-radius:8px;border:1px solid #333;background:#222;color:#fff}" +
        ".vx-col-create button{padding:10px 14px;border-radius:8px;border:none;background:#e50914;color:#fff;font-weight:700;cursor:pointer}" +
        ".vx-col-list{display:flex;flex-direction:column;gap:10px}" +
        ".vx-col-item{display:flex;justify-content:space-between;align-items:center;padding:12px;background:#1c1c1c;border-radius:10px;border:1px solid rgba(255,255,255,.06)}" +
        ".vx-col-item-name{color:#eee;font-weight:600}" +
        ".vx-col-item-count{color:#888;font-size:12px;margin-left:8px}" +
        ".vx-col-item-actions button{background:none;border:none;color:#aaa;cursor:pointer;margin-left:6px;font-size:13px}" +
        ".vx-col-item-actions button:hover{color:#fff}" +
        ".vx-add-to-list-btn{position:absolute;bottom:8px;right:8px;z-index:4;background:rgba(0,0,0,.7);border:1px solid rgba(255,255,255,.2);color:#fff;font-size:11px;padding:4px 8px;border-radius:6px;cursor:pointer;opacity:0;transition:opacity .2s}" +
        ".nf-card:hover .vx-add-to-list-btn{opacity:1}";
      document.head.appendChild(st);
    }

    document.getElementById("vxColClose").onclick = close;
    modal.querySelector(".vx-col-backdrop").onclick = close;
    document.getElementById("vxColAdd").onclick = async () => {
      const input = document.getElementById("vxColName");
      const name = input.value.trim();
      if (!name || !window.Store) return;
      await Store.createList(name);
      input.value = "";
      renderList();
      if (typeof window.vxToast === "function") window.vxToast("Liste « " + name + " » créée");
    };
  }

  function renderList() {
    const box = document.getElementById("vxColList");
    if (!box || !window.Store) return;
    const lists = Store.lists();
    box.innerHTML = "";

    // Ma Liste (watchlist)
    const wl = Store.watchlist();
    box.appendChild(makeItem("watchlist", "❤ Ma Liste", wl.length, true));

    Object.keys(lists).forEach((id) => {
      const L = lists[id];
      box.appendChild(makeItem(id, L.name, (L.items || []).length, false));
    });

    if (!Object.keys(lists).length) {
      const empty = document.createElement("div");
      empty.style.cssText = "color:#666;font-size:13px;padding:8px 0";
      empty.textContent = "Crée une liste pour organiser tes titres.";
      box.appendChild(empty);
    }
  }

  function makeItem(id, name, count, isWatchlist) {
    const div = document.createElement("div");
    div.className = "vx-col-item";
    div.innerHTML =
      `<div><span class="vx-col-item-name">${name}</span>` +
      `<span class="vx-col-item-count">${count} titre${count > 1 ? "s" : ""}</span></div>` +
      `<div class="vx-col-item-actions">` +
      (isWatchlist
        ? ""
        : `<button type="button" data-act="rename">Renommer</button>` +
          `<button type="button" data-act="del">Suppr.</button>`) +
      `</div>`;

    if (!isWatchlist) {
      div.querySelector('[data-act="rename"]').onclick = async () => {
        const n = prompt("Nouveau nom", name);
        if (n && n.trim()) {
          await Store.renameList(id, n.trim());
          renderList();
        }
      };
      div.querySelector('[data-act="del"]').onclick = async () => {
        if (confirm("Supprimer la liste « " + name + " » ?")) {
          await Store.deleteList(id);
          renderList();
        }
      };
    }
    return div;
  }

  function open() {
    ensureUI();
    renderList();
    document.getElementById("vxCollectionsModal").classList.add("open");
  }

  function close() {
    document.getElementById("vxCollectionsModal")?.classList.remove("open");
  }

  // Ajouter un titre à une liste (depuis une carte)
  window.vxAddToCollection = async function (item) {
    if (!window.Store) return;
    ensureUI();
    const lists = Store.lists();
    const names = Object.keys(lists).map((id) => lists[id].name + " (" + id + ")");
    if (!names.length) {
      const name = prompt("Aucune liste. Nom de la nouvelle liste ?", "À revoir");
      if (!name) return;
      const id = await Store.createList(name);
      if (id) {
        await Store.addToList(id, item);
        if (typeof window.vxToast === "function") window.vxToast("Ajouté à « " + name + " »");
      }
      return;
    }
    // simple prompt pour choisir
    const choice = prompt(
      "Ajouter à quelle liste ?\n" +
        Object.keys(lists)
          .map((id, i) => i + 1 + ". " + lists[id].name)
          .join("\n") +
        "\n\nEntre le numéro :"
    );
    const idx = parseInt(choice, 10) - 1;
    const ids = Object.keys(lists);
    if (idx >= 0 && idx < ids.length) {
      await Store.addToList(ids[idx], item);
      if (typeof window.vxToast === "function")
        window.vxToast("Ajouté à « " + lists[ids[idx]].name + " »");
    }
  };

  // bouton global
  function addHeaderBtn() {
    const right = document.querySelector(".nf-right");
    if (!right || document.getElementById("vxColBtn")) return;
    const btn = document.createElement("button");
    btn.id = "vxColBtn";
    btn.className = "nf-icon-btn";
    btn.title = "Collections";
    btn.textContent = "L";
    btn.onclick = open;
    right.insertBefore(btn, right.firstChild);
  }

  window.vxCollections = { open, close, refresh: renderList };

  function boot() {
    ensureUI();
    addHeaderBtn();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 300));
  } else setTimeout(boot, 300);
})();
