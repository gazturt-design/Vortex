/** Continue watching — single render, no flicker loop */
(function () {
  var KEY = "vx_continue_v1";
  var rendered = false;

  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch (e) {
      return [];
    }
  }

  function write(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list.slice(0, 24)));
    } catch (e) {}
  }

  window.vxTrackContinue = function (item) {
    if (!item || !item.id) return;
    var list = read().filter(function (x) {
      return String(x.id) !== String(item.id);
    });
    list.unshift({
      id: item.id,
      title: item.title || item.name || "Titre",
      type: item.type || item.media_type || "movie",
      poster: item.poster || item.poster_path || "",
      season: Number(item.season) || 1,
      episode: Number(item.episode) || 1,
      progress: Number(item.progress) || 8,
      ts: Date.now(),
    });
    write(list);
    rendered = false;
    renderContinueRow();
  };

  function createContinueCard(p) {
    var div = document.createElement("div");
    div.className = "nf-card vx-continue-card";
    var src = p.poster
      ? p.poster.indexOf("http") === 0
        ? p.poster
        : "https://image.tmdb.org/t/p/w500" + p.poster
      : "";
    var badge =
      (p.type === "tv" || p.type === "serie" ? "S" + (p.season || 1) + " E" + (p.episode || 1) : "Film");
    div.innerHTML =
      (src ? '<img src="' + src + '" alt="" loading="lazy" decoding="async" style="opacity:1;transition:none"/>' : "") +
      '<div class="vx-continue-badge">' +
      badge +
      "</div>" +
      '<div class="nf-progress" style="width:' +
      Math.min(95, p.progress || 10) +
      '%"></div>' +
      '<div class="nf-card-overlay"><div class="nf-card-title">' +
      (p.title || "") +
      "</div></div>";
    div.onclick = function () {
      if (typeof play === "function") {
        play(p.id, p.title, p.type === "tv" || p.type === "serie" ? "tv" : "movie", p.season || 1, p.episode || 1, p.poster || "");
      }
    };
    return div;
  }

  function renderContinueRow() {
    var rows = document.getElementById("nfRows");
    if (!rows) return;
    var items = read();
    var existing = document.getElementById("row-continue");
    if (!items.length) {
      if (existing) existing.remove();
      return;
    }
    if (rendered && existing) return; // no rebuild flash
    if (!existing) {
      existing = document.createElement("div");
      existing.className = "nf-row vx-continue-row";
      existing.id = "row-continue";
      existing.innerHTML =
        '<div class="nf-row-title">▶ Continuer à regarder</div><div class="nf-cards" id="row-continue-cards"></div>';
      rows.insertBefore(existing, rows.firstChild);
    }
    var container = document.getElementById("row-continue-cards");
    if (!container) return;
    container.innerHTML = "";
    items.forEach(function (p) {
      container.appendChild(createContinueCard(p));
    });
    rendered = true;
  }

  function injectStyles() {
    if (document.getElementById("vx-continue-styles")) return;
    var st = document.createElement("style");
    st.id = "vx-continue-styles";
    st.textContent =
      ".vx-continue-row,.vx-continue-row .nf-card{animation:none!important;transform:none!important;opacity:1!important}" +
      ".vx-continue-card img{width:100%;height:100%;object-fit:cover;display:block;opacity:1!important;transition:none!important}" +
      ".vx-continue-badge{position:absolute;top:8px;left:8px;z-index:3;background:rgba(0,0,0,.82);color:#fff;font-size:11px;font-weight:600;padding:3px 8px;border-radius:4px;pointer-events:none}" +
      ".vx-continue-card .nf-progress{position:absolute;left:0;right:0;bottom:0;height:3px;background:#e50914;z-index:4}" +
      ".vx-continue-card .nf-card-overlay{opacity:1;background:linear-gradient(transparent,rgba(0,0,0,.85))}";
    document.head.appendChild(st);
  }

  function boot() {
    injectStyles();
    // one shot after catalog, not a 20-tick loop
    setTimeout(renderContinueRow, 1200);
    setTimeout(renderContinueRow, 3500);
    document.addEventListener("vortex:catalog-ready", function () {
      rendered = false;
      setTimeout(renderContinueRow, 200);
    });
  }

  window.vxRenderContinue = function () {
    rendered = false;
    renderContinueRow();
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
