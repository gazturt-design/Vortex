const TMDB_KEY = '1f54bd990f1cdfb230adb312546d765d';
const USE_PROXY = true;
let currentPlayer = null;
let adShieldEnabled = true;
let allContent = [];
let favoriteIds = new Set(JSON.parse(localStorage.getItem('vortex_favs') || '[]'));
let watchHistory = JSON.parse(localStorage.getItem('vortex_history') || '[]');
let currentDetailsItem = null;
let currentIsAnime = false;
let authMode = 'login';
let proxyMode = 'fetch';
let _sourceTimer = null;
let _sourceIdx = 0;

const SOURCE_ORDER = ['vidsrc_to','vidsrc_me','2embed','autoembed','vidlink','nontongo','vidsrc_cc','multiembed','peachify'];

function cycleProxyMode() { proxyMode = proxyMode === 'fetch' ? 'shell' : 'fetch'; return proxyMode; }
function proxyEmbed(url) {
  if (!USE_PROXY || !url) return url;
  return '/api/watch?u=' + encodeURIComponent(url) + '&mode=' + (proxyMode || 'fetch');
}

function getPlayerUrl(source, id, type = 'movie', season = 1, ep = 1) {
  const urls = {
    vidsrc_to:  { movie: `https://vidsrc.to/embed/movie/${id}`, tv: `https://vidsrc.to/embed/tv/${id}/${season}/${ep}` },
    vidsrc_me:  { movie: `https://vidsrc.me/embed/movie?tmdb=${id}`, tv: `https://vidsrc.me/embed/tv?tmdb=${id}&season=${season}&episode=${ep}` },
    '2embed':   { movie: `https://www.2embed.cc/embed/${id}`, tv: `https://www.2embed.cc/embedtv/${id}&s=${season}&e=${ep}` },
    autoembed:  { movie: `https://autoembed.co/movie/tmdb/${id}`, tv: `https://autoembed.co/tv/tmdb/${id}-${season}-${ep}` },
    vidlink:    { movie: `https://vidlink.pro/movie/${id}`, tv: `https://vidlink.pro/tv/${id}/${season}/${ep}` },
    nontongo:   { movie: `https://nontongo.win/embed/movie/${id}`, tv: `https://nontongo.win/embed/tv/${id}/${season}/${ep}` },
    vidsrc_cc:  { movie: `https://vidsrc.cc/v2/embed/movie/${id}`, tv: `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${ep}` },
    multiembed: { movie: `https://multiembed.mov/?video_id=${id}&tmdb=1`, tv: `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${season}&e=${ep}` },
    peachify:   { movie: `https://peachify.top/embed/movie/${id}`, tv: `https://peachify.top/embed/tv/${id}/${season}/${ep}` },
  };
  const entry = urls[source] || urls.vidsrc_to;
  return type === 'tv' ? entry.tv : entry.movie;
}

async function persistFavoritesToStore() {
  if (typeof Store === 'undefined' || !Store._userId) return;
  try {
    const existing = Store._data.watchlist || [];
    const byId = new Map(existing.map(x => [String(x.id || x), typeof x === 'object' ? x : { id: x }]));
    for (const id of favoriteIds) {
      if (!byId.has(String(id))) byId.set(String(id), { id, title: '', type: 'movie', poster: '', t: Date.now() });
    }
    for (const id of [...byId.keys()]) {
      if (!favoriteIds.has(String(id))) byId.delete(String(id));
    }
    Store._data.watchlist = [...byId.values()];
    await Store._upsert?.();
  } catch (e) { console.warn(e); }
}

function openAccount() {
  const u = Auth?._user;
  if (u) {
    if (confirm('Connecté: ' + (u.email || u.name) + '\n\nSe déconnecter ?')) {
      Auth.logout?.().then(() => location.reload());
    }
    return;
  }
  const el = document.getElementById('authOverlay');
  if (el) { el.style.display = 'flex'; authMode = 'login'; updateAuthForm(); }
}

function updateAuthForm() {
  const name = document.getElementById('authName');
  const sub = document.getElementById('authSubtitle');
  const tog = document.getElementById('authToggleMode');
  if (authMode === 'register') {
    if (name) name.style.display = 'block';
    if (sub) sub.textContent = 'Créer un compte';
    if (tog) tog.textContent = 'Déjà un compte ? Connexion';
  } else {
    if (name) name.style.display = 'none';
    if (sub) sub.textContent = 'Connexion';
    if (tog) tog.textContent = 'Créer un compte';
  }
  const err = document.getElementById('authErr');
  if (err) err.textContent = '';
}

function closeAuth() {
  const el = document.getElementById('authOverlay');
  if (el) el.style.display = 'none';
}

function wireAuthUI() {
  document.getElementById('authToggleMode')?.addEventListener('click', () => {
    authMode = authMode === 'login' ? 'register' : 'login';
    updateAuthForm();
  });
  document.getElementById('authCloseBtn')?.addEventListener('click', closeAuth);
  document.getElementById('authLoginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('authEmail').value.trim();
    const pass = document.getElementById('authPass').value;
    const name = document.getElementById('authName').value.trim();
    const err = document.getElementById('authErr');
    err.textContent = '…';
    try {
      if (!Auth?.configured?.()) throw new Error('Auth non configurée');
      let res;
      if (authMode === 'register') res = await Auth.register(email, pass, name || email.split('@')[0]);
      else res = await Auth.login(email, pass);
      if (!res?.ok) throw new Error(res?.error || 'Erreur');
      if (res.needsConfirm) { err.textContent = res.message || 'Vérifie ton e-mail'; return; }
      const user = res.user || Auth._user;
      if (user) {
        Cookie.set?.('vx_uid', user.id, 30);
        document.getElementById('nfAvatar').textContent = (user.name || user.email || 'V')[0].toUpperCase();
        await Store.init?.(user);
        const remoteIds = (Store._data.watchlist || []).map(x => String(x.id || x));
        favoriteIds = new Set([...favoriteIds, ...remoteIds]);
        Store._data.watchlist = [...favoriteIds].map(id => ({ id, title: '', type: 'movie', poster: '', t: Date.now() }));
        await Store._upsert?.();
        localStorage.setItem('vortex_favs', JSON.stringify([...favoriteIds]));
        renderFavoritesRow?.();
        closeAuth();
      }
      err.textContent = '';
    } catch (ex) { err.textContent = ex.message || 'Erreur'; }
  });
  document.getElementById('cookieAccept')?.addEventListener('click', () => {
    Cookie.accept?.();
    document.getElementById('cookieBar').style.display = 'none';
  });
  document.getElementById('cookieReject')?.addEventListener('click', () => {
    Cookie.reject?.();
    document.getElementById('cookieBar').style.display = 'none';
  });
}

const IMG = 'https://image.tmdb.org/t/p/w500';
const IMG_BIG = 'https://image.tmdb.org/t/p/original';

function play(id, title, type = 'movie', season = 1, ep = 1, poster = '') {
  currentPlayer = { id, title, type, season, ep, poster };
  clearTimeout(_sourceTimer);
  const sel = document.getElementById('playerSource');
  if (sel) {
    const i = SOURCE_ORDER.indexOf(sel.value);
    _sourceIdx = i >= 0 ? i : 0;
    sel.value = SOURCE_ORDER[_sourceIdx];
  }
  loadCurrentSource();
  document.getElementById('playerOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
  addToHistory({ id, title, media_type: type, poster_path: poster, progress: 15, season, episode: ep });
  updateAdShield();
}

function loadCurrentSource() {
  if (!currentPlayer) return;
  clearTimeout(_sourceTimer);
  const { id, title, type, season, ep } = currentPlayer;
  const sel = document.getElementById('playerSource');
  const source = SOURCE_ORDER[_sourceIdx] || 'vidsrc_to';
  if (sel) sel.value = source;
  document.getElementById('playerTitle').textContent =
    title + (type === 'tv' ? ` · S${season}E${ep}` : '') + ` · ${source}/${proxyMode || 'fetch'}`;
  document.getElementById('playerFrame').src = proxyEmbed(getPlayerUrl(source, id, type, season, ep));
  _sourceTimer = setTimeout(() => { tryNextSource(); }, 9000);
}

function tryNextSource() {
  if (!currentPlayer) return;
  _sourceIdx = (_sourceIdx + 1) % SOURCE_ORDER.length;
  if (_sourceIdx === 0) cycleProxyMode?.();
  loadCurrentSource();
}

function changeSource() {
  if (!currentPlayer) return;
  const sel = document.getElementById('playerSource');
  const source = sel ? sel.value : 'vidsrc_to';
  const i = SOURCE_ORDER.indexOf(source);
  _sourceIdx = i >= 0 ? i : 0;
  cycleProxyMode?.();
  loadCurrentSource();
}

function closePlayer() {
  clearTimeout(_sourceTimer);
  document.getElementById('playerOverlay').classList.remove('active');
  document.getElementById('playerFrame').src = '';
  document.body.style.overflow = '';
}

function toggleFullscreen() {
  const el = document.getElementById('playerOverlay');
  if (!document.fullscreenElement) el.requestFullscreen?.();
  else document.exitFullscreen?.();
}

function toggleAdShield() {
  adShieldEnabled = !adShieldEnabled;
  updateAdShield();
}
function updateAdShield() {
  const btn = document.getElementById('adShieldBtn');
  const shield = document.getElementById('adShield');
  if (btn) btn.style.background = adShieldEnabled ? 'rgba(229,9,20,0.4)' : 'rgba(255,255,255,0.1)';
  if (shield) shield.classList.toggle('enabled', adShieldEnabled);
}

async function tmdbFetch(path, page = 1) {
  const sep = path.includes('?') ? '&' : '?';
  try {
    const r = await fetch(`https://api.themoviedb.org/3${path}${sep}api_key=${TMDB_KEY}&language=fr-FR&page=${page}`);
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function updateProgress(cur, max, text) {
  const pct = Math.min(100, Math.round((cur / max) * 100));
  const fill = document.getElementById('progressFill');
  const p = document.getElementById('loadingPercent');
  const t = document.getElementById('loadingText');
  if (fill) fill.style.width = pct + '%';
  if (p) p.textContent = pct + '%';
  if (t && text) t.textContent = text;
}
function completeProgress() {
  const c = document.getElementById('loadingContainer');
  if (c) setTimeout(() => c.classList.add('hide'), 400);
}

function getCache() {
  try {
    const raw = localStorage.getItem('vortex_catalog_v2');
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (Date.now() - data.t > 6 * 3600 * 1000) return null;
    return data;
  } catch { return null; }
}
function setCache(data) {
  try { localStorage.setItem('vortex_catalog_v2', JSON.stringify({ t: Date.now(), data })); } catch {}
}

function loadFavorites() {
  favoriteIds = new Set(JSON.parse(localStorage.getItem('vortex_favs') || '[]'));
}
function saveFavorites() {
  localStorage.setItem('vortex_favs', JSON.stringify([...favoriteIds]));
  if (Cookie?.consent?.() !== '0') Cookie.set?.('vx_favs', JSON.stringify([...favoriteIds]), 30);
  persistFavoritesToStore();
}
function loadHistory() {
  watchHistory = JSON.parse(localStorage.getItem('vortex_history') || '[]');
}
function addToHistory(item) {
  watchHistory = watchHistory.filter(h => String(h.id) !== String(item.id));
  watchHistory.unshift(item);
  watchHistory = watchHistory.slice(0, 30);
  localStorage.setItem('vortex_history', JSON.stringify(watchHistory));
  renderHistoryRow();
}

function createPortraitCard(m, isAnime) {
  const div = document.createElement('div');
  div.className = 'nf-card';
  const title = m.title || m.name || '';
  const poster = m.poster_path ? IMG + m.poster_path : '';
  div.innerHTML = `
    ${isAnime ? '<div class="anime-badge">ANIME</div>' : ''}
    <button class="nf-card-fav-btn ${favoriteIds.has(String(m.id)) ? 'active' : ''}" data-id="${m.id}">${favoriteIds.has(String(m.id)) ? '❤' : '♡'}</button>
    ${poster ? `<img src="${poster}" alt="${title}" loading="lazy" />` : '<div style="height:100%;display:grid;place-items:center;color:#666;font-size:12px;padding:8px;text-align:center">' + title + '</div>'}
    <div class="nf-card-overlay"><div class="nf-card-title">${title}</div></div>`;
  div.onclick = (e) => {
    if (e.target.closest('.nf-card-fav-btn')) {
      e.stopPropagation();
      const id = String(m.id);
      if (favoriteIds.has(id)) favoriteIds.delete(id); else favoriteIds.add(id);
      saveFavorites();
      renderFavoritesRow();
      e.target.textContent = favoriteIds.has(id) ? '❤' : '♡';
      e.target.classList.toggle('active', favoriteIds.has(id));
      return;
    }
    openDetails(m.id, m.media_type || 'movie');
  };
  return div;
}

function createWideCard(m, progress) {
  const div = document.createElement('div');
  div.className = 'nf-card nf-card-wide';
  const title = m.title || m.name || '';
  const poster = m.poster_path ? IMG + m.poster_path : '';
  div.innerHTML = `${poster ? `<img src="${poster}" alt="${title}" loading="lazy"/>` : ''}<div class="nf-progress" style="width:${progress||15}%"></div><div class="nf-card-overlay"><div class="nf-card-title">${title}</div></div>`;
  div.onclick = () => play(m.id, title, m.media_type || 'movie', m.season || 1, m.episode || 1, m.poster_path);
  return div;
}

function createTopCard(m, n) {
  const wrap = document.createElement('div');
  wrap.className = 'nf-card-top';
  const poster = m.poster_path ? IMG + m.poster_path : '';
  wrap.innerHTML = `<div class="nf-top-num">${n}</div><img class="nf-top-img" src="${poster}" alt="" loading="lazy"/>`;
  wrap.onclick = () => openDetails(m.id, m.media_type || 'movie');
  return wrap;
}

function renderFavoritesRow() {
  const existing = document.getElementById('row-fav');
  if (existing) existing.remove();
  const favs = allContent.filter(m => favoriteIds.has(String(m.id)));
  if (!favs.length) return;
  const rows = document.getElementById('nfRows');
  const row = document.createElement('div');
  row.className = 'nf-row';
  row.id = 'row-fav';
  row.innerHTML = `<div class="nf-row-title">❤ Ma Liste</div><div class="nf-cards" id="row-fav-cards"></div>`;
  rows.insertBefore(row, rows.firstChild);
  favs.forEach(m => document.getElementById('row-fav-cards').appendChild(createPortraitCard(m)));
}

function renderHistoryRow() {
  const existing = document.getElementById('row-history');
  if (existing) existing.remove();
  if (!watchHistory.length) return;
  const rows = document.getElementById('nfRows');
  const row = document.createElement('div');
  row.className = 'nf-row';
  row.id = 'row-history';
  row.innerHTML = `<div class="nf-row-title">▶️ Continuer à regarder</div><div class="nf-cards" id="row-history-cards"></div>`;
  rows.insertBefore(row, rows.firstChild);
  watchHistory.slice(0, 10).forEach(m => {
    document.getElementById('row-history-cards').appendChild(createWideCard(m, m.progress || 15));
  });
}

async function buildMassiveCatalog() {
  const c = document.getElementById('nfRows');
  c.innerHTML = '';
  const cached = getCache();
  if (cached) {
    allContent = cached.data;
    updateProgress(50, 100, `Cache (${allContent.length} titres)...`);
    renderAllRows();
    updateProgress(100, 100, 'Prêt');
    completeProgress();
    return;
  }
  const seenIds = new Set();
  updateProgress(10, 100, 'Titres populaires...');
  const corePaths = [
    { path: '/trending/all/week', type: null },
    { path: '/movie/popular', type: 'movie' },
    { path: '/tv/popular', type: 'tv' },
    { path: '/movie/top_rated', type: 'movie' },
    { path: '/tv/top_rated', type: 'tv' },
    { path: '/trending/movie/week', type: 'movie' },
    { path: '/trending/tv/week', type: 'tv' }
  ];
  const coreResults = await Promise.all(corePaths.map(async ({ path, type }) => ({ data: await tmdbFetch(path, 1), type })));
  coreResults.forEach(({ data, type }) => {
    if (!data?.results) return;
    data.results.forEach(m => {
      if (m.poster_path && !seenIds.has(String(m.id))) {
        seenIds.add(String(m.id));
        allContent.push({ ...m, media_type: type || m.media_type || 'movie' });
      }
    });
  });
  renderAllRows();
  updateProgress(40, 100, 'Catalogues...');
  const genresMovie = [28, 12, 16, 35, 80, 18, 878, 10749, 53];
  const genresTV = [10759, 16, 35, 80, 18, 9648, 10765];
  const decades = [
    { gte: '2015-01-01', lte: '2025-12-31' },
    { gte: '2000-01-01', lte: '2014-12-31' },
    { gte: '1980-01-01', lte: '1999-12-31' }
  ];
  const extraTasks = [];
  for (const g of genresMovie) for (const d of decades)
    extraTasks.push({ type: 'movie', path: `/discover/movie?with_genres=${g}&primary_release_date.gte=${d.gte}&primary_release_date.lte=${d.lte}&sort_by=popularity.desc` });
  for (const g of genresTV) for (const d of decades)
    extraTasks.push({ type: 'tv', path: `/discover/tv?with_genres=${g}&first_air_date.gte=${d.gte}&first_air_date.lte=${d.lte}&sort_by=popularity.desc` });
  const BATCH = 6;
  for (let i = 0; i < extraTasks.length; i += BATCH) {
    const batch = extraTasks.slice(i, i + BATCH);
    const results = await Promise.all(batch.map(async task => ({ data: await tmdbFetch(task.path, 1), type: task.type })));
    results.forEach(({ data, type }) => {
      if (!data?.results) return;
      data.results.forEach(m => {
        if (m.poster_path && !seenIds.has(String(m.id))) {
          seenIds.add(String(m.id));
          allContent.push({ ...m, media_type: type });
        }
      });
    });
    updateProgress(40 + Math.round((i / extraTasks.length) * 50), 100, 'Chargement...');
    await sleep(40);
  }
  setCache(allContent);
  renderAllRows();
  updateProgress(100, 100, 'Prêt');
  setTimeout(completeProgress, 200);
}

function renderAllRows() {
  const c = document.getElementById('nfRows');
  c.innerHTML = '';
  renderFavoritesRow();
  renderHistoryRow();
  const top10 = allContent.filter(m => m.poster_path).slice(0, 10);
  if (top10.length) {
    const row = document.createElement('div');
    row.className = 'nf-row';
    row.innerHTML = `<div class="nf-row-title">Top 10 en France aujourd'hui</div><div class="nf-cards" id="row-top"></div>`;
    c.appendChild(row);
    top10.forEach((m, i) => document.getElementById('row-top').appendChild(createTopCard(m, i + 1)));
  }
  const groups = [
    { title: '🎬 Films populaires', filter: m => m.media_type === 'movie' },
    { title: '📺 Séries populaires', filter: m => m.media_type === 'tv' },
    { title: '🎌 Anime', filter: m => m.media_type === 'tv' && m.original_language === 'ja' && m.genre_ids && m.genre_ids.includes(16) },
    { title: '💥 Action', filter: m => m.genre_ids && m.genre_ids.includes(28) },
    { title: '😂 Comédies', filter: m => m.genre_ids && m.genre_ids.includes(35) },
    { title: '🚀 Science-Fiction', filter: m => m.genre_ids && m.genre_ids.includes(878) },
    { title: '🎭 Drames', filter: m => m.genre_ids && m.genre_ids.includes(18) },
    { title: '🎨 Animation', filter: m => m.genre_ids && m.genre_ids.includes(16) }
  ];
  groups.forEach((group, idx) => {
    const items = allContent.filter(group.filter).filter(m => m.poster_path).slice(0, 30);
    if (!items.length) return;
    const row = document.createElement('div');
    row.className = 'nf-row';
    const rowId = 'row-' + idx;
    row.innerHTML = `<div class="nf-row-title">${group.title}</div><div class="nf-cards" id="${rowId}"></div>`;
    c.appendChild(row);
    items.forEach(m => {
      const isAnime = m.original_language === 'ja' && m.genre_ids && m.genre_ids.includes(16);
      document.getElementById(rowId).appendChild(createPortraitCard(m, isAnime));
    });
  });
}

async function openDetails(id, type) {
  const modal = document.getElementById('detailsModal');
  modal.classList.add('active');
  currentDetailsItem = { id: parseInt(id), type };
  document.getElementById('dmTitle').textContent = 'Chargement...';
  document.getElementById('dmOverview').textContent = '';
  document.getElementById('dmMeta').innerHTML = '';
  document.getElementById('dmTvSection').style.display = 'none';
  document.getElementById('dmSimilarSection').style.display = 'none';
  document.getElementById('dmEpisodes').innerHTML = '';
  document.getElementById('dmSeasons').innerHTML = '';
  const data = await tmdbFetch(`/${type}/${id}`);
  if (!data) { document.getElementById('dmTitle').textContent = 'Erreur'; return; }
  const title = data.title || data.name;
  const isAnime = data.original_language === 'ja' && data.genres && data.genres.some(g => g.id === 16);
  currentIsAnime = isAnime;
  currentDetailsItem = { id: data.id, type, title, poster_path: data.poster_path, overview: data.overview, media_type: type };
  const sourceSelect = document.getElementById('playerSource');
  if (sourceSelect) sourceSelect.value = 'vidsrc_to';
  document.getElementById('dmTitle').textContent = title;
  document.getElementById('dmOverview').textContent = data.overview || 'Aucun synopsis.';
  document.getElementById('dmBackdropImg').src = data.backdrop_path ? IMG_BIG + data.backdrop_path : '';
  document.getElementById('dmMeta').innerHTML = `
    <span>⭐ ${data.vote_average ? data.vote_average.toFixed(1) : 'N/A'}/10</span>
    <span>${(data.release_date || data.first_air_date || '').split('-')[0]}</span>
    ${type === 'tv' ? `<span>📺 ${data.number_of_seasons} saison(s)</span>` : '<span>🎬 Film</span>'}`;
  const favBtn = document.getElementById('dmFavBtn');
  favBtn.classList.toggle('active', favoriteIds.has(String(data.id)));
  favBtn.textContent = favoriteIds.has(String(data.id)) ? '❤ Ma Liste' : '♡ Ma Liste';
  document.getElementById('dmPlayBtn').onclick = () => {
    if (type === 'movie') play(id, title, 'movie', 1, 1, data.poster_path);
    else play(id, title, 'tv', 1, 1, data.poster_path);
  };
  if (type === 'tv' && data.seasons) {
    document.getElementById('dmTvSection').style.display = 'block';
    const seasons = data.seasons.filter(s => s.season_number > 0);
    seasons.forEach((s, i) => {
      const btn = document.createElement('button');
      btn.className = 'dm-season-btn' + (i === 0 ? ' active' : '');
      btn.textContent = s.name || `Saison ${s.season_number}`;
      btn.onclick = () => {
        document.querySelectorAll('.dm-season-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        loadEpisodes(id, s.season_number);
      };
      document.getElementById('dmSeasons').appendChild(btn);
    });
    if (seasons[0]) loadEpisodes(id, seasons[0].season_number);
  }
}

async function loadEpisodes(id, seasonNum) {
  const container = document.getElementById('dmEpisodes');
  container.innerHTML = '<div class="dm-ep-loader">Chargement...</div>';
  const data = await tmdbFetch(`/tv/${id}/season/${seasonNum}`);
  if (!data?.episodes) { container.innerHTML = '<div class="dm-ep-loader">Erreur</div>'; return; }
  container.innerHTML = '';
  data.episodes.forEach(ep => {
    const div = document.createElement('div');
    div.className = 'dm-episode';
    div.innerHTML = `<div class="dm-ep-num">${ep.episode_number}</div><div class="dm-ep-info"><div class="dm-ep-title">${ep.name || 'Épisode ' + ep.episode_number}</div><div class="dm-ep-overview">${ep.overview || ''}</div></div>`;
    div.onclick = () => play(id, document.getElementById('dmTitle').textContent, 'tv', seasonNum, ep.episode_number, currentDetailsItem.poster_path);
    container.appendChild(div);
  });
}

function closeDetails() {
  document.getElementById('detailsModal').classList.remove('active');
  currentDetailsItem = null;
}

function toggleCurrentFavorite() {
  if (!currentDetailsItem) return;
  const id = String(currentDetailsItem.id);
  if (favoriteIds.has(id)) favoriteIds.delete(id); else favoriteIds.add(id);
  saveFavorites();
  const favBtn = document.getElementById('dmFavBtn');
  favBtn.textContent = favoriteIds.has(id) ? '❤ Ma Liste' : '♡ Ma Liste';
  renderFavoritesRow();
}

function openSearch() {
  document.getElementById('searchOverlay').classList.add('active');
  document.getElementById('searchInput').focus();
}
function closeSearch() {
  document.getElementById('searchOverlay').classList.remove('active');
}
function doSearch(q) {
  const grid = document.getElementById('searchResults');
  grid.innerHTML = '';
  q = (q || '').trim().toLowerCase();
  if (q.length < 2) return;
  allContent.filter(m => ((m.title || m.name || '').toLowerCase().includes(q))).slice(0, 40).forEach(m => {
    grid.appendChild(createPortraitCard(m));
  });
}

function playRandom() {
  const pool = allContent.filter(m => m.poster_path);
  if (!pool.length) return;
  const m = pool[Math.floor(Math.random() * pool.length)];
  play(m.id, m.title || m.name, m.media_type || 'movie', 1, 1, m.poster_path);
}

function selectPlatform(p) {
  localStorage.setItem('vortex_platform', p);
  Cookie?.remember?.('platform', p);
  document.getElementById('platformScreen').classList.add('hide');
  setTimeout(() => {
    document.getElementById('platformScreen').style.display = 'none';
    document.getElementById('nfApp').classList.add('revealed');
    if (p === 'tv') document.body.classList.add('tv-mode');
    startApp();
  }, 600);
}

async function startApp() {
  wireAuthUI();
  loadFavorites();
  loadHistory();
  if (typeof Cookie !== 'undefined' && !Cookie.consent()) {
    const bar = document.getElementById('cookieBar');
    if (bar) bar.style.display = 'flex';
  }
  try {
    if (typeof Auth !== 'undefined' && Auth.configured?.()) {
      const user = await Auth.init();
      if (user) {
        document.getElementById('nfAvatar').textContent = (user.name || user.email || 'V')[0].toUpperCase();
        await Store.init?.(user);
        const remote = (Store._data.watchlist || []).map(x => String(x.id || x));
        if (remote.length) {
          favoriteIds = new Set([...favoriteIds, ...remote]);
          localStorage.setItem('vortex_favs', JSON.stringify([...favoriteIds]));
        }
      }
    }
  } catch (e) { console.warn('auth', e); }
  await buildMassiveCatalog();
  updateAdShield();
}

const saved = localStorage.getItem('vortex_platform');
if (saved) {
  document.getElementById('platformScreen').style.display = 'none';
  document.getElementById('nfApp').classList.add('revealed');
  if (saved === 'tv') document.body.classList.add('tv-mode');
  startApp();
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closePlayer(); closeDetails(); closeSearch(); closeAuth(); }
});
