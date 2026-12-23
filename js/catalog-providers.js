/** Rows exclusives Netflix / Prime Video / Disney+ avec logos */
(function () {
  var KEY = "1f54bd990f1cdfb230adb312546d765d";
  var IMG = "https://image.tmdb.org/t/p/w500";
  var REGION = "FR";

  // TMDB watch provider ids
  var PROVIDERS = [
    {
      id: 8,
      key: "netflix",
      title: "Exclusivites Netflix",
      logo:
        '<span class="vx-prov-logo vx-netflix" aria-hidden="true"><svg viewBox="0 0 64 64" width="28" height="28"><rect width="64" height="64" rx="8" fill="#000"/><path d="M18 12h10l12 28V12h10v40H40L28 24v28H18V12z" fill="#E50914"/></svg></span>',
    },
    {
      id: 119,
      key: "prime",
      title: "Exclusivites Prime Video",
      logo:
        '<span class="vx-prov-logo vx-prime" aria-hidden="true"><svg viewBox="0 0 64 64" width="28" height="28"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a9fff"/><stop offset="100%" stop-color="#0066c0"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#pg)"/><text x="32" y="30" text-anchor="middle" fill="#fff" font-size="14" font-weight="700" font-family="Arial,sans-serif">prime</text><text x="32" y="46" text-anchor="middle" fill="#fff" font-size="12" font-weight="600" font-family="Arial,sans-serif">video</text></svg></span>',
    },
    {
      id: 337,
      key: "disney",
      title: "Exclusivites Disney+",
      logo:
        '<span class="vx-prov-logo vx-disney" aria-hidden="true"><svg viewBox="0 0 64 64" width="28" height="28"><rect width="64" height="64" rx="12" fill="#0a1a2f"/><path d="M8 38c8-14 20-22 32-22 6 0 12 2 16 6-10 2-18 8-22 18-6-4-14-4-26-2z" fill="none" stroke="#fff" stroke-width="2.2"/><text x="32" y="44" text-anchor="middle" fill="#fff" font-size="11" font-weight="600" font-family="Georgia,serif">Disney+</text></svg></span>',
    },
  ];

  // pinned exclusives (fallbacks if discover is thin)
  var PINNED = {
    netflix: [
      { id: 94605, type: "tv" }, // Arcane
      { id: 66732, type: "tv" }, // Stranger Things
      { id: 93405, type: "tv" }, // Squid Game
      { id: 100088, type: "tv" }, // The Witcher
      { id: 1396, type: "tv" }, // Breaking Bad (also on NF in some regions)
      { id: 82856, type: "tv" }, // The Mandalorian is Disney - skip
      { id: 119051, type: "tv" }, // Wednesday
      { id: 1429, type: "tv" }, // Attack on Titan often on NF
      { id: 60625, type: "tv" }, // Rick and Morty
      { id: 87108, type: "tv" }, // Chernobyl
      { id: 95557, type: "tv" }, // Invincible
      { id: 200709, type: "tv" }, // Weak Hero
      { id: 110492, type: "tv" }, // Peaky Blinders
      { id: 71446, type: "tv" }, // La Casa de Papel
      { id: 63174, type: "tv" }, // Lucifer
      { id: 1668, type: "tv" }, // Friends
      { id: 1399, type: "tv" }, // GoT
      { id: 85271, type: "tv" }, // WandaVision - disney
      { id: 97546, type: "movie" }, // Extraction-ish
      { id: 324857, type: "movie" }, // Spider-Verse often multi
      { id: 569094, type: "movie" }, // Spider-Verse 2
      { id: 76600, type: "movie" }, // Avatar multi
      { id: 438631, type: "movie" }, // Dune multi
      { id: 157336, type: "movie" }, // Interstellar
    ],
    prime: [
      { id: 76479, type: "tv" }, // The Boys
      { id: 94954, type: "tv" }, // Reacher
      { id: 1431, type: "tv" }, // Gen V related
      { id: 125925, type: "tv" }, // Fallout
      { id: 87739, type: "tv" }, // The Marvelous Mrs Maisel
      { id: 48866, type: "tv" }, // The Expanse
      { id: 18165, type: "tv" }, // The Man in the High Castle
      { id: 73340, type: "tv" }, // Jack Ryan
      { id: 79460, type: "tv" }, // Upload
      { id: 108978, type: "tv" }, // The Rings of Power
      { id: 1425, type: "tv" }, // Mirzapur-ish regional
      { id: 60574, type: "tv" }, // Peacock-ish skip
      { id: 46648, type: "movie" }, // Famous movies on Prime catalog
      { id: 24428, type: "movie" }, // Avengers multi
      { id: 299536, type: "movie" },
      { id: 299534, type: "movie" },
      { id: 118340, type: "movie" },
      { id: 315635, type: "movie" },
      { id: 497698, type: "movie" },
      { id: 505642, type: "movie" },
    ],
    disney: [
      { id: 82856, type: "tv" }, // The Mandalorian
      { id: 85271, type: "tv" }, // WandaVision
      { id: 88396, type: "tv" }, // Loki
      { id: 91363, type: "tv" }, // What If
      { id: 92749, type: "tv" }, // Andor
      { id: 114472, type: "tv" }, // Ahsoka
      { id: 84958, type: "tv" }, // Hawkeye
      { id: 92782, type: "tv" }, // Ms Marvel
      { id: 122226, type: "tv" }, // Percy Jackson
      { id: 456, type: "tv" }, // The Simpsons
      { id: 1402, type: "tv" }, // The Walking Dead multi
      { id: 57243, type: "tv" }, // Doctor Who multi
      { id: 330457, type: "movie" }, // Frozen II
      { id: 420808, type: "movie" }, // Peter Pan & Wendy / disney films
      { id: 508947, type: "movie" }, // Turning Red
      { id: 438631, type: "movie" },
      { id: 76600, type: "movie" },
      { id: 447277, type: "movie" }, // The Little Mermaid
      { id: 616037, type: "movie" }, // Thor Love and Thunder
      { id: 505642, type: "movie" }, // Wakanda Forever
      { id: 640146, type: "movie" }, // Ant-Man Quantumania
      { id: 447365, type: "movie" }, // Guardians 3
      { id: 823464, type: "movie" }, // Godzilla x Kong multi
    ],
  };

  function css() {
    if (document.getElementById("vxProvCss")) return;
    var s = document.createElement("style");
    s.id = "vxProvCss";
    s.textContent =
      ".vx-prov-row .nf-row-title{display:flex;align-items:center;gap:10px;font-size:1.1rem}" +
      ".vx-prov-logo{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}" +
      ".vx-prov-logo svg{display:block;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.4)}" +
      ".vx-prov-badge{font-size:.65rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.7;margin-left:4px}" +
      ".vx-netflix svg{outline:1px solid rgba(229,9,20,.35)}" +
      ".vx-prime svg{outline:1px solid rgba(26,159,255,.35)}" +
      ".vx-disney svg{outline:1px solid rgba(255,255,255,.15)}";
    document.head.appendChild(s);
  }

  function tmdb(path) {
    return fetch("https://api.themoviedb.org/3" + path + (path.indexOf("?") >= 0 ? "&" : "?") + "api_key=" + KEY + "&language=fr-FR")
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .catch(function () {
        return null;
      });
  }

  function card(m, type) {
    var div = document.createElement("div");
    div.className = "nf-card";
    var title = m.title || m.name || "";
    var poster = m.poster_path ? IMG + m.poster_path : "";
    div.innerHTML =
      (poster
        ? '<img src="' + poster + '" alt="" loading="lazy" decoding="async" style="opacity:1;transition:none"/>'
        : "") +
      '<div class="nf-card-overlay"><div class="nf-card-title">' +
      title +
      "</div></div>";
    div.onclick = function () {
      if (typeof play === "function") play(m.id, title, type || m.media_type || "movie", 1, 1, m.poster_path || "");
    };
    return div;
  }

  function ensureRow(prov) {
    var rows = document.getElementById("nfRows");
    if (!rows) return null;
    var id = "row-prov-" + prov.key;
    var existing = document.getElementById(id);
    if (existing) return existing;
    var row = document.createElement("div");
    row.className = "nf-row vx-prov-row";
    row.id = id;
    row.innerHTML =
      '<div class="nf-row-title">' +
      prov.logo +
      "<span>" +
      prov.title +
      '</span><span class="vx-prov-badge">Exclusif</span></div>' +
      '<div class="nf-cards" id="' +
      id +
      '-cards"></div>';
    // insert near top after continue if present
    var cont = document.getElementById("row-continue");
    if (cont && cont.nextSibling) rows.insertBefore(row, cont.nextSibling);
    else if (rows.firstChild) rows.insertBefore(row, rows.firstChild.nextSibling);
    else rows.appendChild(row);
    return row;
  }

  async function fillProvider(prov) {
    var row = ensureRow(prov);
    if (!row) return;
    var box = document.getElementById("row-prov-" + prov.key + "-cards");
    if (!box || box.dataset.filled === "1") return;

    var seen = {};
    var items = [];

    // discover TV + movie with provider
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
        "&with_watch_monetization_types=flatrate&page=2",
    ];

    for (var i = 0; i < paths.length; i++) {
      var data = await tmdb(paths[i]);
      if (!data || !data.results) continue;
      data.results.forEach(function (m) {
        if (!m.poster_path || seen[m.id]) return;
        if (m.adult) return;
        seen[m.id] = 1;
        var type = paths[i].indexOf("/tv") >= 0 ? "tv" : "movie";
        items.push({ m: m, type: type });
      });
    }

    // pinned extras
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
    function waitRows() {
      if (document.getElementById("nfRows")) {
        PROVIDERS.forEach(function (p) {
          fillProvider(p);
        });
        return;
      }
      if (tries++ < 40) setTimeout(waitRows, 300);
    }
    waitRows();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () {
    setTimeout(boot, 900);
  });
  else setTimeout(boot, 900);
})();
