/** Héros fragile (Weak Hero) — TMDB 200709 */
(function () {
  const ID = 200709;
  const KEY = "1f54bd990f1cdfb230adb312546d765d";
  const IMG = "https://image.tmdb.org/t/p/w500";
  const IMG_BIG = "https://image.tmdb.org/t/p/original";

  async function load() {
    try {
      const r = await fetch(
        `https://api.themoviedb.org/3/tv/${ID}?api_key=${KEY}&language=fr-FR`
      );
      if (!r.ok) return;
      const data = await r.json();
      injectRow(data);
      pinHero(data);
    } catch (e) {
      console.warn("featured", e);
    }
  }

  function injectRow(data) {
    const rows = document.getElementById("nfRows");
    if (!rows || document.getElementById("row-heros-fragile")) return;
    const row = document.createElement("div");
    row.className = "nf-row";
    row.id = "row-heros-fragile";
    const title = data.name || "H\u00e9ros fragile";
    const poster = data.poster_path ? IMG + data.poster_path : "";
    row.innerHTML =
      '<div class="nf-row-title">\ud83d\udd25 H\u00e9ros fragile</div>' +
      '<div class="nf-cards" id="row-heros-fragile-cards"></div>';
    rows.insertBefore(row, rows.firstChild);
    const box = document.getElementById("row-heros-fragile-cards");
    const card = document.createElement("div");
    card.className = "nf-card";
    card.innerHTML =
      (poster ? `<img src="${poster}" alt="" loading="lazy"/>` : "") +
      `<div class="nf-card-overlay"><div class="nf-card-title">${title}</div></div>`;
    card.onclick = () => {
      if (typeof openDetails === "function") openDetails(ID, "tv");
      else if (typeof play === "function") play(ID, title, "tv", 1, 1, data.poster_path || "");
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
        "Un \u00e9l\u00e8ve brillant mais physiquement fragile affronte la violence scolaire avec intelligence et de nouveaux alli\u00e9s.";
    if (playBtn) {
      playBtn.setAttribute(
        "onclick",
        `play(${ID}, '${(data.name || "Heros fragile").replace(/'/g, "\\'")}', 'tv', 1, 1)`
      );
    }
    if (infoBtn) {
      infoBtn.setAttribute("onclick", `openDetails(${ID}, 'tv')`);
    }
    const hero = document.querySelector(".nf-hero");
    if (hero && data.backdrop_path) {
      hero.style.backgroundImage = `linear-gradient(to top, #141414 0%, transparent 50%), url(${IMG_BIG}${data.backdrop_path})`;
      hero.style.backgroundSize = "cover";
      hero.style.backgroundPosition = "center top";
    }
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

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
