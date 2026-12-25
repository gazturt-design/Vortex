const TMDB_KEY = '1f54bd990f1cdfb230adb312546d765d';
const USE_PROXY = false;
let currentPlayer = null;
let adShieldEnabled = true;
let allContent = [];
let favoriteIds = new Set(JSON.parse(localStorage.getItem('vortex_favorites') || '[]'));
let watchHistory = JSON.parse(localStorage.getItem('vortex_history') || '[]');
let currentDetailsItem = null;

function tmdbUrl(path, page = 1) {
  const base = `https://api.themoviedb.org/3${path}${path.includes('?') ? '&' : '?'}api_key=${TMDB_KEY}&language=fr-FR&page=${page}`;
  return USE_PROXY ? `/api/tmdb?url=${encodeURIComponent(base)}` : base;
}
async function tmdbFetch(path, page = 1) {
  try {
    const r = await fetch(tmdbUrl(path, page));
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; }
}

function getCache() {
  try {
    const raw = localStorage.getItem('vortex_catalog_v2');
    if (!raw) return null;
    const o = JSON.parse(raw);
    if (!o.ts || Date.now() - o.ts > 1000 * 60 * 60 * 6) return null;
    if (!Array.isArray(o.data) || o.data.length < 20) return null;
    return o;
  } catch (e) { return null; }
}
function setCache(data) {
  try { localStorage.setItem('vortex_catalog_v2', JSON.stringify({ ts: Date.now(), data })); } catch (e) {}
}

function updateProgress(cur, max, label) {
  const pct = Math.min(100, Math.round((cur / max) * 100));
  const fill = document.getElementById('progressFill');
  const percent = document.getElementById('loadingPercent');
  const text = document.getElementById('loadingText');
  if (fill) fill.style.width = pct + '%';
  if (percent) percent.textContent = pct + '%';
  if (text && label) text.textContent = label;
}
function completeProgress() {
  const box = document.getElementById('loadingContainer');
  if (box) box.classList.add('hide');
  const app = document.getElementById('nfApp');
  if (app) app.classList.add('revealed');
}

function selectPlatform(p) {
  try { localStorage.setItem('vortex_platform', p); } catch (e) {}
  document.body.classList.toggle('tv-mode', p === 'tv');
  const screen = document.getElementById('platformScreen');
  if (screen) screen.classList.add('hide');
  bootCatalog();
}

function posterUrl(path, w = 500) {
  if (!path) return '';
  if (String(path).indexOf('http') === 0) return path;
  return `https://image.tmdb.org/t/p/w${w}${path}`;
}

function createPortraitCard(m, isAnime) {
  const div = document.createElement('div');
  div.className = 'nf-card';
  const type = isAnime ? 'anime' : (m.media_type || (m.first_air_date ? 'tv' : 'movie'));
  const title = m.title || m.name || '';
  div.setAttribute('data-id', String(m.id));
  div.setAttribute('data-type', type === 'anime' ? 'tv' : (type === 'tv' ? 'tv' : 'movie'));
  div.setAttribute('data-title', title);
  div.innerHTML = `<img src="${posterUrl(m.poster_path)}" alt="" loading="lazy" decoding="async"/><div class="nf-card-overlay"><div class="nf-card-title">${title}</div></div>`;
  div.onclick = () => openDetails(m.id, type === 'anime' ? 'tv' : type);
  div.oncontextmenu = (e) => { e.preventDefault(); openDetails(m.id, type === 'anime' ? 'tv' : type); };
  return div;
}
function createWideCard(m, progress) {
  const div = document.createElement('div');
  div.className = 'nf-card nf-card-wide';
  const type = m.media_type || m.type || 'movie';
  const title = m.title || m.name || '';
  div.setAttribute('data-id', String(m.id));
  div.setAttribute('data-type', type === 'tv' || type === 'serie' ? 'tv' : 'movie');
  div.setAttribute('data-direct-play', '1');
  div.innerHTML = `<img src="${posterUrl(m.poster_path || m.poster)}" alt="" loading="lazy" decoding="async"/><div class="nf-progress" style="width:${Math.min(95, progress || 10)}%"></div><div class="nf-card-overlay"><div class="nf-card-title">${title}</div></div>`;
  div.onclick = () => play(m.id, title, type, m.season || 1, m.episode || 1, m.poster_path || m.poster || '');
  return div;
}
function createTopCard(m, rank) {
  const div = document.createElement('div');
  div.className = 'nf-card-top';
  const type = m.media_type || 'movie';
  const title = m.title || m.name || '';
  div.setAttribute('data-id', String(m.id));
  div.setAttribute('data-type', type === 'tv' ? 'tv' : 'movie');
  div.innerHTML = `<div class="nf-top-num">${rank}</div><img class="nf-top-img" src="${posterUrl(m.poster_path)}" alt="" loading="lazy" decoding="async"/>`;
  div.onclick = () => openDetails(m.id, type);
  return div;
}

function renderFavorites() {
  const existing = document.getElementById('row-fav');
  if (existing) existing.remove();
  const favs = allContent.filter(m => favoriteIds.has(String(m.id)));
  if (!favs.length) return;
  const rows = document.getElementById('nfRows');
  if (!rows) return;
  const row = document.createElement('div');
  row.className = 'nf-row';
  row.id = 'row-fav';
  row.innerHTML = `<div class="nf-row-title">Ma liste</div><div class="nf-cards" id="row-fav-cards"></div>`;
  rows.insertBefore(row, rows.firstChild);
  favs.forEach(m => document.getElementById('row-fav-cards').appendChild(createPortraitCard(m)));
}
function renderHistory() {
  const existing = document.getElementById('row-history');
  if (existing) existing.remove();
  if (!watchHistory.length) return;
  const rows = document.getElementById('nfRows');
  if (!rows) return;
  const row = document.createElement('div');
  row.className = 'nf-row';
  row.id = 'row-history';
  row.innerHTML = `<div class="nf-row-title">Continuer a regarder</div><div class="nf-cards" id="row-history-cards"></div>`;
  rows.appendChild(row);
  watchHistory.slice(0, 20).forEach(m => {
    document.getElementById('row-history-cards').appendChild(createWideCard(m, m.progress || 15));
  });
}

let _vxRenderLock = false;
async function bootCatalog() {
  if (_vxRenderLock) return;
  _vxRenderLock = true;
  try {
    const c = document.getElementById('nfRows');
    if (!c) return;
    updateProgress(5, 100, 'Chargement du catalogue...');
    const cached = getCache();
    if (cached) {
      allContent = cached.data;
      updateProgress(40, 100, 'Cache local...');
    }

    const corePaths = [
      { path: '/trending/all/week', type: null },
      { path: '/movie/popular', type: 'movie' },
      { path: '/tv/popular', type: 'tv' },
      { path: '/movie/top_rated', type: 'movie' },
      { path: '/tv/top_rated', type: 'tv' },
      { path: '/movie/now_playing', type: 'movie' },
      { path: '/tv/on_the_air', type: 'tv' }
    ];
    const coreResults = await Promise.all(corePaths.map(async ({ path, type }) => ({ data: await tmdbFetch(path, 1), type })));
    updateProgress(70, 100, 'Assemblage...');

    const seen = new Set(allContent.map(m => m.id));
    coreResults.forEach(({ data, type }) => {
      (data?.results || []).forEach(m => {
        if (!m.poster_path || m.adult || seen.has(m.id)) return;
        seen.add(m.id);
        allContent.push({ ...m, media_type: type || m.media_type || (m.first_air_date ? 'tv' : 'movie') });
      });
    });

    const genres = [28, 12, 16, 35, 80, 18, 14, 27, 878, 53, 10749, 9648];
    const extra = [];
    genres.forEach(g => {
      extra.push(tmdbFetch(`/discover/movie?with_genres=${g}&sort_by=popularity.desc`, 1).then(data => {
        (data?.results || []).forEach(m => {
          if (!m.poster_path || m.adult || seen.has(m.id)) return;
          seen.add(m.id);
          allContent.push({ ...m, media_type: 'movie' });
        });
      }));
    });
    [10759, 18, 35, 80, 9648, 10765].forEach(g => {
      extra.push(tmdbFetch(`/discover/tv?with_genres=${g}&sort_by=popularity.desc`, 1).then(data => {
        (data?.results || []).forEach(m => {
          if (!m.poster_path || m.adult || seen.has(m.id)) return;
          seen.add(m.id);
          allContent.push({ ...m, media_type: 'tv' });
        });
      }));
    });
    await Promise.all(extra);
    setCache(allContent);
    updateProgress(95, 100, 'Affichage...');
    renderRows();
    renderFavorites();
    renderHistory();
    completeProgress();
  } finally {
    _vxRenderLock = false;
  }
}

function renderRows() {
  if (_vxRenderLock && document.getElementById('nfRows')?.children.length > 5) return;
  const c = document.getElementById('nfRows');
  if (!c) return;
  // keep continue row if present
  const keep = [];
  Array.from(c.children).forEach(ch => {
    if (ch.id === 'row-continue' || ch.id === 'row-fav') keep.push(ch);
  });
  c.innerHTML = '';
  keep.forEach(ch => c.appendChild(ch));

  const list = allContent.filter(m => m.poster_path);
  const top10 = list.slice(0, 10);
  if (top10.length) {
    const row = document.createElement('div');
    row.className = 'nf-row';
    row.innerHTML = `<div class="nf-row-title">Top 10 en France aujourd'hui</div><div class="nf-cards" id="row-top"></div>`;
    c.appendChild(row);
    top10.forEach((m, i) => document.getElementById('row-top').appendChild(createTopCard(m, i + 1)));
  }

  const groups = [
    { title: 'Populaires', filter: m => true },
    { title: 'Films', filter: m => m.media_type === 'movie' },
    { title: 'Series', filter: m => m.media_type === 'tv' },
    { title: 'Action', filter: m => m.genre_ids && m.genre_ids.includes(28) },
    { title: 'Science-Fiction', filter: m => m.genre_ids && (m.genre_ids.includes(878) || m.genre_ids.includes(10765)) },
    { title: 'Comedie', filter: m => m.genre_ids && m.genre_ids.includes(35) },
    { title: 'Thriller', filter: m => m.genre_ids && m.genre_ids.includes(53) },
    { title: 'Drame', filter: m => m.genre_ids && m.genre_ids.includes(18) },
    { title: 'Horreur', filter: m => m.genre_ids && m.genre_ids.includes(27) },
    { title: 'Animation cinema', filter: m => m.media_type === 'movie' && m.genre_ids && m.genre_ids.includes(16) }
  ];

  groups.forEach((group, idx) => {
    const items = list.filter(group.filter).slice(0, 24);
    if (!items.length) return;
    const row = document.createElement('div');
    row.className = 'nf-row';
    const rowId = 'row-' + idx;
    row.innerHTML = `<div class="nf-row-title">${group.title}</div><div class="nf-cards" id="${rowId}"></div>`;
    c.appendChild(row);
    items.forEach(m => {
      const isAnime = m.original_language === 'ja' && m.genre_ids && m.genre_ids.includes(16);
      // skip pure anime rows preference handled by catalog-focus
      document.getElementById(rowId).appendChild(createPortraitCard(m, isAnime));
    });
  });
}

async function openDetails(id, type) {
  const modal = document.getElementById('detailsModal');
  if (!modal) return;
  modal.classList.add('active');
  type = (type === 'anime' || type === 'serie' || type === 'series') ? 'tv' : (type === 'tv' ? 'tv' : 'movie');
  id = parseInt(id, 10);
  if (!id) { document.getElementById('dmTitle').textContent = 'Erreur'; return; }
  currentDetailsItem = { id, type };
  document.getElementById('dmTitle').textContent = 'Chargement...';
  document.getElementById('dmMeta').innerHTML = '';
  document.getElementById('dmOverview').textContent = '';
  document.getElementById('dmEpisodes').innerHTML = '';
  document.getElementById('dmSeasons').innerHTML = '';
  document.getElementById('dmTvSection').style.display = 'none';
  let data = await tmdbFetch(`/${type}/${id}`);
  // fallback: try the other media type
  if (!data) {
    const other = type === 'tv' ? 'movie' : 'tv';
    data = await tmdbFetch(`/${other}/${id}`);
    if (data) type = other;
  }
  if (!data) { document.getElementById('dmTitle').textContent = 'Erreur'; return; }
  const title = data.title || data.name || '';
  document.getElementById('dmTitle').textContent = title;
  document.getElementById('dmOverview').textContent = data.overview || '';
  const year = (data.release_date || data.first_air_date || '').slice(0, 4);
  document.getElementById('dmMeta').textContent = [year, data.vote_average ? data.vote_average.toFixed(1) : ''].filter(Boolean).join(' · ');
  const bg = document.getElementById('dmBackdropImg');
  if (bg && data.backdrop_path) bg.src = posterUrl(data.backdrop_path, 1280);
  document.getElementById('dmPlayBtn').onclick = () => play(id, title, type, 1, 1, data.poster_path || '');
  if (type === 'tv' || type === 'anime') {
    document.getElementById('dmTvSection').style.display = 'block';
    const seasons = (data.seasons || []).filter(s => s.season_number > 0);
    const wrap = document.getElementById('dmSeasons');
    wrap.innerHTML = '';
    seasons.forEach((s, i) => {
      const b = document.createElement('button');
      b.className = 'dm-season-btn' + (i === 0 ? ' active' : '');
      b.textContent = 'S' + s.season_number;
      b.onclick = () => loadSeason(id, s.season_number, title, data.poster_path || '');
      wrap.appendChild(b);
    });
    if (seasons[0]) loadSeason(id, seasons[0].season_number, title, data.poster_path || '');
  }
}
function cleanEpisodeTitle(ep) {
  var name = (ep.name || '').trim();
  var num = ep.episode_number || '';
  if (!name || /^episode\s*\d+$/i.test(name) || /^\u00e9pisode\s*\d+$/i.test(name) || name.toLowerCase() === 'episode') {
    return 'Épisode ' + num;
  }
  return name;
}
async function loadSeason(id, season, title, poster) {
  document.querySelectorAll('.dm-season-btn').forEach(b => b.classList.toggle('active', b.textContent === 'S' + season));
  const box = document.getElementById('dmEpisodes');
  box.innerHTML = 'Chargement...';
  const data = await tmdbFetch(`/tv/${id}/season/${season}`);
  box.innerHTML = '';
  (data?.episodes || []).forEach(ep => {
    const d = document.createElement('div');
    d.className = 'dm-ep';
    var epTitle = cleanEpisodeTitle(ep);
    d.innerHTML = `<div class="dm-ep-num">${ep.episode_number}</div><div class="dm-ep-info"><div class="dm-ep-title">${epTitle}</div></div>`;
    d.onclick = () => play(id, title, 'tv', season, ep.episode_number, poster);
    box.appendChild(d);
  });
}
function closeDetails() {
  document.getElementById('detailsModal').classList.remove('active');
}
function openSearch() {
  document.getElementById('searchOverlay').classList.add('active');
  document.getElementById('searchInput')?.focus();
}
function closeSearch() {
  document.getElementById('searchOverlay').classList.remove('active');
}
async function doSearch(q) {
  const grid = document.getElementById('searchResults');
  if (!grid) return;
  if (!q || q.length < 2) { grid.innerHTML = ''; return; }
  const data = await tmdbFetch(`/search/multi?query=${encodeURIComponent(q)}`);
  grid.innerHTML = '';
  (data?.results || []).filter(m => m.poster_path && (m.media_type === 'movie' || m.media_type === 'tv')).slice(0, 30).forEach(m => {
    const type = m.media_type === 'tv' ? 'tv' : 'movie';
    grid.appendChild(createPortraitCard({ ...m, media_type: type }));
  });
}
function play(id, title, type, season, episode, poster) {
  season = Number(season) || 1;
  episode = Number(episode) || 1;
  type = (type === 'anime' || type === 'serie') ? 'tv' : (type === 'tv' ? 'tv' : 'movie');
  currentPlayer = { id, title, type, season, episode, poster };
  try {
    const hist = JSON.parse(localStorage.getItem('vortex_history') || '[]').filter(h => String(h.id) !== String(id));
    hist.unshift({ id, title, type, season, episode, poster, poster_path: poster, progress: 8, ts: Date.now() });
    localStorage.setItem('vortex_history', JSON.stringify(hist.slice(0, 40)));
    watchHistory = hist.slice(0, 40);
  } catch (e) {}
  const overlay = document.getElementById('playerOverlay');
  overlay.classList.add('active');
  document.getElementById('playerTitle').textContent = title + (type === 'tv' ? ` · S${season}E${episode}` : '');
  if (typeof window.getPlayerUrl === 'function') {
    const sel = document.getElementById('playerSource');
    const key = sel ? sel.value : 'peachify';
    document.getElementById('playerFrame').src = window.getPlayerUrl(key, currentPlayer) || window.getPlayerUrl(key, id, type, season, episode) || '';
  } else if (typeof changeSource === 'function') changeSource();
}
function closePlayer() {
  document.getElementById('playerOverlay').classList.remove('active');
  document.getElementById('playerFrame').src = '';
  currentPlayer = null;
}
function changeSource() {
  if (!currentPlayer) return;
  const sel = document.getElementById('playerSource');
  const key = sel ? sel.value : 'peachify';
  if (typeof window.getPlayerUrl === 'function') {
    document.getElementById('playerFrame').src = window.getPlayerUrl(key, currentPlayer) || window.getPlayerUrl(key, currentPlayer.id, currentPlayer.type, currentPlayer.season, currentPlayer.episode) || '';
  }
}
function toggleFullscreen() {
  const ov = document.getElementById('playerOverlay');
  if (!document.fullscreenElement) ov.requestFullscreen?.();
  else document.exitFullscreen?.();
}
function playRandom() {
  const pool = allContent.filter(m => m.poster_path);
  if (!pool.length) return;
  const m = pool[Math.floor(Math.random() * pool.length)];
  play(m.id, m.title || m.name, m.media_type || 'movie', 1, 1, m.poster_path);
}
function toggleCurrentFavorite() {
  if (!currentDetailsItem) return;
  const id = String(currentDetailsItem.id);
  if (favoriteIds.has(id)) favoriteIds.delete(id);
  else favoriteIds.add(id);
  localStorage.setItem('vortex_favorites', JSON.stringify([...favoriteIds]));
  renderFavorites();
}

window.play = play;
window.openDetails = openDetails;
window.closeDetails = closeDetails;
window.closePlayer = closePlayer;
window.changeSource = changeSource;
window.tryNextSource = function () {
  const sel = document.getElementById('playerSource');
  if (!sel) return;
  sel.selectedIndex = (sel.selectedIndex + 1) % sel.options.length;
  changeSource();
};
window.toggleFullscreen = toggleFullscreen;
window.playRandom = playRandom;
window.toggleCurrentFavorite = toggleCurrentFavorite;
window.openSearch = openSearch;
window.closeSearch = closeSearch;
window.doSearch = doSearch;
window.selectPlatform = selectPlatform;
window.createPortraitCard = createPortraitCard;
window.createTopCard = createTopCard;
window.createWideCard = createWideCard;
window.tmdbFetch = tmdbFetch;

// auto boot if platform already chosen
(function () {
  const p = localStorage.getItem('vortex_platform');
  if (p) {
    document.body.classList.toggle('tv-mode', p === 'tv');
    const screen = document.getElementById('platformScreen');
    if (screen) screen.classList.add('hide');
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootCatalog);
    else bootCatalog();
  }
})();
