/** Mobile Netflix tabs: Accueil · Recherche · Prochainement · Plus */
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
      ".nf-tab{flex:1;background:none;border:none;color:#8b8b8b;font-size:.58rem;font-weight:600;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 2px;pointer-events:auto!important;-webkit-tap-highlight-color:transparent}" +
      ".nf-tab.active{color:#fff}" +
      ".nf-tab .ico{font-size:1.2rem;line-height:1}" +
      ".nf-app{padding-bottom:82px!important}" +
      ".nf-card img,.nf-top-img,img[src*='tmdb']{opacity:1!important;transition:none!important;animation:none!important}" +
      ".nf-card{transition:none!important;transform:none!important;opacity:1!important;animation:none!important}" +
      ".nf-card-overlay{opacity:1!important}" +
      ".vx-resume-fab,#vxResumeFab{bottom:90px!important;z-index:900!important}" +
      /* hero keeps opacity crossfade only */
      ".nf-hero-layer{animation:none!important;transform:none!important}" +
      ".nf-hero-content{z-index:2}" +
      "}" +
      /* Plus panel */
      "#vxPlusPanel{position:fixed;inset:0;z-index:100000;background:#0b0b0b;display:none;flex-direction:column;overflow:auto;padding:0 0 90px}" +
      "#vxPlusPanel.open{display:flex}" +
      "#vxPlusPanel .pp-head{padding:18px 18px 10px;display:flex;align-items:center;justify-content:space-between}" +
      "#vxPlusPanel .pp-head h2{margin:0;font-size:1.35rem;font-weight:800;color:#fff}" +
      "#vxPlusPanel .pp-close{background:none;border:none;color:#aaa;font-size:1.4rem;padding:8px}" +
      "#vxPlusPanel .pp-user{margin:8px 18px 18px;padding:14px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);display:flex;gap:12px;align-items:center}" +
      "#vxPlusPanel .pp-avatar{width:48px;height:48px;border-radius:6px;background:#e50914;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff}" +
      "#vxPlusPanel .pp-name{font-weight:700;color:#fff}" +
      "#vxPlusPanel .pp-sub{font-size:.75rem;color:#999}" +
      "#vxPlusPanel .pp-section{margin:8px 0 4px;padding:0 18px;font-size:.7rem;color:#888;text-transform:uppercase;letter-spacing:.06em}" +
      "#vxPlusPanel .pp-item{display:flex;align-items:center;gap:12px;padding:14px 18px;color:#eee;font-size:.95rem;border:none;background:none;width:100%;text-align:left;-webkit-tap-highlight-color:transparent}" +
      "#vxPlusPanel .pp-item:active{background:rgba(255,255,255,.06)}" +
      "#vxPlusPanel .pp-item .pi{width:28px;text-align:center;opacity:.9}" +
      "#vxPlusPanel .pp-item .chev{margin-left:auto;color:#666}" +
      "#vxPlusPanel .pp-switch{margin-left:auto;width:42px;height:24px;border-radius:999px;background:#333;position:relative}" +
      "#vxPlusPanel .pp-switch.on{background:#e50914}" +
      "#vxPlusPanel .pp-switch i{position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s}" +
      "#vxPlusPanel .pp-switch.on i{transform:translateX(18px)}";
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
    if (/prochain|bientot|coming|affiche|nouveau|nouveaute/.test(t)) return "soon";
    if (/anime|manga|japonais|vortex anime/.test(t)) return "anime";
    if (/serie|series|\btv\b|drame|crime|comed|rick|morty|breaking|boys|culte/.test(t) && !/film/.test(t)) return "tv";
    if (/film|cinema|box-office|action|aventure|horreur|science|fantasy|spider|venom|dune/.test(t)) return "movie";
    if (/top 10|tendance|populaire|vedette/.test(t)) return "hot";
    return "other";
  }

  function applyTab(tab) {
    var panel = document.getElementById("vxPlusPanel");
    if (panel) panel.classList.remove("open");

    if (tab === "search") {
      try {
        if (typeof openSearch === "function") openSearch();
        else {
          var ov = document.getElementById("searchOverlay");
          if (ov) {
            ov.classList.add("active");
            ov.style.display = "block";
            var inp = document.getElementById("searchInput");
            if (inp) setTimeout(function () { inp.focus(); }, 100);
          }
        }
      } catch (e) {}
      return;
    }

    if (tab === "plus") {
      if (typeof window.vxOpenPlus === "function") window.vxOpenPlus();
      return;
    }

    // home / soon — close search
    try {
      if (typeof closeSearch === "function") closeSearch();
      var sov = document.getElementById("searchOverlay");
      if (sov) {
        sov.classList.remove("active");
        sov.style.display = "";
      }
    } catch (e) {}

    document.querySelectorAll(".nf-row").forEach(function (row) {
      var k = rowKind(row);
      var show = true;
      if (tab === "soon") show = k === "soon" || k === "hot" || /nouveau|tendance|prochain|affiche/.test(((row.querySelector(".nf-row-title") || {}).textContent || "").toLowerCase());
      if (tab === "home") show = true;
      row.style.display = show ? "" : "none";
    });
    var hero = document.querySelector(".nf-hero");
    if (hero) hero.style.display = tab === "home" ? "" : tab === "soon" ? "none" : "";
    var app = document.getElementById("nfApp");
    if (app) app.scrollTo({ top: 0, behavior: "smooth" });
  }

  function buildTabbar() {
    if (!PHONE()) {
      var hide = document.getElementById("nfMobileTabbar");
      if (hide) hide.style.display = "none";
      return;
    }
    var existing = document.getElementById("nfMobileTabbar");
    if (existing && existing.dataset.locked === "2") return;

    document.querySelectorAll(".nf-mobile-tabbar,#nfMobileTabbar").forEach(function (el) {
      el.remove();
    });
    var bar = document.createElement("nav");
    bar.className = "nf-mobile-tabbar";
    bar.id = "nfMobileTabbar";
    bar.dataset.locked = "2";
    bar.innerHTML =
      '<button type="button" class="nf-tab active" data-tab="home"><span class="ico">⌂</span>Accueil</button>' +
      '<button type="button" class="nf-tab" data-tab="search"><span class="ico">⌕</span>Recherche</button>' +
      '<button type="button" class="nf-tab" data-tab="soon"><span class="ico">◌</span>Prochainement</button>' +
      '<button type="button" class="nf-tab" data-tab="plus"><span class="ico">☰</span>Plus</button>';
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
        var labels = { home: "Accueil", search: "Recherche", soon: "Prochainement", plus: "Plus" };
        if (title) title.innerHTML = '<span class="n-mark">V</span><span>' + (labels[tab] || "Accueil") + "</span>";
        applyTab(tab);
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
    // simple pills under title
    if (!document.getElementById("nfMobilePills")) {
      var pills = document.createElement("div");
      pills.className = "nf-mobile-pills";
      pills.id = "nfMobilePills";
      ["Tout", "Series", "Films"].forEach(function (label, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "nf-mobile-pill" + (i === 0 ? " active" : "");
        b.textContent = label;
        b.onclick = function (e) {
          e.preventDefault();
          pills.querySelectorAll(".nf-mobile-pill").forEach(function (x) {
            x.classList.remove("active");
          });
          b.classList.add("active");
          document.querySelectorAll(".nf-row").forEach(function (row) {
            var k = rowKind(row);
            var show = true;
            if (label === "Series") show = k === "tv" || k === "anime" || k === "list" || k === "hot";
            if (label === "Films") show = k === "movie" || k === "list" || k === "hot";
            row.style.display = show ? "" : "none";
          });
        };
        pills.appendChild(b);
      });
      header.appendChild(pills);
    }
  }

  function run() {
    css();
    killChips();
    ensureHeader();
    buildTabbar();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  setTimeout(run, 500);
  setTimeout(function () {
    css();
    killChips();
  }, 2000);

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
