/** Nuclear mobile UX force — last script wins */
(function () {
  var PHONE = function () {
    return window.matchMedia("(max-width:820px)").matches;
  };

  function css() {
    if (document.getElementById("vxMobileForceCss")) return;
    var s = document.createElement("style");
    s.id = "vxMobileForceCss";
    s.textContent =
      "@media (max-width:820px){" +
      /* kill every competing chrome */
      ".vx-group-nav,#vxGroupNav,.vx-chip,.vx-genre-bar,.vx-mood-bar,.vx-dur-bar," +
      ".grouped-pills,#vxGroupPills,.nf-group-bar{display:none!important;height:0!important;overflow:hidden!important;margin:0!important;padding:0!important}" +
      ".nf-header .nf-right,.nf-header .nf-icon-btn,.nf-header .nf-avatar,#mnBtn{display:none!important}" +
      /* tabbar lock */
      ".nf-mobile-tabbar{position:fixed!important;left:0!important;right:0!important;bottom:0!important;z-index:9999!important;display:flex!important;background:rgba(0,0,0,.96)!important;border-top:1px solid rgba(255,255,255,.1)!important;padding:6px 0 calc(8px + env(safe-area-inset-bottom))!important}" +
      ".nf-tab{flex:1;background:none;border:none;color:#777;font-size:.62rem;font-weight:600;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px}" +
      ".nf-tab.active{color:#fff}" +
      ".nf-tab .ico{font-size:1.1rem;line-height:1}" +
      ".nf-app{padding-bottom:78px!important}" +
      /* hide broken labels */
      "a[href*='Episode'],.lecture-episodes,span.lecture-episodes{display:none!important}" +
      /* resume fab above tabbar */
      ".vx-resume-fab,#vxResumeFab,[class*='resume']{bottom:84px!important;z-index:900!important}" +
      /* hero meta clean */
      ".nf-hero-content .nf-hero-meta{letter-spacing:.02em;opacity:.9;font-size:.8rem}" +
      "}";
    document.head.appendChild(s);
  }

  function killChips() {
    if (!PHONE()) return;
    document.querySelectorAll(".vx-group-nav,#vxGroupNav,.vx-chip,.vx-genre-bar,.vx-mood-bar,.vx-dur-bar,.grouped-pills,#vxGroupPills").forEach(function (el) {
      el.remove();
    });
  }

  function cleanBrokenText() {
    if (!PHONE()) return;
    // remove literal "LectureEpisodes" text nodes / blue links
    document.querySelectorAll("a, span, div, button").forEach(function (el) {
      var t = (el.textContent || "").trim();
      if (t === "LectureEpisodes" || t === "LectureEpisodes ") el.remove();
      if (/^LectureEpisodes$/i.test(t)) el.remove();
    });
  }

  function buildTabbar() {
    if (!PHONE()) {
      var hide = document.getElementById("nfMobileTabbar");
      if (hide) hide.style.display = "none";
      return;
    }
    // remove ALL existing tabbars then rebuild one
    document.querySelectorAll(".nf-mobile-tabbar,#nfMobileTabbar").forEach(function (el) {
      el.remove();
    });
    var bar = document.createElement("nav");
    bar.className = "nf-mobile-tabbar";
    bar.id = "nfMobileTabbar";
    bar.innerHTML =
      '<button type="button" class="nf-tab active" data-tab="home"><span class="ico">⌂</span>Accueil</button>' +
      '<button type="button" class="nf-tab" data-tab="tv"><span class="ico">▤</span>Series</button>' +
      '<button type="button" class="nf-tab" data-tab="movie"><span class="ico">▣</span>Films</button>' +
      '<button type="button" class="nf-tab" data-tab="new"><span class="ico">✦</span>Nouvelle</button>' +
      '<button type="button" class="nf-tab" data-tab="list"><span class="ico">♡</span>Ma liste</button>';
    document.body.appendChild(bar);

    bar.addEventListener("click", function (e) {
      var t = e.target.closest(".nf-tab");
      if (!t) return;
      bar.querySelectorAll(".nf-tab").forEach(function (x) {
        x.classList.remove("active");
      });
      t.classList.add("active");
      var tab = t.getAttribute("data-tab");
      var title = document.getElementById("nfMobileTitle");
      var labels = { home: "Accueil", tv: "Series", movie: "Films", new: "Nouvelle", list: "Ma liste" };
      if (title) title.innerHTML = '<span class="n-mark">V</span><span>' + (labels[tab] || "Accueil") + "</span>";

      document.querySelectorAll(".nf-row").forEach(function (row) {
        var rt = ((row.querySelector(".nf-row-title") || {}).textContent || "").toLowerCase();
        var show = true;
        if (tab === "tv") show = /serie|series|tv|anime|drame|crime|comed/.test(rt);
        if (tab === "movie") show = /film|movie|cinema|action|aventure|horreur|science|affiche|prochain/.test(rt) || (!/serie|anime|manga|continuer/.test(rt) && row.id !== "row-fav");
        if (tab === "new") show = /nouveau|tendance|top 10|populaire|vedette|affiche|prochain/.test(rt);
        if (tab === "list") show = /ma liste|favori|continuer|continue|file d'attente|attente/.test(rt);
        if (tab === "home") show = true;
        row.style.display = show ? "" : "none";
      });

      var app = document.getElementById("nfApp");
      if (app) app.scrollTo({ top: 0, behavior: "smooth" });
      if (typeof closeSearch === "function") {
        try {
          closeSearch();
        } catch (err) {}
      }
    });
  }

  function ensureHeader() {
    if (!PHONE()) return;
    var header = document.querySelector(".nf-header");
    if (!header) return;
    if (!document.getElementById("nfMobileTitle")) {
      var top = document.createElement("div");
      top.className = "nf-header-top";
      top.id = "nfHeaderTop";
      top.innerHTML = '<div class="nf-mobile-title" id="nfMobileTitle"><span class="n-mark">V</span><span>Accueil</span></div>';
      header.insertBefore(top, header.firstChild);
    }
    if (!document.getElementById("nfMobilePills")) {
      var pills = document.createElement("div");
      pills.className = "nf-mobile-pills";
      pills.id = "nfMobilePills";
      ["Tout", "Series", "Films", "Anime"].forEach(function (label, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "nf-mobile-pill" + (i === 0 ? " active" : "");
        b.textContent = label;
        b.onclick = function () {
          pills.querySelectorAll(".nf-mobile-pill").forEach(function (x) {
            x.classList.remove("active");
          });
          b.classList.add("active");
          var map = { Tout: "home", Series: "tv", Films: "movie", Anime: "anime" };
          var tab = map[label] || "home";
          document.querySelectorAll(".nf-row").forEach(function (row) {
            var rt = ((row.querySelector(".nf-row-title") || {}).textContent || "").toLowerCase();
            var show = true;
            if (tab === "tv") show = /serie|series|tv|drame/.test(rt);
            if (tab === "movie") show = /film|cinema|affiche|action/.test(rt) || !/serie|anime|manga/.test(rt);
            if (tab === "anime") show = /anime|manga|japonais/.test(rt);
            row.style.display = show ? "" : "none";
          });
        };
        pills.appendChild(b);
      });
      header.appendChild(pills);
    }
  }

  function fixHeroMeta() {
    var content = document.querySelector(".nf-hero-content");
    if (!content) return;
    // fix concatenated 2008Série9.0 style text if present as free text
    content.querySelectorAll("p, span, div").forEach(function (el) {
      if (el.children && el.children.length) return;
      var t = el.textContent || "";
      if (/\d{4}S[eé]rie\d/.test(t)) {
        el.textContent = t.replace(/(\d{4})S[eé]rie(\d+(?:\.\d+)?)/, "$1 · Série · $2");
      }
    });
  }

  function run() {
    css();
    killChips();
    ensureHeader();
    buildTabbar();
    cleanBrokenText();
    fixHeroMeta();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  setTimeout(run, 400);
  setTimeout(run, 1200);
  setTimeout(run, 3000);

  // keep killing chips that other scripts re-inject
  var obs = new MutationObserver(function () {
    if (!PHONE()) return;
    killChips();
    cleanBrokenText();
  });
  if (document.body) obs.observe(document.body, { childList: true, subtree: true });
  else document.addEventListener("DOMContentLoaded", function () {
    obs.observe(document.body, { childList: true, subtree: true });
  });
})();
