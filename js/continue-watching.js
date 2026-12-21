/**
 * Continue watching intelligent
 * - Badge temps restant / position
 * - Reprend avec la dernière source qui a marché
 * - Row dédiée propre
 */
(function () {
  const IMG = "https://image.tmdb.org/t/p/w500";

  function formatTime(sec) {
    if (!sec || sec < 1) return "";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    if (m >= 60) {
      const h = Math.floor(m / 60);
      return h + "h" + String(m % 60).padStart(2, "0");
    }
    return m + " min";
  }

  function formatPct(pct) {
    if (!pct || pct < 3) return "";
    if (pct >= 95) return "Presque fini";
    return Math.round(pct) + "%";
  }

  function badgeText(p) {
    if (p.currentTime && p.currentTime > 30) {
      return "tu étais à " + formatTime(p.currentTime);
    }
    const pct = formatPct(p.pct);
    if (pct) return pct;
    return "Reprendre";
  }

  function createContinueCard(p) {
    const div = document.createElement("div");
    div.className = "nf-card nf-card-wide vx-continue-card";
    div.dataset.id = p.id;

    const poster = p.poster
      ? (p.poster.startsWith("http") ? p.poster : IMG + p.poster)
      : "";
    const title = p.title || "";
    const pct = Math.min(95, Math.max(3, p.pct || 8));
    const badge = badgeText(p);
    const epInfo =
      p.type === "tv" || p.type === "anime"
        ? `S${p.season || 1}E${p.episode || 1}`
        : "";

    div.innerHTML =
      (poster ? `<img src="${poster}" alt="${title}" loading="lazy"/>` : "") +
      `<div class="nf-progress" style="width:${pct}%"></div>` +
      `<div class="vx-continue-badge">${badge}</div>` +
      `<div class="nf-card-overlay">` +
      `<div class="nf-card-title">${title}${epInfo ? " · " + epInfo : ""}</div>` +
      (p.lastSourceLabel
        ? `<div class="vx-continue-source">${p.lastSourceLabel}</div>`
        : "") +
      `</div>`;

    div.onclick = () => {
      // Reprend avec la dernière source qui a marché
      const source = p.lastSource || null;
      if (source && typeof window.changeSource === "function") {
        // pré-sélectionne la source
        const sel = document.getElementById("playerSource");
        if (sel) {
          const opt = [...sel.options].find((o) => o.value === source);
          if (opt) sel.value = source;
        }
      }
      if (typeof window.play === "function") {
        window.play(
          p.id,
          title,
          p.type || "movie",
          p.season || 1,
          p.episode || 1,
          p.poster || ""
        );
      }
    };

    return div;
  }

  function renderContinueRow() {
    const existing = document.getElementById("row-continue");
    if (existing) existing.remove();

    const list =
      window.Store && Store.continueList
        ? Store.continueList(12)
        : [];

    // fallback local history si Store vide
    let items = list;
    if (!items.length) {
      try {
        const hist = JSON.parse(localStorage.getItem("vortex_history") || "[]");
        items = hist.slice(0, 10).map((h) => ({
          id: h.id,
          title: h.title || h.name,
          type: h.media_type || h.type || "movie",
          poster: h.poster_path || h.poster || "",
          pct: h.progress || 15,
          season: h.season || 1,
          episode: h.episode || 1,
          t: h.t || Date.now(),
        }));
      } catch {}
    }

    if (!items.length) return;

    const rows = document.getElementById("nfRows");
    if (!rows) return;

    const row = document.createElement("div");
    row.className = "nf-row";
    row.id = "row-continue";
    row.innerHTML =
      `<div class="nf-row-title">▶ Continuer à regarder</div>` +
      `<div class="nf-cards" id="row-continue-cards"></div>`;

    // insert juste après le hero / avant le reste
    const first = rows.firstChild;
    if (first) rows.insertBefore(row, first);
    else rows.appendChild(row);

    const container = document.getElementById("row-continue-cards");
    items.forEach((p) => container.appendChild(createContinueCard(p)));
  }

  // styles
  function injectStyles() {
    if (document.getElementById("vx-continue-styles")) return;
    const st = document.createElement("style");
    st.id = "vx-continue-styles";
    st.textContent =
      ".vx-continue-card{position:relative}" +
      ".vx-continue-badge{position:absolute;top:8px;left:8px;z-index:3;background:rgba(0,0,0,.75);color:#fff;font-size:11px;font-weight:600;padding:3px 8px;border-radius:4px;backdrop-filter:blur(6px)}" +
      ".vx-continue-source{font-size:11px;color:rgba(255,255,255,.65);margin-top:2px}" +
      ".vx-toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(20px);z-index:9999;background:rgba(20,20,20,.92);color:#eee;font-size:13px;padding:10px 16px;border-radius:8px;border:1px solid rgba(255,255,255,.1);opacity:0;transition:opacity .25s,transform .25s;pointer-events:none}" +
      ".vx-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}";
    document.head.appendChild(st);
  }

  // toast silencieux
  window.vxToast = function (msg, ms) {
    let t = document.getElementById("vxToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "vxToast";
      t.className = "vx-toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), ms || 2600);
  };

  // hook progress quand on change de source / joue
  function hookProgress() {
    const origPlay = window.play;
    if (typeof origPlay !== "function") return false;

    window.play = function (id, title, type, season, ep, poster) {
      // sauvegarde début
      if (window.Store && Store.setProgress) {
        const prev = Store.getProgress(id);
        Store.setProgress({
          id,
          title,
          type: type || "movie",
          poster: poster || "",
          season: season || 1,
          episode: ep || 1,
          pct: prev?.pct || 5,
          lastSource: prev?.lastSource || "",
          lastSourceLabel: prev?.lastSourceLabel || "",
          currentTime: prev?.currentTime || 0,
        });
      }
      return origPlay.apply(this, arguments);
    };
    return true;
  }

  // quand une source charge avec succès, mémorise-la
  window.vxRememberSource = function (source, label) {
    const cp = window.currentPlayer;
    if (!cp || !window.Store) return;
    Store.setProgress({
      id: cp.id,
      title: cp.title,
      type: cp.type,
      poster: cp.poster || "",
      season: cp.season || 1,
      episode: cp.ep || 1,
      lastSource: source,
      lastSourceLabel: label || source,
      pct: Store.getProgress(cp.id)?.pct || 10,
    });
  };

  function boot() {
    injectStyles();
    hookProgress();
    // render après catalogue
    const tryRender = () => {
      if (document.getElementById("nfRows")) {
        renderContinueRow();
      } else setTimeout(tryRender, 600);
    };
    setTimeout(tryRender, 1200);
    document.addEventListener("vortex:catalog-ready", () => {
      setTimeout(renderContinueRow, 400);
    });
  }

  window.vxRenderContinue = renderContinueRow;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else boot();
})();
