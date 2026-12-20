/** Catalogue boost — pages supplémentaires + rows 2020s / hits */
(function () {
  const KEY = "1f54bd990f1cdfb230adb312546d765d";
  const IMG = "https://image.tmdb.org/t/p/w500";

  async function tmdb(path, page) {
    try {
      const sep = path.includes("?") ? "&" : "?";
      const r = await fetch(
        `https://api.themoviedb.org/3${path}${sep}api_key=${KEY}&language=fr-FR&include_adult=false&page=${page || 1}`
      );
      if (!r.ok) return null;
      return r.json();
    } catch {
      return null;
    }
  }

  function card(m) {
    if (typeof createPortraitCard === "function") return createPortraitCard(m);
    const div = document.createElement("div");
    div.className = "nf-card";
    const title = m.title || m.name || "";
    const poster = m.poster_path ? IMG + m.poster_path : "";
    div.innerHTML =
      (poster ? `<img src="${poster}" alt="" loading="lazy"/>` : "") +
      `<div class="nf-card-overlay"><div class="nf-card-title">${title}</div></div>`;
    div.onclick = () => {
      const type = m.media_type || (m.first_air_date ? "tv" : "movie");
      if (typeof openDetails === "function") openDetails(m.id, type);
    };
    return div;
  }

  function ensureRow(id, title) {
    let row = document.getElementById(id);
    if (row) return row.querySelector(".nf-cards") || document.getElementById(id + "-cards");
    const rows = document.getElementById("nfRows");
    if (!rows) return null;
    row = document.createElement("div");
    row.className = "nf-row";
    row.id = id;
    row.innerHTML = `<div class="nf-row-title">${title}</div><div class="nf-cards" id="${id}-cards"></div>`;
    rows.appendChild(row);
    return document.getElementById(id + "-cards");
  }

  function merge(items, type) {
    if (!window.allContent) window.allContent = [];
    const seen = new Set(window.allContent.map((x) => String(x.id) + (x.media_type || "")));
    items.forEach((m) => {
      if (!m || m.adult || !m.poster_path) return;
      const t = type || m.media_type || "movie";
      const key = String(m.id) + t;
      if (seen.has(key)) return;
      seen.add(key);
      window.allContent.push({ ...m, media_type: t });
    });
  }

  async function fill(path, type, rowId, rowTitle, pages) {
    const box = ensureRow(rowId, rowTitle);
    if (!box) return;
    for (let p = 1; p <= (pages || 3); p++) {
      const data = await tmdb(path, p);
      if (!data?.results) continue;
      const clean = data.results.filter((m) => m && !m.adult && m.poster_path);
      merge(clean, type);
      clean.forEach((m) => box.appendChild(card({ ...m, media_type: type || m.media_type || "movie" })));
      await new Promise((r) => setTimeout(r, 30));
    }
  }

  async function run() {
    if (!document.getElementById("nfRows")) return false;
    await fill("/trending/all/day", null, "row-day", "🔥 Tendances du jour", 4);
    await fill("/movie/popular", "movie", "row-boost-pop-m", "🎬 Encore plus de films", 5);
    await fill("/tv/popular", "tv", "row-boost-pop-t", "📺 Encore plus de séries", 5);
    await fill("/discover/movie?sort_by=revenue.desc", "movie", "row-boxoffice", "💰 Box-office", 3);
    await fill("/discover/movie?with_genres=28,12&sort_by=popularity.desc", "movie", "row-action-adv", "💥 Action & Aventure", 4);
    await fill("/discover/movie?with_genres=16,10751&sort_by=popularity.desc", "movie", "row-family-anim", "✨ Animation & Famille", 4);
    await fill("/discover/tv?with_genres=16&sort_by=popularity.desc", "tv", "row-anim-tv", "🎌 Animation TV", 4);
    await fill("/discover/movie?primary_release_year=2022&sort_by=popularity.desc", "movie", "row-2022", "🎞️ Films 2022", 3);
    await fill("/discover/movie?primary_release_year=2021&sort_by=popularity.desc", "movie", "row-2021", "🎞️ Films 2021", 2);
    await fill("/discover/tv?first_air_date_year=2024&sort_by=popularity.desc", "tv", "row-tv-2024", "📺 Séries 2024", 3);
    await fill("/discover/tv?first_air_date_year=2025&sort_by=popularity.desc", "tv", "row-tv-2025", "📺 Séries 2025", 3);
    await fill("/discover/tv?with_original_language=en&with_genres=18&sort_by=vote_count.desc", "tv", "row-drama-en", "🎭 Drames EN", 3);
    await fill("/discover/movie?with_original_language=fr&sort_by=popularity.desc", "movie", "row-fr-m", "🇫🇷 Films français", 3);
    try {
      document.dispatchEvent(new CustomEvent("vortex:catalog-ready"));
    } catch (e) {}
    return true;
  }

  function boot(n) {
    n = n || 0;
    if (document.getElementById("nfRows") && document.querySelector(".nf-row")) {
      run();
      return;
    }
    if (n < 60) setTimeout(() => boot(n + 1), 400);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 1400));
  } else setTimeout(boot, 1400);
})();
