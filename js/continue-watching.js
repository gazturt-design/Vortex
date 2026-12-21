/**
 * Continue watching — sans animations buggées
 */
(function () {
  const IMG = "https://image.tmdb.org/t/p/w500";

  function formatTime(sec) {
    if (!sec || sec < 1) return "";
    const m = Math.floor(sec / 60);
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
    div.dataset.id = String(p.id);

    const poster = p.poster
      ? p.poster.startsWith("http")
        ? p.poster
        : IMG + p.poster
      : "";
    const title = p.title || "";
    const pct = Math.min(95, Math.max(3, Number(p.pct) || 8));
    const badge = badgeText(p);
    const epInfo =
      p.type === "tv" || p.type === "anime"
        ? "S" + (p.season || 1) + "E" + (p.episode || 1)
        : "";

    div.innerHTML =
      (poster
        ? '<img src="' + poster + '" alt="" loading="lazy" decoding="async"/>'
        : "") +
      '<div class="nf-progress" style="width:' + pct + '%"></div>' +
      '<div class="vx-continue-badge">' + badge + "</div>" +
      '<div class="nf-card-overlay">' +
      '<div class="nf-card-title">' +
      title +
      (epInfo ? " · " + epInfo : "") +
      "</div></div>";

    div.onclick = function () {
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

  function collectItems() {
    var items = [];
    if (window.Store && Store.continueList) {
      try {
        items = Store.continueList(12) || [];
      } catch (e) {}
    }
    if (!items.length) {
      try {
        var hist = JSON.parse(localStorage.getItem("vortex_history") || "[]");
        items = hist.slice(0, 10).map(function (h) {
          return {
            id: h.id,
            title: h.title || h.name,
            type: h.media_type || h.type || "movie",
            poster: h.poster_path || h.poster || "",
            pct: h.progress || 15,
            season: h.season || 1,
            episode: h.episode || 1,
            t: h.t || Date.now(),
          };
        });
      } catch (e) {}
    }
    // dédup par id
    var seen = {};
    return items.filter(function (p) {
      var k = String(p.id) + ":" + (p.season || "") + ":" + (p.episode || "");
      if (seen[k]) return false;
      seen[k] = true;
      return !!p.id;
    });
  }

  function renderContinueRow() {
    var rows = document.getElementById("nfRows");
    if (!rows) return;

    // retire anciennes rows continue + history en double
    ["row-continue", "row-history"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.remove();
    });

    var items = collectItems();
    if (!items.length) return;

    var row = document.createElement("div");
    row.className = "nf-row vx-continue-row";
    row.id = "row-continue";
    row.innerHTML =
      '<div class="nf-row-title">▶ Continuer à regarder</div>' +
      '<div class="nf-cards" id="row-continue-cards"></div>';

    rows.insertBefore(row, rows.firstChild);

    var container = document.getElementById("row-continue-cards");
    items.forEach(function (p) {
      container.appendChild(createContinueCard(p));
    });
  }

  function injectStyles() {
    if (document.getElementById("vx-continue-styles")) return;
    var st = document.createElement("style");
    st.id = "vx-continue-styles";
    st.textContent =
      /* kill buggy motion on this row */
      ".vx-continue-row{animation:none!important;transform:none!important;opacity:1!important}" +
      ".vx-continue-row .nf-card{animation:none!important;transition:transform .2s ease,box-shadow .2s ease!important}" +
      ".vx-continue-card{position:relative;overflow:hidden}" +
      ".vx-continue-card img{width:100%;height:100%;object-fit:cover;display:block}" +
      ".vx-continue-badge{position:absolute;top:8px;left:8px;z-index:3;background:rgba(0,0,0,.82);color:#fff;font-size:11px;font-weight:600;padding:3px 8px;border-radius:4px;pointer-events:none}" +
      ".vx-continue-card .nf-progress{position:absolute;left:0;right:0;bottom:0;height:3px;background:#e50914;z-index:4;pointer-events:none}" +
      ".vx-continue-card .nf-card-overlay{opacity:1;background:linear-gradient(transparent,rgba(0,0,0,.85))}" +
      ".vx-toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(12px);z-index:9999;background:rgba(20,20,20,.94);color:#eee;font-size:13px;padding:10px 16px;border-radius:8px;border:1px solid rgba(255,255,255,.1);opacity:0;transition:opacity .2s ease,transform .2s ease;pointer-events:none}" +
      ".vx-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}";
    document.head.appendChild(st);
  }

  window.vxToast = function (msg, ms) {
    var t = document.getElementById("vxToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "vxToast";
      t.className = "vx-toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () {
      t.classList.remove("show");
    }, ms || 2600);
  };

  function boot() {
    injectStyles();
    var tries = 0;
    function tick() {
      tries++;
      if (document.getElementById("nfRows")) renderContinueRow();
      if (tries < 20) setTimeout(tick, 700);
    }
    setTimeout(tick, 900);
    document.addEventListener("vortex:catalog-ready", function () {
      setTimeout(renderContinueRow, 300);
    });
  }

  window.vxRenderContinue = renderContinueRow;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else boot();
})();
