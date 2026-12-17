/** Vortex Anime — titres visibles sous chaque poster */
(function () {
  let asPage = 1;
  let asMax = 55;
  let asLoading = false;
  let asDone = false;
  let asItems = [];
  let started = false;
  const seen = new Set();

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function decodeEntities(s) {
    const t = document.createElement("textarea");
    t.innerHTML = String(s || "");
    return t.value.replace(/^#/, "").trim();
  }

  function slugTitle(slug) {
    return String(slug || "")
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function ensureRow() {
    let row = document.getElementById("row-vortex-anime");
    if (row) return row;
    const rows = document.getElementById("nfRows");
    if (!rows) return null;
    row = document.createElement("div");
    row.className = "nf-row";
    row.id = "row-vortex-anime";
    row.innerHTML =
      '<div class="nf-row-title">\ud83c\udf8c Vortex Anime <span style="opacity:.55;font-weight:500;font-size:.85em">catalogue Anime-Sama</span></div>' +
      '<div class="nf-cards" id="row-vortex-anime-cards" style="flex-wrap:wrap;overflow:visible;max-height:none;gap:12px;padding-bottom:8px"></div>' +
      '<div id="asLoadMore" style="text-align:center;padding:16px;color:#999;font-size:.85rem">Chargement du catalogue anime\u2026</div>';
    rows.appendChild(row);
    return row;
  }

  function card(item) {
    let title =
      decodeEntities(item.title || item.name || "") ||
      slugTitle(item.slug) ||
      "Sans titre";
    if (!title || title.toLowerCase() === "anime") {
      title = slugTitle(item.slug) || "Sans titre";
    }
    const poster = item.poster || "";
    const div = document.createElement("div");
    div.className = "nf-card";
    div.style.cssText =
      "width:130px;display:flex;flex-direction:column;cursor:pointer;flex-shrink:0";
    div.innerHTML =
      '<div style="position:relative;width:130px;height:195px;border-radius:6px;overflow:hidden;background:#1a1a1a">' +
      (poster
        ? '<img src="' +
          esc(poster) +
          '" alt="' +
          esc(title) +
          '" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display=\'none\'"/>'
        : "") +
      '<div style="position:absolute;top:6px;left:6px;background:rgba(229,9,20,.9);color:#fff;font-size:.65rem;font-weight:700;padding:2px 6px;border-radius:3px">ANIME</div>' +
      "</div>" +
      '<div style="margin-top:6px;color:#e5e5e5;font-size:.78rem;line-height:1.25;max-height:2.5em;overflow:hidden;text-align:left;width:130px">' +
      esc(title) +
      "</div>";
    div.onclick = function () {
      openAnimeSama(item, title);
    };
    div.title = title;
    return div;
  }

  async function openAnimeSama(item, title) {
    title = title || item.title || item.slug || "";
    try {
      if (typeof tmdbFetch === "function") {
        const data = await tmdbFetch(
          "/search/tv?query=" + encodeURIComponent(title)
        );
        const hit =
          (data &&
            data.results &&
            data.results.find(function (r) {
              return (
                r.original_language === "ja" ||
                (r.genre_ids && r.genre_ids.indexOf(16) >= 0)
              );
            })) ||
          (data && data.results && data.results[0]);
        if (hit && typeof openDetails === "function") {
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
    if (tip) tip.textContent = "Chargement page " + asPage + "\u2026";
    try {
      const r = await fetch("/api/animesama?page=" + asPage);
      const data = await r.json();
      if (!data.ok) throw new Error(data.error || "fail");
      if (data.maxPage) asMax = data.maxPage;
      const box = document.getElementById("row-vortex-anime-cards");
      if (!box) return;
      let added = 0;
      (data.items || []).forEach(function (it) {
        if (!it.slug || seen.has(it.slug)) return;
        seen.add(it.slug);
        if (!it.title || it.title.toLowerCase() === "anime") {
          it.title = it.name || slugTitle(it.slug);
        }
        asItems.push(it);
        box.appendChild(card(it));
        added++;
      });
      asPage++;
      if (asPage > asMax || added === 0) {
        asDone = true;
        if (tip) tip.textContent = asItems.length + " animes \u00b7 catalogue Vortex Anime";
      } else if (tip) {
        tip.textContent = asItems.length + " animes \u2014 scroll pour plus";
      }
    } catch (e) {
      if (tip)
        tip.textContent =
          "Erreur catalogue \u00b7 scroll pour r\u00e9essayer (" + (e.message || "r\u00e9seau") + ")";
      console.warn("animesama", e);
      asLoading = false;
      return;
    } finally {
      asLoading = false;
    }
  }

  function onScroll() {
    const tip = document.getElementById("asLoadMore");
    if (!tip || asDone) return;
    const rect = tip.getBoundingClientRect();
    if (rect.top < window.innerHeight + 500) loadMore();
  }

  async function initVortexAnime() {
    if (started) return;
    if (!document.getElementById("nfRows")) return;
    started = true;
    ensureRow();
    await loadMore();
    for (let i = 0; i < 3 && !asDone; i++) await loadMore();
    window.addEventListener("scroll", onScroll, { passive: true });
    const app = document.getElementById("nfApp");
    if (app) app.addEventListener("scroll", onScroll, { passive: true });
  }

  window.initVortexAnime = initVortexAnime;

  let tries = 0;
  function boot() {
    tries++;
    if (document.getElementById("nfRows")) initVortexAnime();
    else if (tries < 80) setTimeout(boot, 400);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(boot, 600);
    });
  } else setTimeout(boot, 600);
  setTimeout(boot, 2500);
  setTimeout(boot, 5000);
})();
