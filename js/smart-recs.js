/**
 * Recommandations intelligentes + skeleton load
 * Basé sur genres / langue de ce que tu as regardé
 */
(function () {
  function injectSkelCss() {
    if (document.getElementById("vx-skel-css")) return;
    const st = document.createElement("style");
    st.id = "vx-skel-css";
    st.textContent =
      ".vx-skel{background:linear-gradient(90deg,#1a1a1a 25%,#2a2a2a 50%,#1a1a1a 75%);background-size:200% 100%;animation:vxShimmer 1.2s infinite;border-radius:4px}" +
      "@keyframes vxShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}" +
      ".nf-card img{opacity:0;transition:opacity .35s}" +
      ".nf-card img.vx-loaded{opacity:1}" +
      ".nf-card.vx-skel-card{background:#1a1a1a}";
    document.head.appendChild(st);
  }

  function progressiveImages() {
    document.querySelectorAll(".nf-card img:not([data-vx-obs])").forEach((img) => {
      img.dataset.vxObs = "1";
      if (img.complete && img.naturalWidth) {
        img.classList.add("vx-loaded");
        return;
      }
      img.addEventListener("load", () => img.classList.add("vx-loaded"), { once: true });
      // lazy native déjà là, on assure le fade
    });
  }

  function genreIdsFromHistory() {
    const counts = {};
    const hist = window.watchHistory || [];
    const pool = window.allContent || [];
    hist.slice(0, 20).forEach((h) => {
      const m = pool.find((x) => String(x.id) === String(h.id));
      if (!m || !m.genre_ids) return;
      m.genre_ids.forEach((g) => {
        counts[g] = (counts[g] || 0) + 1;
      });
    });
    // aussi Store progress
    if (window.Store && Store.continueList) {
      Store.continueList(15).forEach((p) => {
        const m = pool.find((x) => String(x.id) === String(p.id));
        if (!m || !m.genre_ids) return;
        m.genre_ids.forEach((g) => {
          counts[g] = (counts[g] || 0) + 2;
        });
      });
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map((x) => Number(x[0]));
  }

  function watchedIds() {
    const ids = new Set();
    (window.watchHistory || []).forEach((h) => ids.add(String(h.id)));
    if (window.Store && Store.continueList) {
      Store.continueList(40).forEach((p) => ids.add(String(p.id)));
    }
    if (window.favoriteIds) {
      [...window.favoriteIds].forEach((id) => ids.add(String(id)));
    }
    return ids;
  }

  function buildRecs() {
    const genres = genreIdsFromHistory();
    const seen = watchedIds();
    const pool = (window.allContent || []).filter((m) => m.poster_path && !seen.has(String(m.id)));
    if (!pool.length) return [];

    let scored = pool.map((m) => {
      let s = 0;
      if (m.genre_ids && genres.length) {
        genres.forEach((g, i) => {
          if (m.genre_ids.includes(g)) s += 10 - i * 2;
        });
      }
      s += (m.vote_average || 0) * 0.5;
      s += Math.min(5, (m.popularity || 0) / 40);
      return { m, s };
    });

    scored = scored.filter((x) => x.s > 2).sort((a, b) => b.s - a.s);
    return scored.slice(0, 24).map((x) => x.m);
  }

  function renderRecRow() {
    const existing = document.getElementById("row-smart-recs");
    if (existing) existing.remove();
    const recs = buildRecs();
    if (recs.length < 4) return;

    const rows = document.getElementById("nfRows");
    if (!rows) return;

    const row = document.createElement("div");
    row.className = "nf-row";
    row.id = "row-smart-recs";
    row.innerHTML =
      `<div class="nf-row-title">Pour toi</div>` +
      `<div class="nf-cards" id="row-smart-recs-cards"></div>`;

    // après continue / fav
    const cont = document.getElementById("row-continue") || document.getElementById("row-history");
    if (cont && cont.nextSibling) rows.insertBefore(row, cont.nextSibling);
    else if (cont) rows.insertBefore(row, cont.nextSibling);
    else rows.insertBefore(row, rows.firstChild);

    const box = document.getElementById("row-smart-recs-cards");
    recs.forEach((m) => {
      if (typeof createPortraitCard === "function") {
        box.appendChild(createPortraitCard(m));
      } else {
        const d = document.createElement("div");
        d.className = "nf-card";
        const title = m.title || m.name || "";
        d.innerHTML = m.poster_path
          ? `<img src="https://image.tmdb.org/t/p/w500${m.poster_path}" alt="${title}" loading="lazy"/>`
          : "";
        d.onclick = () => openDetails?.(m.id, m.media_type || "movie");
        box.appendChild(d);
      }
    });
    progressiveImages();
  }

  function boot() {
    injectSkelCss();
    progressiveImages();
    const tryRecs = () => {
      if ((window.allContent || []).length > 30) {
        renderRecRow();
        progressiveImages();
      } else setTimeout(tryRecs, 1200);
    };
    setTimeout(tryRecs, 2000);
    document.addEventListener("vortex:catalog-ready", () => {
      setTimeout(renderRecRow, 600);
      setTimeout(progressiveImages, 800);
    });
    // observe nouvelles cartes
    const obs = new MutationObserver(() => progressiveImages());
    const rows = document.getElementById("nfRows");
    if (rows) obs.observe(rows, { childList: true, subtree: true });
  }

  window.vxRenderRecs = renderRecRow;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 500));
  } else setTimeout(boot, 500);
})();
