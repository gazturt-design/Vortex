/** Interface groupee — desktop only (mobile uses nf-mobile tabs) */
(function () {
  if (window.matchMedia("(max-width:820px)").matches) return;

  var KEY = "1f54bd990f1cdfb230adb312546d765d";
  var IMG = "https://image.tmdb.org/t/p/w500";
  var RICK = { id: 60625, type: "tv", title: "Rick et Morty" };

  var FILTERS = [
    { id: "all", label: "Tout", match: null },
    { id: "you", label: "Pour toi", match: /ma liste|continuer|top 10|tendance|favoris/i },
    { id: "series", label: "Series", match: /serie|series|\btv\b|drame|crime/i },
    { id: "cult", label: "Cultes", match: /culte|comed|rick|morty|office|breaking|the boys/i },
    { id: "movies", label: "Films", match: /film|cinema|box-office|action|aventure|horreur|science|fantasy/i },
    { id: "anime", label: "Anime", match: /anime|manga|animation|vortex anime/i },
  ];

  function ensureNav() {
    if (document.getElementById("vxGroupNav")) return;
    var rows = document.getElementById("nfRows");
    if (!rows || !rows.parentNode) return;
    var nav = document.createElement("div");
    nav.className = "vx-group-nav";
    nav.id = "vxGroupNav";
    nav.innerHTML = FILTERS.map(function (f, i) {
      return (
        '<button type="button" class="vx-chip' +
        (i === 0 ? " active" : "") +
        '" data-fid="' +
        f.id +
        '">' +
        f.label +
        "</button>"
      );
    }).join("");
    rows.parentNode.insertBefore(nav, rows);
    nav.addEventListener("click", function (e) {
      var b = e.target.closest(".vx-chip");
      if (!b) return;
      nav.querySelectorAll(".vx-chip").forEach(function (x) {
        x.classList.remove("active");
      });
      b.classList.add("active");
      applyFilter(b.getAttribute("data-fid"));
    });
  }

  function applyFilter(fid) {
    var rule = FILTERS.find(function (f) {
      return f.id === fid;
    }) || FILTERS[0];
    document.querySelectorAll("#nfRows > .nf-row, #nfRows .nf-row").forEach(function (row) {
      var title = ((row.querySelector(".nf-row-title") || {}).textContent || "");
      var show = !rule.match || rule.match.test(title);
      row.style.display = show ? "" : "none";
    });
  }

  function ensureRick() {
    if (document.getElementById("row-rick-morty")) return;
    var rows = document.getElementById("nfRows");
    if (!rows) return;
    var row = document.createElement("div");
    row.className = "nf-row";
    row.id = "row-rick-morty";
    row.innerHTML =
      '<div class="nf-row-title">Rick et Morty</div><div class="nf-cards" id="row-rick-cards"></div>';
    rows.insertBefore(row, rows.firstChild);
    var card = document.createElement("div");
    card.className = "nf-card";
    card.innerHTML =
      '<img src="' + IMG + '/8jO45QAQmSQyjNytigH6uPnUr6s.jpg" alt="Rick et Morty" loading="lazy"/>' +
      '<div class="nf-card-overlay"><div class="nf-card-title">Rick et Morty</div></div>';
    card.onclick = function () {
      if (typeof play === "function") play(RICK.id, RICK.title, RICK.type, 1, 1);
    };
    document.getElementById("row-rick-cards").appendChild(card);
  }

  function boot() {
    if (window.matchMedia("(max-width:820px)").matches) return;
    ensureNav();
    ensureRick();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 600); });
  else setTimeout(boot, 600);
  setTimeout(boot, 2000);
})();
