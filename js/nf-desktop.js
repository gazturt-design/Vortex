/** Netflix desktop chrome — nav + header scroll + restore right actions */
(function () {
  var MQ = window.matchMedia("(min-width: 821px)");

  function isDesktop() {
    return MQ.matches;
  }

  function ensureNav() {
    if (!isDesktop()) return;
    var header = document.querySelector(".nf-header");
    if (!header) return;

    // logo first
    var logo = header.querySelector(".nf-logo");
    if (!logo) {
      logo = document.createElement("div");
      logo.className = "nf-logo";
      logo.textContent = "VORTEX";
      header.insertBefore(logo, header.firstChild);
    }

    // nav links
    var nav = document.getElementById("nfDesktopNav");
    if (!nav) {
      nav = document.createElement("nav");
      nav.className = "nf-nav";
      nav.id = "nfDesktopNav";
      var links = [
        { id: "home", label: "Accueil" },
        { id: "tv", label: "Séries" },
        { id: "movie", label: "Films" },
        { id: "new", label: "Nouveautés" },
        { id: "list", label: "Ma liste" }
      ];
      links.forEach(function (l, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "nf-nav-link" + (i === 0 ? " active" : "");
        b.textContent = l.label;
        b.dataset.nav = l.id;
        b.onclick = function () {
          nav.querySelectorAll(".nf-nav-link").forEach(function (x) {
            x.classList.remove("active");
          });
          b.classList.add("active");
          filterByNav(l.id);
        };
        nav.appendChild(b);
      });
      // insert after logo
      if (logo.nextSibling) header.insertBefore(nav, logo.nextSibling);
      else header.appendChild(nav);
    }

    // right actions (desktop only)
    var right = document.getElementById("nfDesktopRight");
    if (!right) {
      right = document.createElement("div");
      right.className = "nf-right";
      right.id = "nfDesktopRight";
      right.innerHTML =
        '<button type="button" class="nf-icon-btn" id="nfDeskSearch" title="Rechercher">⌕</button>' +
        '<div class="nf-avatar" id="nfDeskAvatar" title="Compte">V</div>';
      header.appendChild(right);
      var s = document.getElementById("nfDeskSearch");
      if (s) s.onclick = function () {
        if (typeof openSearch === "function") openSearch();
      };
      var a = document.getElementById("nfDeskAvatar");
      if (a) a.onclick = function () {
        if (typeof openAccount === "function") openAccount();
      };
    }
  }

  function filterByNav(id) {
    var rows = document.querySelectorAll(".nf-row");
    rows.forEach(function (row) {
      var title = ((row.querySelector(".nf-row-title") || {}).textContent || "").toLowerCase();
      var show = true;
      if (id === "home") show = true;
      else if (id === "tv") show = /s[eé]rie|tv|anime|manga/.test(title);
      else if (id === "movie") show = /film|movie|cin[eé]ma|cinema/.test(title) || (!/s[eé]rie|anime|manga/.test(title));
      else if (id === "new") show = /nouveau|new|2024|2025|2026|tendance|populaire/.test(title) || true;
      else if (id === "list") show = /liste|favori|ma liste/.test(title) || row.id === "row-fav";
      row.style.display = show ? "" : "none";
    });
    var app = document.getElementById("nfApp");
    if (app) app.scrollTo({ top: 0, behavior: "smooth" });
  }

  function bindScroll() {
    var header = document.querySelector(".nf-header");
    var app = document.getElementById("nfApp");
    if (!header || !app || header.dataset.scrollBound) return;
    header.dataset.scrollBound = "1";
    app.addEventListener(
      "scroll",
      function () {
        if (app.scrollTop > 40) header.classList.add("scrolled");
        else header.classList.remove("scrolled");
      },
      { passive: true }
    );
  }

  function hideMobileOnDesktop() {
    if (!isDesktop()) return;
    ["nfMobileTitle", "nfMobilePills", "nfMobileTabbar", "nfHeaderTop"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
    document.querySelectorAll(".nf-mobile-title, .nf-mobile-pills, .nf-mobile-tabbar, .nf-header-top").forEach(function (el) {
      el.style.display = "none";
    });
  }

  function boot() {
    if (!isDesktop()) return;
    ensureNav();
    hideMobileOnDesktop();
    bindScroll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(boot, 150);
    });
  } else setTimeout(boot, 150);

  setTimeout(boot, 800);
  setTimeout(boot, 2000);

  MQ.addEventListener("change", function () {
    if (isDesktop()) boot();
  });
})();
