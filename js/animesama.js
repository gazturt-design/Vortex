/** Section Vortex Anime — catalogue Anime-Sama brandé Vortex */
(function () {
  let asPage = 1;
  let asMax = 55;
  let asLoading = false;
  let asDone = false;
  let asItems = [];
  const seen = new Set();

  function ensureRow() {
    let row = document.getElementById("row-vortex-anime");
    if (row) return row;
    const rows = document.getElementById("nfRows");
    if (!rows) return null;
    row = document.createElement("div");
    row.className = "nf-row";
    row.id = "row-vortex-anime";
    row.innerHTML = `
      <div class="nf-row-title">🎌 Vortex Anime <span style="opacity:.55;font-weight:500;font-size:.85em">catalogue complet</span></div>
      <div class="nf-cards" id="row-vortex-anime-cards" style="flex-wrap:wrap;overflow:visible;max-height:none"></div>
      <div id="asLoadMore" style="text-align:center;padding:16px;color:#999;font-size:.85rem">Chargement…</div>`;
    rows.appendChild(row);
    return row;
  }

  function card(item) {
    const div = document.createElement("div");
    div.className = "nf-card";
    div.style.width = "120px";
    const title = item.title || item.name || item.slug;
    const poster = item.poster || "";
    div.innerHTML = `
      <div class="anime-badge">ANIME</div>
      ${poster ? `<img src="${poster}" alt="" loading="lazy" onerror="this.style.opacity=.3"/>` : ""}
      <div class="nf-card-overlay"><div class="nf-card-title">${title}</div></div>`;
    div.onclick = () => openAnimeSama(item);
    return div;
  }

  async function openAnimeSama(item) {
    const title = (item.title || "").replace(/\s*\(.*?\)\s*/g, " ").trim();
    try {
      if (typeof tmdbFetch === "function") {
        const data = await tmdbFetch(`/search/tv?query=${encodeURIComponent(title)}`);
        const hit =
          data?.results?.find(
            (r) => r.original_language === "ja" || (r.genre_ids && r.genre_ids.includes(16))
          ) || data?.results?.[0];
        if (hit) {
          openDetails(hit.id, "tv");
          return;
        }
      }
    } catch (e) {}
    if (typeof openSearch === "function") {
      openSearch();
      const inp = document.getElementById("searchInput");
      if (inp) {
        inp.value = title;
        if (typeof doSearch === "function") doSearch(title);
      }
    }
  }

  async function loadMore() {
    if (asLoading || asDone) return;
    asLoading = true;
    const tip = document.getElementById("asLoadMore");
    if (tip) tip.textContent = `Chargement page ${asPage}…`;
    try {
      const r = await fetch("/api/animesama?page=" + asPage);
      const data = await r.json();
      if (!data.ok) throw new Error(data.error || "fail");
      if (data.maxPage) asMax = data.maxPage;
      const box = document.getElementById("row-vortex-anime-cards");
      if (!box) return;
      let added = 0;
      (data.items || []).forEach((it) => {
        if (seen.has(it.slug)) return;
        seen.add(it.slug);
        asItems.push(it);
        box.appendChild(card(it));
        added++;
      });
      asPage++;
      if (asPage > asMax || added === 0) {
        asDone = true;
        if (tip) tip.textContent = `${asItems.length} animes · catalogue Vortex`;
      } else if (tip) {
        tip.textContent = `${asItems.length} animes — scroll pour plus`;
      }
    } catch (e) {
      if (tip) tip.textContent = "Erreur catalogue · scroll pour réessayer";
      console.warn("animesama", e);
    } finally {
      asLoading = false;
    }
  }

  function onScroll() {
    const tip = document.getElementById("asLoadMore");
    if (!tip || asDone) return;
    const rect = tip.getBoundingClientRect();
    if (rect.top < window.innerHeight + 400) loadMore();
  }

  async function initVortexAnime() {
    ensureRow();
    await loadMore();
    for (let i = 0; i < 3 && !asDone; i++) await loadMore();
    window.addEventListener("scroll", onScroll, { passive: true });
    const app = document.getElementById("nfApp");
    if (app) app.addEventListener("scroll", onScroll, { passive: true });
  }

  window.initVortexAnime = initVortexAnime;

  const _start = window.startApp;
  if (typeof _start === "function") {
    window.startApp = async function () {
      await _start.apply(this, arguments);
      try { await initVortexAnime(); } catch (e) { console.warn(e); }
    };
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(() => {
        if (document.getElementById("nfRows")) initVortexAnime();
      }, 2800);
    });
  }
})();
