/** Netflix mobile — bottom tabs + simple filters */
(function () {
  var isPhone = function () {
    return window.matchMedia("(max-width:820px)").matches;
  };

  function ensureHeader() {
    if (!isPhone()) return;
    var header = document.querySelector(".nf-header");
    if (!header) return;

    if (!document.getElementById("nfMobileTitle")) {
      var top = document.createElement("div");
      top.className = "nf-header-top";
      top.id = "nfHeaderTop";
      var title = document.createElement("div");
      title.className = "nf-mobile-title";
      title.id = "nfMobileTitle";
      title.innerHTML = '<span class="n-mark">V</span><span>Accueil</span>';
      top.appendChild(title);
      header.insertBefore(top, header.firstChild);
    }

    // hide clutter
    header.querySelectorAll(".nf-right, .nf-icon-btn, .nf-avatar, #mnBtn").forEach(function (el) {
      el.style.display = "none";
    });

    if (!document.getElementById("nfMobilePills")) {
      var pills = document.createElement("div");
      pills.className = "nf-mobile-pills";
      pills.id = "nfMobilePills";
      [
        { id: "all", label: "Tout" },
        { id: "tv", label: "Series" },
        { id: "movie", label: "Films" },
        { id: "anime", label: "Anime" }
      ].forEach(function (it) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "nf-mobile-pill" + (it.id === "all" ? " active" : "");
        b.textContent = it.label;
        b.dataset.filter = it.id;
        b.onclick = function () {
          pills.querySelectorAll(".nf-mobile-pill").forEach(function (x) {
            x.classList.remove("active");
          });
          b.classList.add("active");
          applyFilter(it.id);
        };
        pills.appendChild(b);
      });
      header.appendChild(pills);
    }
  }

  function applyFilter(f) {
    document.querySelectorAll(".nf-row").forEach(function (row) {
      var title = ((row.querySelector(".nf-row-title") || {}).textContent || "").toLowerCase();
      var show = true;
      if (f === "tv") show = /serie|series|tv|drame|comedie|crime|thriller/.test(title) && !/film/.test(title);
      if (f === "movie") show = /film|movie|cinema|action|aventure|horreur|science/.test(title) || (!/serie|anime|manga/.test(title) && row.id !== "row-fav");
      if (f === "anime") show = /anime|manga|japonais|japan/.test(title);
      if (f === "list") show = /ma liste|favori|continuer|continue/.test(title);
      if (f === "new") show = /nouveau|tendance|top 10|populaire|vedette/.test(title);
      if (f === "all") show = true;
      row.style.display = show ? "" : "none";
    });
    var app = document.getElementById("nfApp");
    if (app) app.scrollTo({ top: 0, behavior: "smooth" });
  }

  function ensureTabbar() {
    if (!isPhone()) {
      var old = document.getElementById("nfMobileTabbar");
      if (old) old.style.display = "none";
      return;
    }
    var bar = document.getElementById("nfMobileTabbar");
    if (!bar) {
      bar = document.createElement("nav");
      bar.className = "nf-mobile-tabbar";
      bar.id = "nfMobileTabbar";
      document.body.appendChild(bar);
    }
    bar.style.display = "flex";
    bar.innerHTML =
      '<button type="button" class="nf-tab active" data-tab="home" aria-label="Accueil">' +
      '<span class="ico">⌂</span><span>Accueil</span></button>' +
      '<button type="button" class="nf-tab" data-tab="tv" aria-label="Series">' +
      '<span class="ico">▤</span><span>Series</span></button>' +
      '<button type="button" class="nf-tab" data-tab="movie" aria-label="Films">' +
      '<span class="ico">▣</span><span>Films</span></button>' +
      '<button type="button" class="nf-tab" data-tab="new" aria-label="Nouvelle">' +
      '<span class="ico">✦</span><span>Nouvelle</span></button>' +
      '<button type="button" class="nf-tab" data-tab="list" aria-label="Ma liste">' +
      '<span class="ico">♡</span><span>Ma liste</span></button>';

    bar.onclick = function (e) {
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

      if (typeof closeSearch === "function") {
        try {
          closeSearch();
        } catch (err) {}
      }

      if (tab === "home") {
        applyFilter("all");
        document.querySelectorAll(".nf-mobile-pill").forEach(function (p, i) {
          p.classList.toggle("active", i === 0);
        });
      } else if (tab === "tv") {
        applyFilter("tv");
      } else if (tab === "movie") {
        applyFilter("movie");
      } else if (tab === "new") {
        applyFilter("new");
      } else if (tab === "list") {
        applyFilter("list");
        // open account if no list content
        var any = false;
        document.querySelectorAll(".nf-row").forEach(function (r) {
          if (r.style.display !== "none") any = true;
        });
        if (!any && typeof openAccount === "function") {
          try {
            openAccount();
          } catch (err) {}
        }
      }
    };
  }

  function heroSimplify() {
    if (!isPhone()) return;
    var content = document.querySelector(".nf-hero-content");
    if (!content) return;
    var p = content.querySelector("p");
    if (p) {
      p.style.display = "-webkit-box";
      p.style.webkitLineClamp = "3";
      p.style.webkitBoxOrient = "vertical";
      p.style.overflow = "hidden";
    }
    var info = content.querySelector(".nf-btn-info");
    if (info) info.textContent = "+ Ma liste";
    var play = content.querySelector(".nf-btn-play");
    if (play) play.textContent = "Lecture";
  }

  function padBottom() {
    if (!isPhone()) return;
    var app = document.getElementById("nfApp");
    if (app) app.style.paddingBottom = "72px";
  }

  function boot() {
    ensureHeader();
    ensureTabbar();
    heroSimplify();
    padBottom();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 500);
  setTimeout(boot, 2000);
  window.addEventListener("resize", function () {
    setTimeout(boot, 100);
  });
})();
