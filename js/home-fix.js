/** Home fix — carrousel hero + rangées visibles */
(function () {
  var KEY = "1f54bd990f1cdfb230adb312546d765d";
  var IMG = "https://image.tmdb.org/t/p/w1280";
  var POSTER = "https://image.tmdb.org/t/p/w500";
  var SLIDE_MS = 10000;
  var slides = [];
  var idx = 0;
  var timer = null;

  function css() {
    if (document.getElementById("vxHomeFixCss")) return;
    var s = document.createElement("style");
    s.id = "vxHomeFixCss";
    s.textContent =
      ".nf-hero{position:relative!important;overflow:hidden!important;" +
      "background-color:#111!important;background-size:cover!important;" +
      "background-position:center 20%!important;min-height:58vh!important}" +
      ".nf-hero-layer{position:absolute!important;inset:0!important;" +
      "background-size:cover!important;background-position:center 20%!important;" +
      "opacity:0!important;transition:opacity 1s ease!important;z-index:0!important;" +
      "pointer-events:none!important;transform:none!important;animation:none!important}" +
      ".nf-hero-layer.active{opacity:1!important;z-index:1!important}" +
      ".nf-hero-veil{position:absolute;inset:0;z-index:2;pointer-events:none;" +
      "background:linear-gradient(0deg,#141414 0%,transparent 40%)," +
      "linear-gradient(90deg,rgba(0,0,0,.85) 0%,rgba(0,0,0,.2) 55%,transparent 100%)}" +
      ".nf-hero-content{position:relative!important;z-index:4!important}" +
      ".nf-hero-progress{position:absolute;left:12px;right:12px;bottom:10px;height:3px;" +
      "background:rgba(255,255,255,.15);border-radius:2px;z-index:5;overflow:hidden}" +
      ".nf-hero-progress>i{display:block;height:100%;width:0;background:#e50914;border-radius:2px}" +
      /* rows always visible on home */
      "#nfRows{display:block!important;padding-bottom:100px!important;position:relative;z-index:5}" +
      "#nfRows .nf-row{display:block!important;margin:12px 0!important}" +
      "#nfRows .nf-cards{display:flex!important;gap:8px;overflow-x:auto;" +
      "padding:0 12px 8px;-webkit-overflow-scrolling:touch;scrollbar-width:none}" +
      "#nfRows .nf-card{flex:0 0 auto;width:110px;position:relative}" +
      "#nfRows .nf-card img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:4px;display:block;opacity:1!important}" +
      /* provider bar above continue, no overlap */
      "#vxProvBar{position:relative;z-index:6;padding:8px 12px!important}" +
      "#row-continue{clear:both;margin-top:8px!important}" +
      ".vx-prov-bar + #nfRows, #nfRows{margin-top:0}";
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

  function ensureHeroDom() {
    var hero = document.querySelector(".nf-hero");
    if (!hero) return null;
    if (!hero.querySelector(".nf-hero-layer")) {
      for (var i = 0; i < 2; i++) {
        var l = document.createElement("div");
        l.className = "nf-hero-layer" + (i === 0 ? " active" : "");
        hero.insertBefore(l, hero.firstChild);
      }
    }
    if (!hero.querySelector(".nf-hero-veil")) {
      var v = document.createElement("div");
      v.className = "nf-hero-veil";
      hero.appendChild(v);
    }
    if (!hero.querySelector(".nf-hero-progress")) {
      var p = document.createElement("div");
      p.className = "nf-hero-progress";
      p.innerHTML = "<i></i>";
      hero.appendChild(p);
    }
    return hero;
  }

  function showSlide(n) {
    if (!slides.length) return;
    idx = ((n % slides.length) + slides.length) % slides.length;
    var s = slides[idx];
    var hero = ensureHeroDom();
    if (!hero) return;
    var layers = hero.querySelectorAll(".nf-hero-layer");
    if (layers.length < 2) return;

    var active = 0;
    for (var i = 0; i < layers.length; i++) {
      if (layers[i].classList.contains("active")) active = i;
    }
    var next = layers[(active + 1) % layers.length];
    var prev = layers[active];

    // fallback solid bg on hero itself
    hero.style.backgroundImage = "url('" + s.backdrop + "')";

    next.style.backgroundImage = "url('" + s.backdrop + "')";
    if (prev) prev.classList.remove("active");
    next.classList.add("active");

    var content = hero.querySelector(".nf-hero-content");
    if (content) {
      var h1 = content.querySelector("h1");
      var p = content.querySelector("p");
      if (h1) h1.textContent = s.title;
      if (p) p.textContent = s.overview || "";
      var playBtn = content.querySelector(".nf-btn-play");
      if (playBtn) {
        playBtn.onclick = function () {
          if (typeof window.play === "function")
            window.play(s.id, s.title, s.type, 1, 1, s.poster || "");
        };
      }
      var infoBtn = content.querySelector(".nf-btn-info");
      if (infoBtn) {
        infoBtn.onclick = function () {
          if (typeof window.openDetails === "function") window.openDetails(s.id, s.type);
        };
      }
    }

    var bar = hero.querySelector(".nf-hero-progress > i");
    if (bar) {
      bar.style.transition = "none";
      bar.style.width = "0%";
      void bar.offsetWidth;
      bar.style.transition = "width " + SLIDE_MS + "ms linear";
      bar.style.width = "100%";
    }
  }

  function startCarousel() {
    if (!slides.length) return;
    showSlide(0);
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      showSlide(idx + 1);
    }, SLIDE_MS);
  }

  async function loadHero() {
    css();
    ensureHeroDom();
    var seen = {};
    var out = [];
    var pins = [
      { id: 200709, type: "tv" },
      { id: 1396, type: "tv" },
      { id: 66732, type: "tv" },
      { id: 94605, type: "tv" },
      { id: 100088, type: "tv" },
      { id: 76600, type: "movie" },
      { id: 569094, type: "movie" },
      { id: 299536, type: "movie" }
    ];
    for (var i = 0; i < pins.length; i++) {
      var d = await tmdb("/" + pins[i].type + "/" + pins[i].id);
      if (!d || !d.backdrop_path || seen[d.id]) continue;
      seen[d.id] = 1;
      out.push({
        id: d.id,
        title: d.title || d.name,
        overview: (d.overview || "").slice(0, 140),
        backdrop: IMG + d.backdrop_path,
        poster: d.poster_path || "",
        type: pins[i].type
      });
    }
    var trend = await tmdb("/trending/all/week");
    if (trend && trend.results) {
      trend.results.forEach(function (m) {
        if (!m.backdrop_path || m.adult || seen[m.id]) return;
        if (m.original_language === "ja" && m.genre_ids && m.genre_ids.indexOf(16) >= 0) return;
        seen[m.id] = 1;
        out.push({
          id: m.id,
          title: m.title || m.name,
          overview: (m.overview || "").slice(0, 140),
          backdrop: IMG + m.backdrop_path,
          poster: m.poster_path || "",
          type: m.media_type === "tv" ? "tv" : "movie"
        });
      });
    }
    slides = out.slice(0, 12);
    if (slides.length) startCarousel();
  }

  function ensureCatalogRows() {
    var rows = document.getElementById("nfRows");
    if (!rows) return;
    // unhide anything mobile-force may have hidden on home
    rows.style.display = "block";
    rows.querySelectorAll(".nf-row").forEach(function (r) {
      if (r.getAttribute("data-vx-hidden") === "anime") return;
      r.style.display = "";
    });
    // if almost empty, rebuild minimal rows from TMDB
    var cards = rows.querySelectorAll(".nf-card, .nf-card-top");
    if (cards.length >= 8) return;
    loadFallbackRows();
  }

  async function loadFallbackRows() {
    var host = document.getElementById("nfRows");
    if (!host) return;
    if (host.querySelector("[data-vx-fallback]")) return;

    var blocks = [
      { title: "Tendances", path: "/trending/all/week" },
      { title: "Films populaires", path: "/movie/popular" },
      { title: "Series populaires", path: "/tv/popular" },
      { title: "Mieux notes", path: "/movie/top_rated" },
      { title: "Series du moment", path: "/tv/on_the_air" }
    ];

    for (var b = 0; b < blocks.length; b++) {
      var block = blocks[b];
      var data = await tmdb(block.path);
      if (!data || !data.results) continue;
      var row = document.createElement("div");
      row.className = "nf-row";
      row.setAttribute("data-vx-fallback", "1");
      var cards = document.createElement("div");
      cards.className = "nf-cards";
      row.innerHTML = '<div class="nf-row-title">' + block.title + "</div>";
      row.appendChild(cards);
      data.results.forEach(function (m) {
        if (!m.poster_path || m.adult) return;
        var type = m.media_type === "tv" || m.first_air_date ? "tv" : "movie";
        if (block.path.indexOf("/tv") >= 0) type = "tv";
        if (block.path.indexOf("/movie") >= 0) type = "movie";
        var card = document.createElement("div");
        card.className = "nf-card";
        card.setAttribute("data-id", String(m.id));
        card.setAttribute("data-type", type);
        card.innerHTML =
          '<img src="' +
          POSTER +
          m.poster_path +
          '" alt="" loading="lazy"/>' +
          '<div class="nf-card-overlay"><div class="nf-card-title">' +
          (m.title || m.name || "") +
          "</div></div>";
        card.onclick = function () {
          if (typeof window.openDetails === "function") openDetails(m.id, type);
          else if (typeof window.play === "function")
            play(m.id, m.title || m.name, type, 1, 1, m.poster_path);
        };
        cards.appendChild(card);
      });
      if (cards.children.length) host.appendChild(row);
    }
  }

  function boot() {
    css();
    loadHero();
    ensureCatalogRows();
    // retry after catalog scripts finish
    setTimeout(ensureCatalogRows, 2000);
    setTimeout(ensureCatalogRows, 5000);
    setTimeout(loadHero, 1500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 800);
})();
