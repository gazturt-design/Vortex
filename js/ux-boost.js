/** UX Boost - genres + continue + next episode */
(function () {
  var GENRES = [
    { id: 'all', label: 'Tous', type: 'all' },
    { id: 28, label: 'Action', type: 'movie' },
    { id: 35, label: 'Comedie', type: 'movie' },
    { id: 18, label: 'Drame', type: 'movie' },
    { id: 878, label: 'Sci-Fi', type: 'movie' },
    { id: 27, label: 'Horreur', type: 'movie' },
    { id: 10749, label: 'Romance', type: 'movie' },
    { id: 16, label: 'Anime', type: 'both' },
    { id: 10759, label: 'Aventure', type: 'tv' },
    { id: 80, label: 'Crime', type: 'both' },
    { id: 10765, label: 'Fantasy TV', type: 'tv' },
    { id: 'kdrama', label: 'K-Drama', type: 'tv', lang: 'ko' },
    { id: 'fr', label: 'Francais', type: 'both', lang: 'fr' }
  ];
  var nextEpTimer = null;
  var nextEpCountdown = null;

  function injectCss() {
    if (document.getElementById('uxBoostCss')) return;
    var s = document.createElement('style');
    s.id = 'uxBoostCss';
    s.textContent = '.vx-genre-bar{position:sticky;top:56px;z-index:40;display:flex;gap:8px;overflow-x:auto;padding:10px 16px 12px;background:linear-gradient(to bottom,rgba(0,0,0,.92),rgba(0,0,0,.75));backdrop-filter:blur(12px);scrollbar-width:none;border-bottom:1px solid rgba(255,255,255,.06)}.vx-genre-bar::-webkit-scrollbar{display:none}.vx-genre-chip{flex:0 0 auto;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);color:#ddd;font-size:.8rem;font-weight:600;cursor:pointer;min-height:36px}.vx-genre-chip:hover{background:rgba(255,255,255,.14);color:#fff}.vx-genre-chip.active{background:#fff;color:#000;border-color:#fff}.vx-genre-empty{padding:40px 16px;color:#888;text-align:center}#row-history .nf-row-title{display:flex;align-items:center;justify-content:space-between;padding-right:16px}#row-history .vx-clear-hist{font-size:.72rem;color:#999;background:none;border:none;text-decoration:underline;cursor:pointer}.nf-card-wide{position:relative}.nf-card-wide .vx-resume-badge{position:absolute;left:8px;top:8px;z-index:4;background:rgba(0,0,0,.75);color:#fff;font-size:.65rem;font-weight:700;padding:3px 7px;border-radius:4px}.player-header .vx-next-ep{background:#e50914;color:#fff;border:none;border-radius:8px;padding:8px 12px;font-weight:700;font-size:.78rem;cursor:pointer;min-height:40px;white-space:nowrap}.vx-next-overlay{position:absolute;right:16px;bottom:24px;z-index:5;width:min(320px,90%);background:rgba(20,20,20,.92);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:14px 16px;color:#fff;opacity:0;pointer-events:none;transform:translateY(12px);transition:opacity .35s,transform .35s}.vx-next-overlay.show{opacity:1;transform:translateY(0);pointer-events:auto}.vx-next-overlay h4{margin:0 0 6px}.vx-next-overlay p{margin:0 0 12px;font-size:.78rem;color:#aaa}.vx-next-actions{display:flex;gap:8px}.vx-next-actions button{flex:1;padding:10px;border-radius:8px;font-weight:700;cursor:pointer;border:none}.vx-next-actions .go{background:#e50914;color:#fff}.vx-next-actions .cancel{background:rgba(255,255,255,.1);color:#fff}';
    document.head.appendChild(s);
  }

  function ensureGenreBar() {
    if (document.getElementById('vxGenreBar')) return;
    var rows = document.getElementById('nfRows');
    if (!rows) return;
    var bar = document.createElement('div');
    bar.className = 'vx-genre-bar';
    bar.id = 'vxGenreBar';
    GENRES.forEach(function (g) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'vx-genre-chip' + (g.id === 'all' ? ' active' : '');
      b.textContent = g.label;
      b.onclick = function () { selectGenre(g, b); };
      bar.appendChild(b);
    });
    rows.parentNode.insertBefore(bar, rows);
  }

  function selectGenre(g, btn) {
    document.querySelectorAll('.vx-genre-chip').forEach(function (c) { c.classList.remove('active'); });
    if (btn) btn.classList.add('active');
    applyGenreFilter(g);
  }

  function matchesGenre(m, g) {
    if (!g || g.id === 'all') return true;
    var type = m.media_type || (m.first_air_date ? 'tv' : 'movie');
    if (g.type === 'movie' && type !== 'movie') return false;
    if (g.type === 'tv' && type !== 'tv') return false;
    if (g.lang) {
      if ((m.original_language || '').toLowerCase() !== g.lang) return false;
      if (g.id === 'kdrama' && type !== 'tv') return false;
      return true;
    }
    var genres = m.genre_ids || (m.genres ? m.genres.map(function (x) { return x.id; }) : []);
    return genres.indexOf(Number(g.id)) !== -1;
  }

  function applyGenreFilter(g) {
    var rows = document.getElementById('nfRows');
    if (!rows) return;
    rows.querySelectorAll('.nf-row').forEach(function (row) {
      if (row.id === 'row-history' || row.id === 'row-fav') { row.style.display = ''; return; }
      if (row.id === 'vxGenreResults') return;
      var visible = 0;
      row.querySelectorAll('.nf-card, .nf-card-top').forEach(function (card) {
        var img = card.querySelector('img');
        var titleEl = card.querySelector('.nf-card-title');
        var title = ((titleEl && titleEl.textContent) || (img && img.alt) || '').trim().toLowerCase();
        var hit = (window.allContent || []).find(function (m) {
          return ((m.title || m.name || '').toLowerCase() === title) ||
            (img && m.poster_path && img.src.indexOf(String(m.poster_path).replace(/^\//, '')) !== -1);
        });
        var ok = !hit ? g.id === 'all' : matchesGenre(hit, g);
        card.style.display = ok ? '' : 'none';
        if (ok) visible++;
      });
      row.style.display = (g.id === 'all' || visible > 0) ? '' : 'none';
    });
    var strip = document.getElementById('vxGenreResults');
    if (g.id === 'all') { if (strip) strip.remove(); return; }
    if (!strip) {
      strip = document.createElement('div');
      strip.className = 'nf-row';
      strip.id = 'vxGenreResults';
      rows.insertBefore(strip, rows.firstChild);
    }
    var pool = (window.allContent || []).filter(function (m) { return m.poster_path && matchesGenre(m, g); }).slice(0, 80);
    if (!pool.length) {
      strip.innerHTML = '<div class="vx-genre-empty">Rien pour "' + g.label + '".</div>';
      return;
    }
    strip.innerHTML = '<div class="nf-row-title">' + g.label + '</div><div class="nf-cards" id="vxGenreCards"></div>';
    var box = document.getElementById('vxGenreCards');
    pool.forEach(function (m) {
      if (typeof createPortraitCard === 'function') box.appendChild(createPortraitCard(m));
      else {
        var d = document.createElement('div');
        d.className = 'nf-card';
        d.innerHTML = m.poster_path ? '<img src="https://image.tmdb.org/t/p/w500' + m.poster_path + '" alt=""/>' : '';
        d.onclick = function () { openDetails(m.id, m.media_type || 'movie'); };
        box.appendChild(d);
      }
    });
  }

  function enhanceHistory() {
    try { if (typeof renderHistoryRow === 'function') renderHistoryRow(); } catch (e) {}
    var row = document.getElementById('row-history');
    if (!row) return;
    var rows = document.getElementById('nfRows');
    if (rows && rows.firstChild !== row) rows.insertBefore(row, rows.firstChild);
    var title = row.querySelector('.nf-row-title');
    if (title && !title.querySelector('.vx-clear-hist')) {
      title.innerHTML = 'Continuer a regarder <button type="button" class="vx-clear-hist">Effacer</button>';
      title.querySelector('.vx-clear-hist').onclick = function (e) {
        e.stopPropagation();
        try {
          localStorage.setItem('vortex_history', '[]');
          if (typeof watchHistory !== 'undefined') watchHistory.length = 0;
        } catch (err) {}
        row.remove();
      };
    }
    var hist = window.watchHistory || JSON.parse(localStorage.getItem('vortex_history') || '[]');
    row.querySelectorAll('.nf-card-wide').forEach(function (card, i) {
      if (card.querySelector('.vx-resume-badge')) return;
      var h = hist[i];
      if (!h) return;
      var badge = document.createElement('div');
      badge.className = 'vx-resume-badge';
      badge.textContent = (h.media_type === 'tv' || h.season)
        ? ('S' + (h.season || 1) + ' E' + (h.episode || h.ep || 1))
        : (Math.round(h.progress || 15) + '%');
      card.appendChild(badge);
    });
  }

  function trackProgress() {
    if (!window.currentPlayer) return;
    var p = window.currentPlayer;
    var item = {
      id: p.id, title: p.title, media_type: p.type, poster_path: p.poster || '',
      progress: Math.min(95, (p._progress || 15) + 5),
      season: p.season || 1, episode: p.ep || 1, t: Date.now()
    };
    p._progress = item.progress;
    if (typeof addToHistory === 'function') addToHistory(item);
  }

  function ensureNextControls() {
    var header = document.querySelector('.player-header');
    if (!header || document.getElementById('vxNextEpBtn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'vxNextEpBtn';
    btn.className = 'vx-next-ep';
    btn.textContent = 'Episode suivant';
    btn.style.display = 'none';
    btn.onclick = function () { goNextEpisode(); };
    header.appendChild(btn);
    var host = (document.getElementById('playerFrame') && document.getElementById('playerFrame').parentElement) || document.getElementById('playerOverlay');
    if (host && !document.getElementById('vxNextOverlay')) {
      var ov = document.createElement('div');
      ov.id = 'vxNextOverlay';
      ov.className = 'vx-next-overlay';
      ov.innerHTML = '<h4>Prochain episode</h4><p id="vxNextLabel">...</p><div class="vx-next-actions"><button type="button" class="cancel" id="vxNextCancel">Annuler</button><button type="button" class="go" id="vxNextGo">Lire</button></div>';
      host.style.position = host.style.position || 'relative';
      host.appendChild(ov);
      document.getElementById('vxNextCancel').onclick = hideNextOverlay;
      document.getElementById('vxNextGo').onclick = function () { goNextEpisode(); };
    }
  }

  function hideNextOverlay() {
    clearInterval(nextEpCountdown); nextEpCountdown = null;
    clearTimeout(nextEpTimer); nextEpTimer = null;
    var ov = document.getElementById('vxNextOverlay');
    if (ov) ov.classList.remove('show');
  }

  async function resolveNextEpisode(p) {
    if (!p || p.type !== 'tv') return null;
    var season = p.season || 1;
    var ep = p.ep || 1;
    try {
      var r = await fetch('https://api.themoviedb.org/3/tv/' + p.id + '/season/' + season + '?api_key=1f54bd990f1cdfb230adb312546d765d&language=fr-FR');
      var data = await r.json();
      var next = (data.episodes || []).find(function (e) { return e.episode_number === ep + 1; });
      if (next) return { season: season, ep: next.episode_number, name: next.name || ('Episode ' + next.episode_number) };
      var r2 = await fetch('https://api.themoviedb.org/3/tv/' + p.id + '?api_key=1f54bd990f1cdfb230adb312546d765d&language=fr-FR');
      var show = await r2.json();
      if ((show.number_of_seasons || 0) > season) return { season: season + 1, ep: 1, name: 'Saison ' + (season + 1) + ' Episode 1' };
    } catch (e) {}
    return null;
  }

  async function refreshNextBtn() {
    ensureNextControls();
    var btn = document.getElementById('vxNextEpBtn');
    if (!btn) return;
    var p = window.currentPlayer;
    if (!p || p.type !== 'tv') { btn.style.display = 'none'; hideNextOverlay(); return; }
    var next = await resolveNextEpisode(p);
    p._next = next;
    if (!next) { btn.style.display = 'none'; return; }
    btn.style.display = '';
    btn.textContent = 'Suivant S' + next.season + 'E' + next.ep;
  }

  function goNextEpisode() {
    var p = window.currentPlayer;
    if (!p || !p._next) return;
    hideNextOverlay();
    var n = p._next;
    if (typeof play === 'function') play(p.id, p.title, 'tv', n.season, n.ep, p.poster || '');
  }

  function scheduleAutoNext() {
    clearTimeout(nextEpTimer);
    hideNextOverlay();
    var p = window.currentPlayer;
    if (!p || p.type !== 'tv') return;
    nextEpTimer = setTimeout(async function () {
      if (!window.currentPlayer || window.currentPlayer.id !== p.id) return;
      await refreshNextBtn();
      if (!window.currentPlayer || !window.currentPlayer._next) return;
      var ov = document.getElementById('vxNextOverlay');
      var label = document.getElementById('vxNextLabel');
      if (!ov) return;
      var left = 8;
      var n = window.currentPlayer._next;
      var tick = function () {
        if (label) label.textContent = 'S' + n.season + 'E' + n.ep + ' - ' + n.name + ' (' + left + 's)';
        if (left <= 0) { goNextEpisode(); return; }
        left -= 1;
      };
      ov.classList.add('show');
      tick();
      nextEpCountdown = setInterval(tick, 1000);
    }, 22 * 60 * 1000);
  }

  function patchPlay() {
    if (window.__vxUxPlayPatched) return;
    window.__vxUxPlayPatched = true;
    var prev = window.play;
    if (typeof prev === 'function') {
      window.play = function () {
        var r = prev.apply(this, arguments);
        setTimeout(function () { refreshNextBtn(); scheduleAutoNext(); trackProgress(); enhanceHistory(); }, 200);
        clearInterval(window.__vxProgPulse);
        window.__vxProgPulse = setInterval(trackProgress, 120000);
        return r;
      };
    }
    var prevClose = window.closePlayer;
    if (typeof prevClose === 'function') {
      window.closePlayer = function () {
        hideNextOverlay();
        clearInterval(window.__vxProgPulse);
        trackProgress();
        var r = prevClose.apply(this, arguments);
        setTimeout(enhanceHistory, 100);
        return r;
      };
    }
  }

  function boot(n) {
    n = n || 0;
    injectCss();
    patchPlay();
    ensureGenreBar();
    ensureNextControls();
    enhanceHistory();
    if (n < 20) setTimeout(function () { boot(n + 1); }, 800);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 600); });
  else setTimeout(boot, 600);
  setTimeout(enhanceHistory, 4000);
  setTimeout(enhanceHistory, 9000);
})();
