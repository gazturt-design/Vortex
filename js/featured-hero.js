/** Séries mises en avant — Héros fragile + Alice in Borderland + Study Group */
(function () {
  const KEY = "1f54bd990f1cdfb230adb312546d765d";
  const IMG = "https://image.tmdb.org/t/p/w500";
  const IMG_BIG = "https://image.tmdb.org/t/p/original";

  const FEATURED = [
    { id: 200709, label: "\ud83d\udd25 H\u00e9ros fragile" },
    { id: 110316, label: "\u2660\ufe0f Alice in Borderland" },
    { id: 233347, label: "\ud83d\udcda Study Group" },
  ];

  async function fetchTv(id) {
    const r = await fetch(
      `https://api.themoviedb.org/3/tv/${id}?api_key=${KEY}&language=fr-FR`
    );
    if (!r.ok) return null;
    return r.json();
  }

  function ensureRow(id, title) {
    let row = document.getElementById(id);
    if (row) return row;
    const rows = document.getElementById("nfRows");
    if (!rows) return null;
    row = document.createElement("div");
    row.className = "nf-row";
    row.id = id;
    row.innerHTML =
      `<div class="nf-row-title">${title}</div>` +
      `<div class="nf-cards" id="${id}-cards"></div>`;
    rows.insertBefore(row, rows.firstChild);
    return row;
  }

  function addCard(box, data) {
    if (!box || !data) return;
    const poster = data.poster_path ? IMG + data.poster_path : "";
    const title = data.name || "";
    const card = document.createElement("div");
    card.className = "nf-card";
    card.innerHTML =
      (poster ? `<img src="${poster}" alt="" loading="lazy"/>` : "") +
      `<div class="nf-card-overlay"><div class="nf-card-title">${title}</div></div>`;
    card.onclick = () => {
      if (typeof openDetails === "function") openDetails(data.id, "tv");
      else if (typeof play === "function")
        play(data.id, title, "tv", 1, 1, data.poster_path || "");
    };
    box.appendChild(card);
  }

  function pinHero(data) {
    const badge = document.querySelector(".nf-hero-badge");
    const h1 = document.querySelector(".nf-hero h1");
    const p = document.querySelector(".nf-hero-content p");
    const playBtn = document.querySelector(".nf-btn-play");
    const infoBtn = document.querySelector(".nf-btn-info");
    if (h1) h1.textContent = data.name || "H\u00e9ros fragile";
    if (badge) badge.textContent = "EN VEDETTE";
    if (p)
      p.textContent =
        data.overview ||
        "Un \u00e9l\u00e8ve brillant mais physiquement fragile affronte la violence scolaire.";
    if (playBtn) {
      playBtn.setAttribute(
        "onclick",
        `play(${data.id}, '${(data.name || "").replace(/'/g, "\\'")}', 'tv', 1, 1)`
      );
    }
    if (infoBtn) {
      infoBtn.setAttribute("onclick", `openDetails(${data.id}, 'tv')`);
    }
    const hero = document.querySelector(".nf-hero");
    if (hero && data.backdrop_path) {
      const url = `url(${IMG_BIG}${data.backdrop_path})`;
      hero.style.setProperty("--hero-bg", url);
      hero.style.backgroundImage = `linear-gradient(to top, #141414 0%, transparent 50%), ${url}`;
      hero.style.backgroundSize = "cover";
      hero.style.backgroundPosition = "center top";
    }
  }

  async function load() {
    ensureRow("row-featured-series", "\u2b50 S\u00e9ries \u00e0 ne pas manquer");
    const box = document.getElementById("row-featured-series-cards");
    if (!box) return;

    let first = null;
    for (const item of FEATURED) {
      try {
        const data = await fetchTv(item.id);
        if (!data) continue;
        if (!first) first = data;
        addCard(box, data);
      } catch (e) {
        console.warn("featured", item.id, e);
      }
    }
    if (first) pinHero(first);
  }

  function start() {
    let n = 0;
    const tick = () => {
      n++;
      if (document.getElementById("nfRows")) load();
      else if (n < 50) setTimeout(tick, 300);
    };
    setTimeout(tick, 800);
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();
