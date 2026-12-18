/** Catalogue élargi — beaucoup plus de films/séries (sans +18) */
(function () {
  const KEY = "1f54bd990f1cdfb230adb312546d765d";
  const IMG = "https://image.tmdb.org/t/p/w500";
  async function tmdb(path, page) {
    try {
      const sep = path.includes("?") ? "&" : "?";
      const r = await fetch(`https://api.themoviedb.org/3${path}${sep}api_key=${KEY}&language=fr-FR&include_adult=false&page=${page || 1}`);
      if (!r.ok) return null;
      return r.json();
    } catch { return null; }
  }
  function card(m) {
    if (typeof createPortraitCard === "function") return createPortraitCard(m);
    const div = document.createElement("div");
    div.className = "nf-card";
    const title = m.title || m.name || "";
    const poster = m.poster_path ? IMG + m.poster_path : "";
    div.innerHTML = (poster ? `<img src="${poster}" alt="" loading="lazy"/>` : "") + `<div class="nf-card-overlay"><div class="nf-card-title">${title}</div></div>`;
    div.onclick = () => {
      const type = m.media_type || (m.first_air_date ? "tv" : "movie");
      if (typeof openDetails === "function") openDetails(m.id, type);
      else if (typeof play === "function") play(m.id, title, type, 1, 1, m.poster_path || "");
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
    for (let p = 1; p <= (pages || 2); p++) {
      const data = await tmdb(path, p);
      if (!data?.results) continue;
      const clean = data.results.filter((m) => m && !m.adult && m.poster_path);
      merge(clean, type);
      clean.forEach((m) => box.appendChild(card({ ...m, media_type: type || m.media_type || "movie" })));
    }
  }
  async function run() {
    if (!document.getElementById("nfRows")) return false;
    await fill("/movie/now_playing", "movie", "row-now", "\ud83c\udfac \u00c0 l'affiche", 3);
    await fill("/movie/upcoming", "movie", "row-soon", "\ud83d\udcc5 Prochainement", 2);
    await fill("/trending/movie/week", "movie", "row-trend-m", "\ud83d\udcc8 Films tendance", 3);
    await fill("/trending/tv/week", "tv", "row-trend-t", "\ud83d\udcc8 S\u00e9ries tendance", 3);
    await fill("/tv/on_the_air", "tv", "row-air", "\ud83d\udce1 S\u00e9ries en cours", 3);
    await fill("/discover/movie?with_genres=28&sort_by=popularity.desc", "movie", "row-action2", "\ud83d\udca5 Action", 3);
    await fill("/discover/movie?with_genres=12&sort_by=popularity.desc", "movie", "row-adv", "\ud83d\uddfa\ufe0f Aventure", 2);
    await fill("/discover/movie?with_genres=16&sort_by=popularity.desc", "movie", "row-anim-m", "\ud83c\udfa8 Animation cin\u00e9ma", 3);
    await fill("/discover/movie?with_genres=35&sort_by=popularity.desc", "movie", "row-com2", "\ud83d\ude02 Com\u00e9dies", 3);
    await fill("/discover/movie?with_genres=80&sort_by=popularity.desc", "movie", "row-crime-m", "\ud83d\udd75\ufe0f Crime", 2);
    await fill("/discover/movie?with_genres=18&sort_by=popularity.desc", "movie", "row-drama-m", "\ud83c\udfad Drames", 3);
    await fill("/discover/movie?with_genres=14&sort_by=popularity.desc", "movie", "row-fantasy", "\ud83e\ude84 Fantasy", 2);
    await fill("/discover/movie?with_genres=27&sort_by=popularity.desc", "movie", "row-horror", "\ud83d\udc7b Horreur", 2);
    await fill("/discover/movie?with_genres=9648&sort_by=popularity.desc", "movie", "row-myst", "\ud83d\udd0e Myst\u00e8re", 2);
    await fill("/discover/movie?with_genres=10749&sort_by=popularity.desc", "movie", "row-romance", "\ud83d\udc95 Romance", 2);
    await fill("/discover/movie?with_genres=878&sort_by=vote_count.desc", "movie", "row-scifi2", "\ud83d\udef8 Science-Fiction", 3);
    await fill("/discover/movie?with_genres=53&sort_by=popularity.desc", "movie", "row-thriller", "\ud83d\udd2a Thriller", 2);
    await fill("/discover/movie?with_genres=10751&sort_by=popularity.desc", "movie", "row-family", "\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67\u200d\ud83d\udc66 Famille", 2);
    await fill("/discover/tv?with_genres=10759&sort_by=popularity.desc", "tv", "row-tv-action", "\u26a1 S\u00e9ries Action", 3);
    await fill("/discover/tv?with_genres=18&sort_by=popularity.desc", "tv", "row-tv-drama", "\ud83c\udfad S\u00e9ries dramatiques", 3);
    await fill("/discover/tv?with_genres=35&sort_by=popularity.desc", "tv", "row-tv-com", "\ud83d\ude02 S\u00e9ries comiques", 2);
    await fill("/discover/tv?with_genres=80&sort_by=popularity.desc", "tv", "row-crime", "\ud83d\udd75\ufe0f Crime & polar", 3);
    await fill("/discover/tv?with_genres=10765&sort_by=popularity.desc", "tv", "row-scifi-tv", "\ud83d\ude80 S\u00e9ries Sci-Fi & Fantasy", 3);
    await fill("/discover/tv?with_original_language=ko&sort_by=popularity.desc", "tv", "row-kdrama", "\ud83c\uddf0\ud83c\uddf7 K-Dramas", 3);
    await fill("/discover/tv?with_original_language=ja&with_genres=16&sort_by=popularity.desc", "tv", "row-anime2", "\ud83c\uddef\ud83c\uddf5 Anime populaires", 4);
    await fill("/discover/tv?with_original_language=fr&sort_by=popularity.desc", "tv", "row-fr", "\ud83c\uddeb\ud83c\uddf7 S\u00e9ries fran\u00e7aises", 2);
    await fill("/discover/tv?with_networks=49&sort_by=popularity.desc", "tv", "row-hbo", "\ud83d\udcfa S\u00e9ries HBO / cultes", 3);
    await fill("/discover/tv?with_networks=213&sort_by=popularity.desc", "tv", "row-netflix-tv", "\ud83d\udd34 S\u00e9ries Netflix", 3);
    await fill("/discover/tv?with_networks=1024&sort_by=popularity.desc", "tv", "row-prime", "\ud83d\udce6 S\u00e9ries Prime", 2);
    await fill("/discover/tv?with_networks=2739&sort_by=popularity.desc", "tv", "row-disney", "\ud83c\udff0 S\u00e9ries Disney+", 2);
    await fill("/discover/movie?primary_release_year=2023&sort_by=popularity.desc", "movie", "row-2023", "\ud83c\udfac Films 2023", 2);
    await fill("/discover/movie?primary_release_year=2024&sort_by=popularity.desc", "movie", "row-2024", "\u2728 Films 2024", 3);
    await fill("/discover/movie?primary_release_year=2025&sort_by=popularity.desc", "movie", "row-2025", "\ud83c\udd95 Films 2025", 3);
    await fill("/discover/movie?primary_release_year=2026&sort_by=popularity.desc", "movie", "row-2026", "\ud83d\udd25 Films 2026", 2);
    await fill("/movie/top_rated", "movie", "row-topm", "\ud83c\udfc6 Films les mieux not\u00e9s", 4);
    await fill("/tv/top_rated", "tv", "row-topt", "\ud83c\udfc6 S\u00e9ries les mieux not\u00e9es", 4);
    await fill("/movie/popular", "movie", "row-pop-m", "\u2b50 Films populaires (plus)", 4);
    await fill("/tv/popular", "tv", "row-pop-t", "\u2b50 S\u00e9ries populaires (plus)", 4);
    await fill("/discover/movie?with_keywords=180547&sort_by=popularity.desc", "movie", "row-marvel", "\ud83e\uddb8 Marvel & super-h\u00e9ros", 3);
    await fill("/discover/movie?with_companies=3&sort_by=popularity.desc", "movie", "row-pixar", "\ud83e\uddf8 Pixar", 2);
    return true;
  }
  function boot(n) {
    n = n || 0;
    if (document.getElementById("nfRows") && document.querySelector(".nf-row")) { run(); return; }
    if (n < 50) setTimeout(() => boot(n + 1), 400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 1000));
  else setTimeout(boot, 1000);
})();
