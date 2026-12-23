/** Rows exclusives — logos utilisateur exacts (JPEG) */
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
    { id: 8, key: "netflix", title: "Exclusivites Netflix", file: "assets/logos/netflix.b64", cls: "vx-netflix", w: 36, h: 36 },
    { id: 119, key: "prime", title: "Exclusivites Prime Video", file: "assets/logos/prime.b64", cls: "vx-prime", w: 36, h: 36 },
    { id: 337, key: "disney", title: "Exclusivites Disney+", file: "assets/logos/disney.b64", cls: "vx-disney", w: 56, h: 28 }
  ];

  var PINNED = {
    netflix: [{ id: 94605, type: "tv" }, { id: 66732, type: "tv" }, { id: 93405, type: "tv" }, { id: 119051, type: "tv" }, { id: 60625, type: "tv" }, { id: 200709, type: "tv" }, { id: 71446, type: "tv" }, { id: 1396, type: "tv" }, { id: 569094, type: "movie" }],
    prime: [{ id: 76479, type: "tv" }, { id: 94954, type: "tv" }, { id: 125925, type: "tv" }, { id: 87739, type: "tv" }, { id: 73340, type: "tv" }, { id: 108978, type: "tv" }, { id: 24428, type: "movie" }, { id: 299536, type: "movie" }],
    disney: [{ id: 82856, type: "tv" }, { id: 85271, type: "tv" }, { id: 88396, type: "tv" }, { id: 92749, type: "tv" }, { id: 114472, type: "tv" }, { id: 330457, type: "movie" }, { id: 508947, type: "movie" }, { id: 447365, type: "movie" }]
  };

  function css() {
    if (document.getElementById("vxProvCss")) return;
    var s = document.createElement("style");
    s.id = "vxProvCss";
    s.textContent =
      ".vx-prov-row .nf-row-title{display:flex;align-items:center;gap:10px;font-size:1.05rem;font-weight:700}" +
      ".vx-prov-logo{display:inline-flex;line-height:0}" +
      ".vx-prov-logo img{display:block;border-radius:10px;object-fit:cover;box-shadow:0 2px 12px rgba(0,0,0,.5);background:#111}" +
      ".vx-netflix img{width:36px;height:36px;border-radius:8px}" +
      ".vx-prime img{width:36px;height:36px;border-radius:10px}" +
      ".vx-disney img{width:56px;height:28px;object-fit:contain;background:#0a1a2f;border-radius:8px}" +
      ".vx-prov-badge{font-size:.62rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.65;margin-left:2px}";
    document.head.appendChild(s);
  }

  function tmdb(path) {
    return fetch("https://api.themoviedb.org/3" + path + (path.indexOf("?") >= 0 ? "&" : "?") + "api_key=" + KEY + "&language=fr-FR")
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function loadLogo(file) {
    return fetch(BASE + file + "?v=20261223d")
      .then(function (r) { return r.ok ? r.text() : ""; })
      .then(function (b64) {
        b64 = (b64 || "").trim();
        return b64 ? "data:image/jpeg;base64," + b64 : "";
      })
      .catch(function () { return ""; });
  }

  function card(m, type) {
    var div = document.createElement("div");
    div.className = "nf-card";
    var title = m.title || m.name || "";
    var poster = m.poster_path ? IMG + m.poster_path : "";
    div.innerHTML =
      (poster ? '<img src="' + poster + '" alt="" loading="lazy" decoding="async" style="opacity:1;transition:none"/>' : "") +
      '<div class="nf-card-overlay"><div class="nf-card-title">' + title + "</div></div>";
    div.onclick = function () {
      if (typeof play === "function") play(m.id, title, type || "movie", 1, 1, m.poster_path || "");
    };
    return div;
  }

  function ensureRow(prov, logoHtml) {
    var rows = document.getElementById("nfRows");
    if (!rows) return null;
    var id = "row-prov-" + prov.key;
    var existing = document.getElementById(id);
    if (existing) {
      var t = existing.querySelector(".nf-row-title");
      if (t && logoHtml && !t.querySelector("img")) t.insertAdjacentHTML("afterbegin", logoHtml);
      return existing;
    }
    var row = document.createElement("div");
    row.className = "nf-row vx-prov-row";
    row.id = id;
    row.innerHTML =
      '<div class="nf-row-title">' +
      (logoHtml || "") +
      "<span>" +
      prov.title +
      '</span><span class="vx-prov-badge">Exclusif</span></div>' +
      '<div class="nf-cards" id="' +
      id +
      '-cards"></div>';
    var cont = document.getElementById("row-continue");
    if (cont && cont.nextSibling) rows.insertBefore(row, cont.nextSibling);
    else if (rows.children.length > 1) rows.insertBefore(row, rows.children[1]);
    else rows.appendChild(row);
    return row;
  }

  async function fill(prov, src) {
    var logoHtml = src
      ? '<span class="vx-prov-logo ' + prov.cls + '"><img src="' + src + '" alt="" width="' + prov.w + '" height="' + prov.h + '"/></span>'
      : "";
    ensureRow(prov, logoHtml);
    var box = document.getElementById("row-prov-" + prov.key + "-cards");
    if (!box || box.dataset.filled === "1") return;
    var seen = {}, items = [];
    var paths = [
      "/discover/tv?sort_by=popularity.desc&with_watch_providers=" + prov.id + "&watch_region=" + REGION + "&with_watch_monetization_types=flatrate&page=1",
      "/discover/movie?sort_by=popularity.desc&with_watch_providers=" + prov.id + "&watch_region=" + REGION + "&with_watch_monetization_types=flatrate&page=1",
      "/discover/tv?sort_by=popularity.desc&with_watch_providers=" + prov.id + "&watch_region=" + REGION + "&with_watch_monetization_types=flatrate&page=2",
      "/discover/movie?sort_by=popularity.desc&with_watch_providers=" + prov.id + "&watch_region=" + REGION + "&with_watch_monetization_types=flatrate&page=2"
    ];
    for (var i = 0; i < paths.length; i++) {
      var data = await tmdb(paths[i]);
      if (!data || !data.results) continue;
      var type = paths[i].indexOf("/tv") >= 0 ? "tv" : "movie";
      data.results.forEach(function (m) {
        if (!m.poster_path || seen[m.id] || m.adult) return;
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
    items.slice(0, 36).forEach(function (it) {
      box.appendChild(card(it.m, it.type));
    });
    box.dataset.filled = "1";
  }

  async function boot() {
    css();
    var tries = 0;
    while (!document.getElementById("nfRows") && tries++ < 40) {
      await new Promise(function (r) { setTimeout(r, 250); });
    }
    for (var i = 0; i < PROVIDERS.length; i++) {
      var prov = PROVIDERS[i];
      var src = await loadLogo(prov.file);
      await fill(prov, src);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 800); });
  else setTimeout(boot, 800);
})();
