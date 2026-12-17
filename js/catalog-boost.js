/** Enrichit le catalogue avec plus de pages TMDB */
(function () {
  const KEY = "1f54bd990f1cdfb230adb312546d765d";
  const IMG = "https://image.tmdb.org/t/p/w500";

  async function tmdb(path, page) {
    try {
      const sep = path.includes("?") ? "&" : "?";
      const r = await fetch(
        `https://api.themoviedb.org/3${path}${sep}api_key=${KEY}&language=fr-FR&page=${page}`
      );
      if (!r.ok) return null;
      return await r.json();
    } catch {
      return null;
    }
  }

  function ensureRow(id, title) {
    let row = document.getElementById(id);
    if (row) return row;
    const rows = document.getElementById("nfRows");
    if (!rows) return null;
    row = document.createElement("div");
    row.className = "nf-row";
    row.id = id;
    row.innerHTML = `<div class="nf-row-title">${title}</div><div class="nf-cards" id="${id}-cards"></div>`;
    const anime = document.getElementById("row-vortex-anime");
    if (anime) rows.insertBefore(row, anime);
    else rows.appendChild(row);
    return row;
  }

  function addCard(container, m, type) {
    if (!m.poster_path || !container) return;
    const div = document.createElement("div");
    div.className = "nf-card";
    const title = m.title || m.name || "";
    div.innerHTML = `<img src="${IMG}${m.poster_path}" alt="" loading="lazy"/><div class="nf-card-overlay"><div class="nf-card-title">${title}</div></div>`;
    div.onclick = () => {
      if (typeof openDetails === "function") openDetails(m.id, type || m.media_type || "movie");
    };
    container.appendChild(div);
    try {
      if (typeof allContent !== "undefined" && Array.isArray(allContent)) {
        if (!allContent.some((x) => String(x.id) === String(m.id))) {
          allContent.push({ ...m, media_type: type || m.media_type || "movie" });
        }
      }
    } catch (e) {}
  }

  async function boost() {
    const paths = [
      { path: "/movie/now_playing", type: "movie", row: "row-boost-now", title: "🎬 À l’affiche" },
      { path: "/movie/upcoming", type: "movie", row: "row-boost-soon", title: "📅 Bientôt" },
      { path: "/tv/on_the_air", type: "tv", row: "row-boost-air", title: "📡 Séries en cours" },
      { path: "/discover/movie?sort_by=popularity.desc&primary_release_date.gte=2022-01-01", type: "movie", row: "row-boost-new", title: "✨ Films récents" },
      { path: "/discover/movie?with_genres=28&sort_by=popularity.desc", type: "movie", row: "row-boost-action", title: "💥 Plus d’action" },
      { path: "/discover/movie?with_genres=878&sort_by=popularity.desc", type: "movie", row: "row-boost-sf", title: "🚀 Plus de SF" },
      { path: "/discover/movie?with_genres=27&sort_by=popularity.desc", type: "movie", row: "row-boost-horror", title: "👻 Horreur" },
      { path: "/discover/movie?with_genres=16&sort_by=popularity.desc", type: "movie", row: "row-boost-anim", title: "🎨 Animation" },
      { path: "/discover/tv?with_genres=16&with_original_language=ja&sort_by=popularity.desc", type: "tv", row: "row-boost-anime", title: "🎌 Anime populaires" },
      { path: "/discover/movie?with_genres=35&sort_by=popularity.desc", type: "movie", row: "row-boost-comedy", title: "😂 Comédies" },
    ];

    for (const conf of paths) {
      const row = ensureRow(conf.row, conf.title);
      const box = document.getElementById(conf.row + "-cards");
      if (!box) continue;
      for (const page of [1, 2]) {
        const data = await tmdb(conf.path, page);
        (data?.results || []).forEach((m) => addCard(box, m, conf.type));
      }
      await new Promise((r) => setTimeout(r, 80));
    }
  }

  function start() {
    let tries = 0;
    const tick = () => {
      tries++;
      if (document.getElementById("nfRows") && document.getElementById("nfRows").children.length) {
        boost();
      } else if (tries < 40) {
        setTimeout(tick, 400);
      } else {
        boost();
      }
    };
    setTimeout(tick, 1500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
