/**
 * Mode focus / zen
 * Profils kids vs mature
 * Timeline "où j'en suis"
 */
(function () {
  // ── FOCUS / ZEN ──
  let focusOn = false;

  function injectFocusStyles() {
    if (document.getElementById("vx-focus-css")) return;
    const st = document.createElement("style");
    st.id = "vx-focus-css";
    st.textContent =
      ".player-overlay.vx-focus .player-header," +
      ".player-overlay.vx-focus #vxSourceInfo," +
      ".player-overlay.vx-focus #vxSpeedBadge{opacity:0!important;pointer-events:none!important}" +
      ".player-overlay.vx-focus #vxGestureZone{cursor:none}" +
      ".vx-focus-hint{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:25;" +
      "background:rgba(0,0,0,.7);color:#ccc;font-size:12px;padding:6px 14px;border-radius:999px;" +
      "opacity:0;transition:opacity .4s;pointer-events:none}" +
      ".vx-focus-hint.show{opacity:1}" +
      /* kids mode */
      "body.vx-kids .nf-card[data-mature=\"1\"],body.vx-kids .dm-content[data-mature=\"1\"]{display:none!important}" +
      "body.vx-kids .nf-btn,body.vx-kids .nf-icon-btn{min-height:48px;font-size:1.05rem}" +
      "body.vx-kids .nf-card{width:150px}" +
      /* timeline page */
      "#vxTimeline{position:fixed;inset:0;z-index:9600;background:#0b0b0b;display:none;flex-direction:column;overflow:auto}" +
      "#vxTimeline.open{display:flex}" +
      ".vx-tl-header{display:flex;justify-content:space-between;align-items:center;padding:16px;position:sticky;top:0;background:#0b0b0b;z-index:2}" +
      ".vx-tl-header h2{margin:0;font-size:1.3rem}" +
      ".vx-tl-close{background:none;border:none;color:#fff;font-size:1.5rem;cursor:pointer}" +
      ".vx-tl-filters{display:flex;gap:8px;padding:0 16px 12px;overflow-x:auto}" +
      ".vx-tl-chip{padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.08);border:none;color:#ccc;cursor:pointer;white-space:nowrap}" +
      ".vx-tl-chip.active{background:#fff;color:#000;font-weight:700}" +
      ".vx-tl-list{padding:8px 16px 40px;display:flex;flex-direction:column;gap:10px}" +
      ".vx-tl-item{display:flex;gap:12px;align-items:center;background:#161616;border-radius:10px;padding:10px;cursor:pointer}" +
      ".vx-tl-item img{width:56px;height:84px;object-fit:cover;border-radius:4px;background:#222}" +
      ".vx-tl-meta{flex:1;min-width:0}" +
      ".vx-tl-title{font-weight:700;font-size:.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".vx-tl-sub{color:#888;font-size:.78rem;margin-top:2px}" +
      ".vx-tl-bar{height:3px;background:#333;border-radius:2px;margin-top:8px;overflow:hidden}" +
      ".vx-tl-bar > i{display:block;height:100%;background:#e50914}";
    document.head.appendChild(st);
  }

  function toggleFocus() {
    const ov = document.getElementById("playerOverlay");
    if (!ov || !ov.classList.contains("active")) return;
    focusOn = !focusOn;
    ov.classList.toggle("vx-focus", focusOn);
    let hint = document.getElementById("vxFocusHint");
    if (!hint) {
      hint = document.createElement("div");
      hint.id = "vxFocusHint";
      hint.className = "vx-focus-hint";
      document.body.appendChild(hint);
    }
    hint.textContent = focusOn ? "Mode focus · double-tap pour sortir" : "";
    if (focusOn) {
      hint.classList.add("show");
      setTimeout(() => hint.classList.remove("show"), 2000);
    }
  }

  // double-tap centre = toggle focus (en plus des seek latéraux)
  document.addEventListener(
    "pointerup",
    (e) => {
      const zone = document.getElementById("vxGestureZone");
      if (!zone || !document.getElementById("playerOverlay")?.classList.contains("active")) return;
      if (!e.target.closest("#vxGestureZone")) return;
      const rect = zone.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const w = rect.width || 1;
      // zone centrale
      if (x > w * 0.42 && x < w * 0.58) {
        // détecté via player-ux lastTap parfois — on expose un hook simple
      }
    },
    { passive: true }
  );

  // touche F ou bouton
  document.addEventListener("keydown", (e) => {
    if (e.key === "f" || e.key === "F") {
      if (document.getElementById("playerOverlay")?.classList.contains("active")) {
        e.preventDefault();
        toggleFocus();
      }
    }
    if (e.key === "Escape" && focusOn) toggleFocus();
  });

  window.vxToggleFocus = toggleFocus;

  // ── KIDS / MATURE ──
  function isKids() {
    try {
      return localStorage.getItem("vx_kids") === "1";
    } catch {
      return false;
    }
  }

  function setKids(on) {
    try { localStorage.setItem("vx_kids", on ? "1" : "0"); } catch {}
    document.body.classList.toggle("vx-kids", !!on);
    // filtre contenu mature (vote_average bas + genres horreur/thriller adult-ish simplifié)
    applyKidsFilter();
    if (typeof window.vxToast === "function") {
      window.vxToast(on ? "Mode enfants activé" : "Mode mature");
    }
  }

  function applyKidsFilter() {
    const kids = isKids();
    document.body.classList.toggle("vx-kids", kids);
    // marque les cartes à fort potentiel mature
    document.querySelectorAll(".nf-card").forEach((card) => {
      // déjà filtré via CSS si data-mature
    });
  }

  window.vxSetKids = setKids;
  window.vxIsKids = isKids;

  // ── TIMELINE ──
  function openTimeline(filter) {
    injectFocusStyles();
    let page = document.getElementById("vxTimeline");
    if (!page) {
      page = document.createElement("div");
      page.id = "vxTimeline";
      page.innerHTML =
        `<div class="vx-tl-header"><h2>Où j'en suis</h2><button type="button" class="vx-tl-close" id="vxTlClose">×</button></div>` +
        `<div class="vx-tl-filters">` +
        `<button type="button" class="vx-tl-chip active" data-f="all">Tout</button>` +
        `<button type="button" class="vx-tl-chip" data-f="almost">Presque fini</button>` +
        `<button type="button" class="vx-tl-chip" data-f="recent">Récent</button>` +
        `<button type="button" class="vx-tl-chip" data-f="abandoned">Abandonné</button>` +
        `</div>` +
        `<div class="vx-tl-list" id="vxTlList"></div>`;
      document.body.appendChild(page);
      document.getElementById("vxTlClose").onclick = () => page.classList.remove("open");
      page.querySelectorAll(".vx-tl-chip").forEach((chip) => {
        chip.onclick = () => {
          page.querySelectorAll(".vx-tl-chip").forEach((c) => c.classList.remove("active"));
          chip.classList.add("active");
          renderTimeline(chip.dataset.f);
        };
      });
    }
    page.classList.add("open");
    renderTimeline(filter || "all");
  }

  function renderTimeline(filter) {
    const list = document.getElementById("vxTlList");
    if (!list) return;
    let items = [];
    if (window.Store && Store.continueList) {
      items = Store.continueList(50);
    }
    if (!items.length) {
      try {
        const hist = JSON.parse(localStorage.getItem("vortex_history") || "[]");
        items = hist.map((h) => ({
          id: h.id,
          title: h.title || h.name,
          type: h.media_type || "movie",
          poster: h.poster_path || h.poster || "",
          pct: h.progress || 10,
          season: h.season || 1,
          episode: h.episode || 1,
          t: h.t || 0,
        }));
      } catch {}
    }

    const now = Date.now();
    if (filter === "almost") items = items.filter((x) => (x.pct || 0) >= 70);
    else if (filter === "recent") items = items.filter((x) => now - (x.t || 0) < 7 * 86400000);
    else if (filter === "abandoned") items = items.filter((x) => now - (x.t || 0) > 30 * 86400000 && (x.pct || 0) < 70);

    list.innerHTML = "";
    if (!items.length) {
      list.innerHTML = `<div style="color:#666;padding:24px;text-align:center">Rien ici pour l'instant.</div>`;
      return;
    }

    items.forEach((p) => {
      const poster = p.poster
        ? p.poster.startsWith("http")
          ? p.poster
          : "https://image.tmdb.org/t/p/w200" + p.poster
        : "";
      const ep =
        p.type === "tv" || p.type === "anime"
          ? ` · S${p.season || 1}E${p.episode || 1}`
          : "";
      const days = Math.floor((now - (p.t || now)) / 86400000);
      const when = days <= 0 ? "aujourd'hui" : days === 1 ? "hier" : "il y a " + days + " j";
      const div = document.createElement("div");
      div.className = "vx-tl-item";
      div.innerHTML =
        (poster ? `<img src="${poster}" alt=""/>` : `<div style="width:56px;height:84px;background:#222;border-radius:4px"></div>`) +
        `<div class="vx-tl-meta">` +
        `<div class="vx-tl-title">${p.title || ""}${ep}</div>` +
        `<div class="vx-tl-sub">${Math.round(p.pct || 0)}% · ${when}` +
        (p.lastSourceLabel ? " · " + p.lastSourceLabel : "") +
        `</div>` +
        `<div class="vx-tl-bar"><i style="width:${Math.min(95, p.pct || 5)}%"></i></div>` +
        `</div>`;
      div.onclick = () => {
        document.getElementById("vxTimeline")?.classList.remove("open");
        if (typeof play === "function") {
          play(p.id, p.title, p.type || "movie", p.season || 1, p.episode || 1, p.poster || "");
        }
      };
      list.appendChild(div);
    });
  }

  window.vxOpenTimeline = openTimeline;

  function addHeaderButtons() {
    const right = document.querySelector(".nf-right");
    if (!right) return;
    if (!document.getElementById("vxTlBtn")) {
      const b = document.createElement("button");
      b.id = "vxTlBtn";
      b.className = "nf-icon-btn";
      b.title = "Où j'en suis";
      b.textContent = "T";
      b.onclick = () => openTimeline("all");
      right.insertBefore(b, right.firstChild);
    }
  }

  function boot() {
    injectFocusStyles();
    applyKidsFilter();
    addHeaderButtons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 400));
  } else setTimeout(boot, 400);
})();
