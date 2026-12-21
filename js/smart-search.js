/**
 * Recherche unifiée intelligente
 * - films + séries + anime + manga
 * - suggestions live
 * - tolérance typos (simple distance)
 * - historique par profil
 */
(function () {
  const HISTORY_KEY = "vx_search_hist";
  let hist = [];
  try { hist = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch {}

  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // distance de Levenshtein légère
  function lev(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const m = a.length, n = b.length;
    if (Math.abs(m - n) > 3) return 99;
    const row = new Array(n + 1);
    for (let j = 0; j <= n; j++) row[j] = j;
    for (let i = 1; i <= m; i++) {
      let prev = i - 1, cur = i;
      for (let j = 1; j <= n; j++) {
        const tmp = row[j];
        row[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, row[j], cur);
        prev = tmp;
        cur = row[j];
      }
    }
    return row[n];
  }

  function scoreItem(q, m) {
    const title = norm(m.title || m.name || "");
    const nq = norm(q);
    if (!nq) return 0;
    if (title === nq) return 100;
    if (title.startsWith(nq)) return 90;
    if (title.includes(nq)) return 75;
    // mots
    const words = nq.split(" ");
    let hit = 0;
    words.forEach((w) => { if (w.length > 1 && title.includes(w)) hit++; });
    if (hit === words.length) return 70;
    if (hit > 0) return 40 + hit * 8;
    // typo sur le premier mot significatif
    const t0 = title.split(" ")[0] || "";
    const q0 = words[0] || "";
    if (q0.length >= 3 && t0.length >= 3) {
      const d = lev(q0, t0);
      if (d <= 1) return 55;
      if (d === 2) return 35;
    }
    return 0;
  }

  function search(q, limit) {
    limit = limit || 40;
    const pool = window.allContent || [];
    if (!q || q.length < 1) return [];
    const scored = [];
    for (let i = 0; i < pool.length; i++) {
      const m = pool[i];
      if (!m.poster_path && !m.poster) continue;
      const s = scoreItem(q, m);
      if (s >= 30) scored.push({ m, s });
    }
    scored.sort((a, b) => b.s - a.s);
    return scored.slice(0, limit).map((x) => x.m);
  }

  function didYouMean(q) {
    const results = search(q, 5);
    if (!results.length) return null;
    const best = results[0];
    const title = best.title || best.name || "";
    if (norm(title) === norm(q)) return null;
    if (scoreItem(q, best) >= 50) return title;
    return null;
  }

  function pushHist(q) {
    q = String(q || "").trim();
    if (q.length < 2) return;
    hist = [q].concat(hist.filter((x) => x !== q)).slice(0, 12);
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(hist)); } catch {}
  }

  function renderResults(items, q) {
    const box = document.getElementById("searchResults");
    if (!box) return;
    box.innerHTML = "";

    if (!items.length) {
      const tip = didYouMean(q);
      box.innerHTML =
        `<div style="grid-column:1/-1;padding:24px;color:#888;text-align:center">` +
        `Aucun résultat` +
        (tip ? `<div style="margin-top:10px">Tu voulais dire <button type="button" id="vxDidMean" style="color:#fff;text-decoration:underline;background:none;border:none;cursor:pointer;font-size:1rem">${tip}</button> ?</div>` : "") +
        `</div>`;
      document.getElementById("vxDidMean")?.addEventListener("click", () => {
        const input = document.getElementById("searchInput");
        if (input) {
          input.value = tip;
          doSmartSearch(tip);
        }
      });
      return;
    }

    // suggestion "tu voulais dire" si score moyen
    const tip = didYouMean(q);
    if (tip && norm(tip) !== norm(q)) {
      const ban = document.createElement("div");
      ban.style.cssText = "grid-column:1/-1;padding:8px 4px;color:#aaa;font-size:.85rem";
      ban.innerHTML = `Tu voulais dire <button type="button" id="vxDidMean" style="color:#fff;background:none;border:none;text-decoration:underline;cursor:pointer">${tip}</button> ?`;
      box.appendChild(ban);
      document.getElementById("vxDidMean")?.addEventListener("click", () => {
        const input = document.getElementById("searchInput");
        if (input) { input.value = tip; doSmartSearch(tip); }
      });
    }

    items.forEach((m) => {
      const type = m.media_type || (m.first_air_date ? "tv" : "movie");
      const title = m.title || m.name || "";
      const poster = m.poster_path
        ? "https://image.tmdb.org/t/p/w500" + m.poster_path
        : "";
      const card = document.createElement("div");
      card.className = "nf-card";
      card.innerHTML =
        (poster ? `<img src="${poster}" alt="${title}" loading="lazy"/>` : "") +
        `<div class="nf-card-overlay"><div class="nf-card-title">${title}</div></div>`;
      card.onclick = () => {
        pushHist(q);
        if (typeof openDetails === "function") openDetails(m.id, type);
        closeSearch?.();
      };
      box.appendChild(card);
    });
  }

  function renderHistory() {
    const box = document.getElementById("searchResults");
    if (!box || !hist.length) return;
    box.innerHTML =
      `<div style="grid-column:1/-1;color:#888;font-size:.8rem;padding:4px 0 8px">Récent</div>`;
    hist.forEach((q) => {
      const b = document.createElement("button");
      b.type = "button";
      b.style.cssText =
        "grid-column:1/-1;text-align:left;padding:10px 12px;background:rgba(255,255,255,.06);border:none;border-radius:8px;color:#ddd;cursor:pointer;margin-bottom:6px";
      b.textContent = q;
      b.onclick = () => {
        const input = document.getElementById("searchInput");
        if (input) input.value = q;
        doSmartSearch(q);
      };
      box.appendChild(b);
    });
  }

  function doSmartSearch(q) {
    q = String(q || "").trim();
    if (!q) {
      renderHistory();
      return;
    }
    const items = search(q, 48);
    renderResults(items, q);
  }

  // patch doSearch global
  window.doSearch = function (q) {
    doSmartSearch(q);
  };

  // améliore openSearch
  const origOpen = window.openSearch;
  window.openSearch = function () {
    if (typeof origOpen === "function") origOpen();
    else {
      document.getElementById("searchOverlay")?.classList.add("active");
      document.getElementById("searchInput")?.focus();
    }
    const input = document.getElementById("searchInput");
    if (input && !input.value) renderHistory();
  };

  window.vxSmartSearch = { search, didYouMean, pushHist };
})();
