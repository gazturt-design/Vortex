/** Continue watching — zero flicker (in-place DOM, no img reload) */
(function () {
  var KEY = "vx_continue_v1";
  var lastFp = "";
  var booted = false;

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

  function fingerprint(list) {
    return list
      .map(function (x) {
        return String(x.id) + ":" + (x.episode || 1) + ":" + (x.progress || 0);
      })
      .join("|");
  }

  function posterUrl(p) {
    if (!p || !p.poster) return "";
    return p.poster.indexOf("http") === 0
      ? p.poster
      : "https://image.tmdb.org/t/p/w500" + p.poster;
  }

  function injectStyles() {
    if (document.getElementById("vx-continue-styles")) return;
    var st = document.createElement("style");
    st.id = "vx-continue-styles";
    st.textContent =
      "#row-continue,#row-continue .nf-card,#row-continue .vx-continue-card{" +
      "animation:none!important;transform:none!important;opacity:1!important;transition:none!important}" +
      "#row-continue img,#row-continue-cards img{" +
      "opacity:1!important;transition:none!important;animation:none!important;" +
      "transform:none!important;filter:none!important;will-change:auto!important;" +
      "display:block;width:100%;height:auto;aspect-ratio:2/3;object-fit:cover;background:#1a1a1a}" +
      ".vx-continue-badge{position:absolute;top:8px;left:8px;z-index:3;background:rgba(0,0,0,.82);" +
      "color:#fff;font-size:11px;font-weight:600;padding:3px 8px;border-radius:4px;pointer-events:none}" +
      ".vx-continue-card .nf-progress{position:absolute;left:0;right:0;bottom:0;height:3px;background:#e50914;z-index:4}" +
      ".vx-continue-card .nf-card-overlay{opacity:1;background:linear-gradient(transparent,rgba(0,0,0,.85))}" +
      "#row-history{display:none!important}"; // hide duplicate history row that fights continue
    document.head.appendChild(st);
  }

  function ensureShell() {
    var rows = document.getElementById("nfRows");
    if (!rows) return null;
    var existing = document.getElementById("row-continue");
    if (existing) return existing;
    existing = document.createElement("div");
    existing.className = "nf-row vx-continue-row";
    existing.id = "row-continue";
    existing.innerHTML =
      '<div class="nf-row-title">▶ Continuer à regarder</div><div class="nf-cards" id="row-continue-cards"></div>';
    rows.insertBefore(existing, rows.firstChild);
    return existing;
  }

  function upsertCard(container, p) {
    var id = String(p.id);
    var card = container.querySelector('[data-cid="' + id + '"]');
    var src = posterUrl(p);
    var badge =
      p.type === "tv" || p.type === "serie"
        ? "S" + (p.season || 1) + " E" + (p.episode || 1)
        : "Film";
    var prog = Math.min(95, Number(p.progress) || 10);

    if (!card) {
      card = document.createElement("div");
      card.className = "nf-card vx-continue-card";
      card.setAttribute("data-cid", id);
      card.innerHTML =
        (src
          ? '<img src="' +
            src +
            '" alt="" decoding="async" style="opacity:1;transition:none"/>'
          : "") +
        '<div class="vx-continue-badge">' +
        badge +
        "</div>" +
        '<div class="nf-progress" style="width:' +
        prog +
        '%"></div>' +
        '<div class="nf-card-overlay"><div class="nf-card-title">' +
        (p.title || "") +
        "</div></div>";
      card.onclick = function () {
        if (typeof play === "function") {
          play(
            p.id,
            p.title,
            p.type === "tv" || p.type === "serie" ? "tv" : "movie",
            p.season || 1,
            p.episode || 1,
            p.poster || ""
          );
        }
      };
      container.appendChild(card);
      return card;
    }

    // update in place — never touch img.src if same
    var img = card.querySelector("img");
    if (src && img) {
      if (img.getAttribute("src") !== src) img.setAttribute("src", src);
      img.style.opacity = "1";
    } else if (src && !img) {
      var im = document.createElement("img");
      im.src = src;
      im.alt = "";
      im.decoding = "async";
      im.style.cssText = "opacity:1;transition:none";
      card.insertBefore(im, card.firstChild);
    }
    var b = card.querySelector(".vx-continue-badge");
    if (b) b.textContent = badge;
    var pr = card.querySelector(".nf-progress");
    if (pr) pr.style.width = prog + "%";
    var t = card.querySelector(".nf-card-title");
    if (t && p.title) t.textContent = p.title;
    return card;
  }

  function renderContinueRow(force) {
    injectStyles();
    var items = read();
    var fp = fingerprint(items);
    if (!force && fp === lastFp && document.getElementById("row-continue")) return;

    if (!items.length) {
      var ex = document.getElementById("row-continue");
      if (ex) ex.remove();
      lastFp = "";
      return;
    }

    var shell = ensureShell();
    if (!shell) return;
    var container = document.getElementById("row-continue-cards");
    if (!container) return;

    // remove cards no longer in list
    var keep = {};
    items.forEach(function (p) {
      keep[String(p.id)] = 1;
    });
    Array.prototype.slice.call(container.querySelectorAll("[data-cid]")).forEach(function (el) {
      if (!keep[el.getAttribute("data-cid")]) el.remove();
    });

    // upsert in order
    items.forEach(function (p, i) {
      var card = upsertCard(container, p);
      // keep order without full wipe
      if (container.children[i] !== card) {
        container.insertBefore(card, container.children[i] || null);
      }
    });

    lastFp = fp;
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
    renderContinueRow(true);
  };

  window.vxRenderContinue = function () {
    renderContinueRow(true);
  };

  function boot() {
    if (booted) return;
    booted = true;
    injectStyles();
    // single delayed paint after rows exist
    var n = 0;
    function tryOnce() {
      if (document.getElementById("nfRows")) {
        renderContinueRow(true);
        return;
      }
      if (n++ < 30) setTimeout(tryOnce, 300);
    }
    tryOnce();
    document.addEventListener("vortex:catalog-ready", function () {
      // only if empty or missing — never force rebuild of stable posters
      if (!document.getElementById("row-continue") || !lastFp) renderContinueRow(true);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
