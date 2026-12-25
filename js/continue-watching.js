/** Continue watching — zero flicker, stable posters */
(function () {
  var KEY = "vx_continue_v1";
  var lastFp = "";

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 24))); } catch (e) {}
  }
  function fingerprint(list) {
    return list.map(function (x) { return String(x.id) + ":" + (x.episode || 1) + ":" + (x.progress || 0); }).join("|");
  }
  function posterUrl(p) {
    if (!p || !p.poster) return "";
    return p.poster.indexOf("http") === 0 ? p.poster : "https://image.tmdb.org/t/p/w500" + p.poster;
  }

  function injectStyles() {
    if (document.getElementById("vx-continue-styles")) return;
    var st = document.createElement("style");
    st.id = "vx-continue-styles";
    st.textContent = `
      #row-continue{order:-100!important;display:block!important}
      #row-continue .nf-card,#row-continue .vx-continue-card{
        animation:none!important;transform:none!important;opacity:1!important;
        will-change:auto!important;contain:strict;
      }
      #row-continue img{
        opacity:1!important;transition:none!important;animation:none!important;
        transform:none!important;filter:none!important;will-change:auto!important;
        display:block;width:100%;height:auto;aspect-ratio:2/3;object-fit:cover;
        background:#111;pointer-events:none;
      }
      .vx-continue-badge{position:absolute;top:8px;left:8px;z-index:3;background:rgba(0,0,0,.82);
        color:#fff;font-size:11px;font-weight:600;padding:3px 8px;border-radius:4px;pointer-events:none}
      .vx-continue-card{position:relative;flex:0 0 auto;width:110px;cursor:pointer}
      .vx-continue-card .nf-progress{position:absolute;left:0;right:0;bottom:0;height:3px;background:#e50914;z-index:4}
      #row-history{display:none!important}
      .nf-app{-webkit-overflow-scrolling:touch;overscroll-behavior:contain;}
    `;
    document.head.appendChild(st);
  }

  function pinFirst() {
    var rows = document.getElementById("nfRows");
    var row = document.getElementById("row-continue");
    if (!rows || !row) return;
    if (rows.firstElementChild !== row) rows.insertBefore(row, rows.firstChild);
  }

  function ensureShell() {
    var rows = document.getElementById("nfRows");
    if (!rows) return null;
    var existing = document.getElementById("row-continue");
    if (!existing) {
      existing = document.createElement("div");
      existing.className = "nf-row vx-continue-row";
      existing.id = "row-continue";
      existing.innerHTML = '<div class="nf-row-title">▶ Continuer à regarder</div><div class="nf-cards" id="row-continue-cards"></div>';
      rows.insertBefore(existing, rows.firstChild);
    }
    pinFirst();
    return existing;
  }

  function upsertCard(container, p) {
    var id = String(p.id);
    var card = container.querySelector('[data-cid="' + id + '"]');
    var src = posterUrl(p);
    var badge = (p.type === "tv" || p.type === "serie") ? "S" + (p.season || 1) + " E" + (p.episode || 1) : "Film";
    var prog = Math.min(95, Number(p.progress) || 10);

    if (!card) {
      card = document.createElement("div");
      card.className = "nf-card vx-continue-card";
      card.setAttribute("data-cid", id);
      card.innerHTML = (src ? '<img src="' + src + '" alt="" decoding="async" loading="lazy" />' : '') +
        '<div class="vx-continue-badge">' + badge + '</div>' +
        '<div class="nf-progress" style="width:' + prog + '%"></div>' +
        '<div class="nf-card-overlay"><div class="nf-card-title">' + (p.title || "") + '</div></div>';
      card.onclick = function () {
        if (typeof window.play === "function") {
          window.play(p.id, p.title, (p.type === "tv" || p.type === "serie") ? "tv" : "movie", p.season || 1, p.episode || 1, p.poster || "");
        }
      };
      container.appendChild(card);
      return card;
    }

    var img = card.querySelector("img");
    if (src && img && img.getAttribute("src") !== src) img.setAttribute("src", src);
    var badgeEl = card.querySelector(".vx-continue-badge");
    if (badgeEl) badgeEl.textContent = badge;
    var bar = card.querySelector(".nf-progress");
    if (bar) bar.style.width = prog + "%";
    var title = card.querySelector(".nf-card-title");
    if (title) title.textContent = p.title || "";
    return card;
  }

  function render() {
    injectStyles();
    var shell = ensureShell();
    if (!shell) return;
    var list = read();
    var fp = fingerprint(list);
    var container = document.getElementById("row-continue-cards");
    if (!container) return;

    if (!list.length) {
      shell.style.display = "none";
      lastFp = "";
      return;
    }
    shell.style.display = "";
    pinFirst();

    if (fp === lastFp) {
      list.forEach(function (p) {
        var card = container.querySelector('[data-cid="' + String(p.id) + '"]');
        if (!card) return;
        var bar = card.querySelector(".nf-progress");
        if (bar) bar.style.width = Math.min(95, Number(p.progress) || 10) + "%";
      });
      return;
    }
    lastFp = fp;

    var keep = {};
    list.forEach(function (p) {
      keep[String(p.id)] = 1;
      upsertCard(container, p);
    });
    [].slice.call(container.children).forEach(function (c) {
      var id = c.getAttribute("data-cid");
      if (!keep[id]) c.remove();
    });
    list.forEach(function (p) {
      var c = container.querySelector('[data-cid="' + String(p.id) + '"]');
      if (c) container.appendChild(c);
    });
    pinFirst();
  }

  function trackFromPlayer() {
    try {
      var cp = window.currentPlayer;
      if (!cp || !cp.id) return;
      var list = read().filter(function (x) { return String(x.id) !== String(cp.id); });
      list.unshift({
        id: cp.id, title: cp.title || "", type: cp.type || "movie",
        season: cp.season || 1, episode: cp.episode || 1, poster: cp.poster || "",
        progress: Math.min(90, (Number(cp.progress) || 8) + 4), ts: Date.now()
      });
      write(list);
      lastFp = "";
      render();
    } catch (e) {}
  }

  function hookPlay() {
    if (typeof window.play !== "function" || window.play.__vxContinue) return;
    var orig = window.play;
    window.play = function () {
      var r = orig.apply(this, arguments);
      setTimeout(trackFromPlayer, 400);
      return r;
    };
    window.play.__vxContinue = true;
  }

  function boot() {
    injectStyles();
    render();
    hookPlay();
    pinFirst();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 600);
  setTimeout(function () { hookPlay(); render(); }, 2000);
})();