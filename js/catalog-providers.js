/** Logos = boutons → sheet exclusivites (clic lecture fiable) */
(function () {
  var KEY = "1f54bd990f1cdfb230adb312546d765d";
  var IMG = "https://image.tmdb.org/t/p/w500";
  var REGION = "FR";
  var BASE = (function () {
    try {
      var s = document.querySelector('script[src*="catalog-providers"]');
      if (s && s.src) return s.src.replace(/js\/catalog-providers\.js.*/, "");
    } catch (e) {}
    return "/";
  })();

  var PROVIDERS = [
    { id: 8, key: "netflix", title: "Exclusivites Netflix", file: "assets/logos/netflix.b64", cls: "vx-netflix", w: 44, h: 44 },
    { id: 119, key: "prime", title: "Exclusivites Prime Video", file: "assets/logos/prime.b64", cls: "vx-prime", w: 44, h: 44 },
    { id: 337, key: "disney", title: "Exclusivites Disney+", file: "assets/logos/disney.b64", cls: "vx-disney", w: 72, h: 36 }
  ];

  var PINNED = {
    netflix: [
      { id: 94605, type: "tv" }, { id: 66732, type: "tv" }, { id: 93405, type: "tv" },
      { id: 119051, type: "tv" }, { id: 71446, type: "tv" }, { id: 1396, type: "tv" },
      { id: 200709, type: "tv" }, { id: 569094, type: "movie" }, { id: 324857, type: "movie" }
    ],
    prime: [
      { id: 76479, type: "tv" }, { id: 94954, type: "tv" }, { id: 125925, type: "tv" },
      { id: 87739, type: "tv" }, { id: 108978, type: "tv" }, { id: 24428, type: "movie" },
      { id: 299536, type: "movie" }, { id: 118340, type: "movie" }
    ],
    disney: [
      { id: 82856, type: "tv" }, { id: 85271, type: "tv" }, { id: 88396, type: "tv" },
      { id: 92749, type: "tv" }, { id: 114472, type: "tv" }, { id: 330457, type: "movie" },
      { id: 508947, type: "movie" }, { id: 447365, type: "movie" }, { id: 76600, type: "movie" }
    ]
  };

  var cache = {};
  var logos = {};

  function css() {
    if (document.getElementById("vxProvCss")) return;
    var s = document.createElement("style");
    s.id = "vxProvCss";
    s.textContent =
      "#row-prov-netflix,#row-prov-prime,#row-prov-disney{display:none!important}" +
      ".vx-prov-bar{display:flex;gap:12px;align-items:center;padding:12px 14px 6px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}" +
      ".vx-prov-bar::-webkit-scrollbar{display:none}" +
      ".vx-prov-btn{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:6px;" +
      "background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:14px;" +
      "padding:10px 14px;cursor:pointer;min-width:88px;transition:transform .15s ease,background .2s;pointer-events:auto}" +
      ".vx-prov-btn:active{transform:scale(.96)}" +
      ".vx-prov-btn img{display:block;border-radius:10px;object-fit:cover;background:#111;box-shadow:0 2px 10px rgba(0,0,0,.45);pointer-events:none}" +
      ".vx-prov-btn .vx-prov-label{font-size:.68rem;font-weight:700;color:#ddd}" +
      ".vx-prov-sheet{position:fixed;inset:0;z-index:9200;background:rgba(0,0,0,.72);display:none;align-items:flex-end;justify-content:center}" +
      ".vx-prov-sheet.open{display:flex}" +
      ".vx-prov-panel{width:100%;max-width:720px;max-height:82vh;background:#141414;border-radius:18px 18px 0 0;" +
      "padding:16px 14px calc(20px + env(safe-area-inset-bottom));overflow:auto;" +
      "transform:translateY(24px);opacity:0;transition:transform .28s ease,opacity .28s;pointer-events:auto}" +
      ".vx-prov-sheet.open .vx-prov-panel{transform:translateY(0);opacity:1}" +
      ".vx-prov-panel-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}" +
      ".vx-prov-panel-head h3{margin:0;font-size:1.1rem;display:flex;align-items:center;gap:10px;color:#fff}" +
      ".vx-prov-close{background:rgba(255,255,255,.1);border:none;color:#fff;border-radius:999px;width:36px;height:36px;font-size:1.1rem;cursor:pointer}" +
      ".vx-prov-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px}" +
      ".vx-prov-grid .vx-ex-card{position:relative;border-radius:8px;overflow:hidden;cursor:pointer;background:#1a1a1a;" +
      "pointer-events:auto!important;-webkit-tap-highlight-color:transparent;touch-action:manipulation}" +
      ".vx-prov-grid .vx-ex-card img{width:100%;aspect-ratio:2/3;object-fit:cover;display:block;opacity:1!important;pointer-events:none}" +
      ".vx-prov-grid .vx-ex-title{position:absolute;left:0;right:0;bottom:0;padding:8px 6px;font-size:.7rem;color:#fff;" +
      "background:linear-gradient(transparent,rgba(0,0,0,.9));pointer-events:none}" +
      ".vx-prov-loading{color:#888;padding:24px;text-align:center}" +
      /* player above sheet */
      ".player-overlay,.player-overlay.active{z-index:9600!important}";
    document.head.appendChild(s);
  }

  function tmdb(path) {
    return fetch(
      "https://api.themoviedb.org/3" +
        path +
        (path.indexOf("?") >= 0 ? "&" : "?") +
        "api_key=" +
        KEY +
        "&language=fr-FR"
    )
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .catch(function () {
        return null;
      });
  }

  function loadLogo(file) {
    return fetch(BASE + file + "?v=20261223g")
      .then(function (r) {
        return r.ok ? r.text() : "";
      })
      .then(function (b64) {
        b64 = (b64 || "").trim();
        return b64 ? "data:image/jpeg;base64," + b64 : "";
      })
      .catch(function () {
        return "";
      });
  }

  function launchTitle(id, title, type, poster) {
    id = Number(id);
    type = type === "tv" ? "tv" : "movie";
    closeSheet();
    // slight delay so sheet unmounts before player
    setTimeout(function () {
      try {
        if (typeof window.play === "function") {
          window.play(id, title, type, 1, 1, poster || "");
          return;
        }
      } catch (e) {}
      try {
        if (typeof window.openDetails === "function") {
          window.openDetails(id, type);
        }
      } catch (e2) {}
    }, 180);
  }

  function card(m, type) {
    var div = document.createElement("div");
    div.className = "vx-ex-card";
    div.setAttribute("role", "button");
    div.tabIndex = 0;
    var title = m.title || m.name || "Titre";
    var poster = m.poster_path || "";
    var src = poster ? IMG + poster : "";
    div.innerHTML =
      (src ? '<img src="' + src + '" alt="" loading="lazy" decoding="async"/>' : "") +
      '<div class="vx-ex-title">' +
      title +
      "</div>";
    function go(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      launchTitle(m.id, title, type || "movie", poster);
    }
    div.addEventListener("click", go, true);
    div.addEventListener(
      "touchend",
      function (e) {
        e.preventDefault();
        go(e);
      },
      { passive: false }
    );
    return div;
  }

  async function loadItems(prov) {
    if (cache[prov.key]) return cache[prov.key];
    var seen = {};
    var items = [];
    var paths = [
      "/discover/tv?sort_by=popularity.desc&with_watch_providers=" +
        prov.id +
        "&watch_region=" +
        REGION +
        "&with_watch_monetization_types=flatrate&page=1",
      "/discover/movie?sort_by=popularity.desc&with_watch_providers=" +
        prov.id +
        "&watch_region=" +
        REGION +
        "&with_watch_monetization_types=flatrate&page=1",
      "/discover/tv?sort_by=popularity.desc&with_watch_providers=" +
        prov.id +
        "&watch_region=" +
        REGION +
        "&with_watch_monetization_types=flatrate&page=2",
      "/discover/movie?sort_by=popularity.desc&with_watch_providers=" +
        prov.id +
        "&watch_region=" +
        REGION +
        "&with_watch_monetization_types=flatrate&page=2"
    ];
    for (var i = 0; i < paths.length; i++) {
      var data = await tmdb(paths[i]);
      if (!data || !data.results) continue;
      var type = paths[i].indexOf("/tv") >= 0 ? "tv" : "movie";
      data.results.forEach(function (m) {
        if (!m.poster_path || seen[m.id] || m.adult) return;
        // skip pure anime in exclusives focus
        if (m.original_language === "ja" && m.genre_ids && m.genre_ids.indexOf(16) >= 0) return;
        seen[m.id] = 1;
        items.push({ m: m, type: type });
      });
    }
    var pins = PINNED[prov.key] || [];
    for (var j = 0; j < pins.length; j++) {
      var pin = pins[j];
      if (seen[pin.id]) continue;
      var detail = await tmdb("/" + pin.type + "/" + pin.id);
      if (!detail || !detail.poster_path || detail.adult) continue;
      seen[pin.id] = 1;
      items.push({ m: detail, type: pin.type });
    }
    cache[prov.key] = items.slice(0, 36);
    return cache[prov.key];
  }

  function ensureSheet() {
    var el = document.getElementById("vxProvSheet");
    if (el) return el;
    el = document.createElement("div");
    el.id = "vxProvSheet";
    el.className = "vx-prov-sheet";
    el.innerHTML =
      '<div class="vx-prov-panel" role="dialog">' +
      '<div class="vx-prov-panel-head"><h3 id="vxProvSheetTitle">Exclusivites</h3>' +
      '<button type="button" class="vx-prov-close" id="vxProvClose" aria-label="Fermer">✕</button></div>' +
      '<div id="vxProvSheetBody" class="vx-prov-grid"></div></div>';
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      if (e.target === el) closeSheet();
    });
    document.getElementById("vxProvClose").onclick = closeSheet;
    return el;
  }

  function closeSheet() {
    var el = document.getElementById("vxProvSheet");
    if (el) el.classList.remove("open");
  }

  async function openProvider(prov) {
    var sheet = ensureSheet();
    var title = document.getElementById("vxProvSheetTitle");
    var body = document.getElementById("vxProvSheetBody");
    var logo = logos[prov.key] || "";
    title.innerHTML =
      (logo
        ? '<img src="' +
          logo +
          '" alt="" width="' +
          (prov.key === "disney" ? 56 : 32) +
          '" height="' +
          (prov.key === "disney" ? 28 : 32) +
          '"/>'
        : "") +
      "<span>" +
      prov.title +
      "</span>";
    body.innerHTML = '<div class="vx-prov-loading">Chargement…</div>';
    sheet.classList.add("open");
    var items = await loadItems(prov);
    body.innerHTML = "";
    if (!items.length) {
      body.innerHTML = '<div class="vx-prov-loading">Aucun titre pour le moment.</div>';
      return;
    }
    items.forEach(function (it) {
      body.appendChild(card(it.m, it.type));
    });
  }

  function ensureBar() {
    if (document.getElementById("vxProvBar")) return document.getElementById("vxProvBar");
    var bar = document.createElement("div");
    bar.id = "vxProvBar";
    bar.className = "vx-prov-bar";
    var rows = document.getElementById("nfRows");
    if (rows && rows.parentNode) rows.parentNode.insertBefore(bar, rows);
    else (document.getElementById("nfApp") || document.body).appendChild(bar);
    return bar;
  }

  async function boot() {
    css();
    var tries = 0;
    while (!document.getElementById("nfRows") && tries++ < 40) {
      await new Promise(function (r) {
        setTimeout(r, 250);
      });
    }
    ["row-prov-netflix", "row-prov-prime", "row-prov-disney"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.remove();
    });

    var bar = ensureBar();
    bar.innerHTML = "";
    for (var i = 0; i < PROVIDERS.length; i++) {
      var prov = PROVIDERS[i];
      var src = await loadLogo(prov.file);
      logos[prov.key] = src;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vx-prov-btn " + prov.cls;
      btn.innerHTML =
        (src
          ? '<img src="' + src + '" alt="" width="' + prov.w + '" height="' + prov.h + '"/>'
          : "") +
        '<span class="vx-prov-label">' +
        (prov.key === "netflix" ? "Netflix" : prov.key === "prime" ? "Prime" : "Disney+") +
        "</span>";
      (function (p) {
        btn.onclick = function () {
          openProvider(p);
        };
      })(prov);
      bar.appendChild(btn);
    }
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(boot, 700);
    });
  else setTimeout(boot, 700);
})();
