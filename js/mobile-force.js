/** Nuclear mobile UX — stable posters + working tabs */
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
      ".vx-group-nav,#vxGroupNav,.vx-chip,.vx-genre-bar,.vx-mood-bar,.vx-dur-bar," +
      ".grouped-pills,#vxGroupPills,.nf-group-bar{display:none!important;height:0!important;overflow:hidden!important;margin:0!important;padding:0!important}" +
      ".nf-header .nf-right,.nf-header .nf-icon-btn,.nf-header .nf-avatar,#mnBtn{display:none!important}" +
      ".nf-mobile-tabbar{position:fixed!important;left:0!important;right:0!important;bottom:0!important;z-index:99999!important;display:flex!important;background:rgba(0,0,0,.97)!important;border-top:1px solid rgba(255,255,255,.12)!important;padding:6px 0 calc(10px + env(safe-area-inset-bottom))!important;pointer-events:auto!important}" +
      ".nf-tab{flex:1;background:none;border:none;color:#8b8b8b;font-size:.62rem;font-weight:600;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 2px;pointer-events:auto!important;-webkit-tap-highlight-color:transparent}" +
      ".nf-tab.active{color:#fff}" +
      ".nf-tab .ico{font-size:1.15rem;line-height:1}" +
      ".nf-app{padding-bottom:82px!important}" +
      /* POSTER STABILITY — no fade, no re-anim */
      ".nf-card,.nf-card *,.nf-cards,.nf-row,.nf-row *{animation:none!important}" +
      ".nf-card img,.nf-top-img,img[src*='tmdb']{opacity:1!important;transition:none!important;animation:none!important;transform:none!important;filter:none!important;will-change:auto!important}" +
      ".nf-card{transition:none!important;transform:none!important;opacity:1!important}" +
      ".nf-card-overlay{opacity:1!important;transition:none!important}" +
      "a[href*='Episode'],.lecture-episodes{display:none!important}" +
      ".vx-resume-fab,#vxResumeFab{bottom:90px!important;z-index:900!important}" +
      ".nf-hero-layer,.nf-hero-layer *{animation:none!important}" +
      ".nf-hero-layer{transition:opacity 1.2s ease!important}" +
      "}";
    document.head.appendChild(s);
  }

  function killChips() {
    if (!PHONE()) return;
    document.querySelectorAll(".vx-group-nav,#vxGroupNav,.vx-chip,.vx-genre-bar,.vx-mood-bar,.vx-dur-bar,.grouped-pills,#vxGroupPills").forEach(function (el) {
      el.remove();
    });
  }

  function rowKind(row) {
    var t = ((row.querySelector(".nf-row-title") || {}).textContent || "").toLowerCase();
    if (/continuer|continue|ma liste|favori|file d'attente|attente|historique/.test(t)) return "list";
    if (/anime|manga|japonais|vortex anime|animation/.test(t)) return "anime";
    if (/serie|series|\btv\b|drame|crime|comed|rick|morty|breaking|boys|office|spongebob|culte/.test(t) && !/film/.test(t)) return "tv";
    if (/film|cinema|affiche|prochain|box-office|action|aventure|horreur|science|fantasy|spider|venom|dune/.test(t)) return "movie";
    if (/top 10|tendance|nouveau|populaire|vedette/.test(t)) return "hot";
    return "other";
  }

  function applyTab(tab) {
    document.querySelectorAll(".nf-row").forEach(function (row) {
      var k = rowKind(row);
      var show = true;
      if (tab === "tv") show = k === "tv" || k === "anime" || k === "hot" || k === "list";
      if (tab === "movie") show = k === "movie" || k === "hot" || k === "list";
      if (tab === "new") show = k === "hot" || k === "movie" || k === "tv";
      if (tab === "list") show = k === "list";
      if (tab === "home") show = true;
      row.style.display = show ? "" : "none";
    });
    var hero = document.querySelector(".nf-hero");
    if (hero) hero.style.display = tab === "list" ? "none" : "";
  }

  function buildTabbar() {
    if (!PHONE()) {
      var hide = document.getElementById("nfMobileTabbar");
      if (hide) hide.style.display = "none";
      return;
    }
    var existing = document.getElementById("nfMobileTabbar");
    if (existing && existing.dataset.locked === "1") {
      // already built once — do not rebuild (prevents flicker)
      return;
    }
    document.querySelectorAll(".nf-mobile-tabbar,#nfMobileTabbar").forEach(function (el) {
      el.remove();
    });
    var bar = document.createElement("nav");
    bar.className = "nf-mobile-tabbar";
    bar.id = "nfMobileTabbar";
    bar.dataset.locked = "1";
    bar.innerHTML =
      '<button type="button" class="nf-tab active" data-tab="home"><span class="ico">⌂</span>Accueil</button>' +
      '<button type="button" class="nf-tab" data-tab="tv"><span class="ico">▤</span>Series</button>' +
      '<button type="button" class="nf-tab" data-tab="movie"><span class="ico">▣</span>Films</button>' +
      '<button type="button" class="nf-tab" data-tab="new"><span class="ico">✦</span>Nouvelle</button>' +
      '<button type="button" class="nf-tab" data-tab="list"><span class="ico">♡</span>Ma liste</button>';
    document.body.appendChild(bar);

    bar.addEventListener(
      "click",
      function (e) {
        var t = e.target.closest(".nf-tab");
        if (!t) return;
        e.preventDefault();
        e.stopPropagation();
        bar.querySelectorAll(".nf-tab").forEach(function (x) {
          x.classList.remove("active");
        });
        t.classList.add("active");
        var tab = t.getAttribute("data-tab");
        var title = document.getElementById("nfMobileTitle");
        var labels = { home: "Accueil", tv: "Series", movie: "Films", new: "Nouvelle", list: "Ma liste" };
        if (title) title.innerHTML = '<span class="n-mark">V</span><span>' + (labels[tab] || "Accueil") + "</span>";
        applyTab(tab);
        var app = document.getElementById("nfApp");
        if (app) app.scrollTo({ top: 0, behavior: "smooth" });
        try {
          if (typeof closeSearch === "function") closeSearch();
        } catch (err) {}
      },
      true
    );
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
      [
        { label: "Tout", tab: "home" },
        { label: "Series", tab: "tv" },
        { label: "Films", tab: "movie" },
        { label: "Anime", tab: "anime" },
      ].forEach(function (item, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "nf-mobile-pill" + (i === 0 ? " active" : "");
        b.textContent = item.label;
        b.onclick = function (e) {
          e.preventDefault();
          pills.querySelectorAll(".nf-mobile-pill").forEach(function (x) {
            x.classList.remove("active");
          });
          b.classList.add("active");
          if (item.tab === "anime") {
            document.querySelectorAll(".nf-row").forEach(function (row) {
              row.style.display = rowKind(row) === "anime" || rowKind(row) === "list" ? "" : "none";
            });
          } else {
            applyTab(item.tab);
          }
        };
        pills.appendChild(b);
      });
      header.appendChild(pills);
    }
  }

  function stabilizePosters() {
    document.querySelectorAll(".nf-card img, .nf-top-img").forEach(function (img) {
      img.style.opacity = "1";
      img.style.transition = "none";
      img.style.animation = "none";
      if (!img.dataset.stable) {
        img.dataset.stable = "1";
        img.onerror = function () {
          this.style.opacity = "1";
          this.style.background = "#222";
        };
      }
    });
  }

  function run() {
    css();
    killChips();
    ensureHeader();
    buildTabbar();
    stabilizePosters();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  setTimeout(run, 600);
  setTimeout(function () {
    css();
    killChips();
    stabilizePosters();
  }, 2000);

  // do NOT rebuild tabbar on mutations — only kill chips / stabilize imgs
  var obs = new MutationObserver(function () {
    if (!PHONE()) return;
    killChips();
  });
  if (document.body) obs.observe(document.body, { childList: true, subtree: true });
  else
    document.addEventListener("DOMContentLoaded", function () {
      obs.observe(document.body, { childList: true, subtree: true });
    });
})();
