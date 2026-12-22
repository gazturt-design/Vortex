/** Netflix mobile — header pills only; tabbar owned by mobile-force */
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
        { id: "anime", label: "Anime" },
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
      if (f === "new") show = /nouveau|tendance|top 10|populaire|vedette|affiche|prochain/.test(title);
      row.style.display = show ? "" : "none";
    });
  }

  // tabbar is owned by mobile-force.js — do not rebuild here
  function ensureTabbar() {
    if (!isPhone()) {
      var old = document.getElementById("nfMobileTabbar");
      if (old) old.style.display = "none";
    }
  }

  function boot() {
    ensureHeader();
    ensureTabbar();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 400);
})();
