/** UX Plus - mood, skip 90s, player memory, deep links */
(function () {
  var MOODS = [
    { id: 'all', label: 'Tous' },
    { id: 'chill', label: 'Chill', genres: [35, 10751, 16, 10749] },
    { id: 'intense', label: 'Intense', genres: [28, 53, 80, 18] },
    { id: 'fun', label: 'Fun', genres: [35, 12, 16, 10751] },
    { id: 'horror', label: 'Horreur', genres: [27, 53, 9648] }
  ];
  var MEM = 'vortex_player_mem_v1';

  function css() {
    if (document.getElementById('uxPlusCss')) return;
    var s = document.createElement('style');
    s.id = 'uxPlusCss';
    s.textContent = '.vx-mood-bar{display:flex;gap:8px;overflow-x:auto;padding:8px 16px 4px;scrollbar-width:none}.vx-mood-bar::-webkit-scrollbar{display:none}.vx-mood-chip{flex:0 0 auto;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#eee;font-size:.75rem;font-weight:700;cursor:pointer;min-height:34px}.vx-mood-chip.active{background:#e50914;border-color:#e50914;color:#fff}.player-header .vx-skip-btn{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:8px 12px;font-weight:700;font-size:.75rem;cursor:pointer;min-height:40px;white-space:nowrap}.vx-deep-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9500;background:rgba(20,20,20,.94);border:1px solid rgba(255,255,255,.12);color:#fff;padding:10px 14px;border-radius:999px;font-size:.8rem;opacity:0;pointer-events:none;transition:opacity .3s}.vx-deep-toast.show{opacity:1}';
    document.head.appendChild(s);
  }

  function loadMem() { try { return JSON.parse(localStorage.getItem(MEM) || '{}'); } catch (e) { return {}; } }
  function saveMem(m) { try { localStorage.setItem(MEM, JSON.stringify(m)); } catch (e) {} }
  function memKey(p) { return p ? (p.type + ':' + p.id + (p.type === 'tv' ? (':s' + (p.season || 1)) : '')) : null; }
  function rememberSource(source) {
    var p = window.currentPlayer; if (!p || !source) return;
    var map = loadMem(); map[memKey(p)] = { source: source, t: Date.now() }; map.__last = source; saveMem(map);
  }
  function preferredSource(p) {
    var map = loadMem(); var k = memKey(p);
    if (k && map[k] && map[k].source) return map[k].source;
    return map.__last || null;
  }

  function ensureMood() {
    if (document.getElementById('vxMoodBar')) return;
    var rows = document.getElementById('nfRows'); if (!rows) return;
    var bar = document.createElement('div'); bar.className = 'vx-mood-bar'; bar.id = 'vxMoodBar';
    MOODS.forEach(function (m) {
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'vx-mood-chip' + (m.id === 'all' ? ' active' : '');
      b.textContent = m.label;
      b.onclick = function () {
        document.querySelectorAll('.vx-mood-chip').forEach(function (c) { c.classList.remove('active'); });
        b.classList.add('active'); applyMood(m);
      };
      bar.appendChild(b);
    });
    var genre = document.getElementById('vxGenreBar');
    if (genre && genre.parentNode) genre.parentNode.insertBefore(bar, genre);
    else rows.parentNode.insertBefore(bar, rows);
  }

  function matchMood(item, mood) {
    if (!mood || mood.id === 'all') return true;
    var genres = item.genre_ids || (item.genres ? item.genres.map(function (x) { return x.id; }) : []);
    return (mood.genres || []).some(function (g) { return genres.indexOf(g) !== -1; });
  }

  function applyMood(mood) {
    var rows = document.getElementById('nfRows'); if (!rows) return;
    var strip = document.getElementById('vxMoodResults');
    if (mood.id === 'all') { if (strip) strip.remove(); return; }
    if (!strip) { strip = document.createElement('div'); strip.className = 'nf-row'; strip.id = 'vxMoodResults'; rows.insertBefore(strip, rows.firstChild); }
    var pool = (window.allContent || []).filter(function (m) { return m.poster_path && matchMood(m, mood); }).slice(0, 80);
    if (!pool.length) { strip.innerHTML = '<div style="padding:24px 16px;color:#888">Rien pour ce mood.</div>'; return; }
    strip.innerHTML = '<div class="nf-row-title">Mood \u00b7 ' + mood.label + '</div><div class="nf-cards" id="vxMoodCards"></div>';
    var box = document.getElementById('vxMoodCards');
    pool.forEach(function (m) {
      if (typeof createPortraitCard === 'function') box.appendChild(createPortraitCard(m));
      else {
        var d = document.createElement('div'); d.className = 'nf-card';
        d.innerHTML = '<img src="https://image.tmdb.org/t/p/w500' + m.poster_path + '" alt="" loading="lazy"/>';
        d.onclick = function () { openDetails(m.id, m.media_type || 'movie'); };
        box.appendChild(d);
      }
    });
  }

  function ensureSkip() {
    var header = document.querySelector('.player-header');
    if (!header || document.getElementById('vxSkipBtn')) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'vxSkipBtn'; btn.className = 'vx-skip-btn'; btn.textContent = 'Skip 90s';
    btn.onclick = skip90;
    header.insertBefore(btn, header.querySelector('.player-btn'));
  }

  function skip90() {
    var frame = document.getElementById('playerFrame'); if (!frame) return;
    try {
      frame.contentWindow && frame.contentWindow.postMessage({ event: 'command', func: 'seekTo', args: [90, true] }, '*');
      frame.contentWindow && frame.contentWindow.postMessage({ type: 'seek', time: 90 }, '*');
    } catch (e) {}
    var p = window.currentPlayer;
    if (!p || typeof getPlayerUrl !== 'function') { toast('Skip 90s'); return; }
    var sel = document.getElementById('playerSource');
    var source = (sel && sel.value) || 'vidsrc_to';
    var url = getPlayerUrl(source, p.id, p.type, p.season || 1, p.ep || 1);
    url += (url.indexOf('?') >= 0 ? '&' : '?') + 't=90';
    try { frame.src = (typeof proxyEmbed === 'function') ? proxyEmbed(url) : url; } catch (e) {}
    toast('Skip ~90s');
  }

  function toast(msg) {
    var el = document.getElementById('vxDeepToast');
    if (!el) { el = document.createElement('div'); el.id = 'vxDeepToast'; el.className = 'vx-deep-toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  function parseDeep() {
    var q = new URLSearchParams(location.search);
    var id = q.get('play') || q.get('title') || q.get('id');
    if (!id) return null;
    return {
      id: Number(id) || id,
      type: ((q.get('type') || q.get('media') || 'movie').toLowerCase() === 'tv') ? 'tv' : 'movie',
      season: Number(q.get('s') || q.get('season') || 1) || 1,
      ep: Number(q.get('e') || q.get('ep') || q.get('episode') || 1) || 1,
      source: q.get('src') || q.get('source') || null
    };
  }

  async function resolveTitle(id, type) {
    try {
      var r = await fetch('https://api.themoviedb.org/3/' + type + '/' + id + '?api_key=1f54bd990f1cdfb230adb312546d765d&language=fr-FR');
      if (!r.ok) return null;
      var d = await r.json();
      return { title: d.title || d.name || String(id), poster: d.poster_path || '' };
    } catch (e) { return null; }
  }

  async function handleDeep() {
    var deep = parseDeep(); if (!deep) return;
    var n = 0; while (typeof play !== 'function' && n < 40) { await new Promise(function (r) { setTimeout(r, 250); }); n++; }
    if (typeof play !== 'function') return;
    var meta = await resolveTitle(deep.id, deep.type);
    var title = (meta && meta.title) || String(deep.id);
    var poster = (meta && meta.poster) || '';
    var sel = document.getElementById('playerSource');
    if (deep.source && sel && window.SOURCE_ORDER && window.SOURCE_ORDER.indexOf(deep.source) !== -1) sel.value = deep.source;
    else {
      var pref = preferredSource({ id: deep.id, type: deep.type, season: deep.season });
      if (pref && sel) sel.value = pref;
    }
    try {
      var ps = document.getElementById('platformScreen'); if (ps) ps.classList.add('hide');
      var app = document.getElementById('nfApp'); if (app) app.classList.add('revealed');
    } catch (e) {}
    play(deep.id, title, deep.type, deep.season, deep.ep, poster);
    toast('Lecture \u00b7 ' + title);
    try {
      var u = new URL(location.href);
      ['play','title','id','s','e','season','ep','episode','type','media','src','source'].forEach(function (k) { u.searchParams.delete(k); });
      history.replaceState({}, '', u.pathname + (u.searchParams.toString() ? ('?' + u.searchParams) : ''));
    } catch (e) {}
  }

  function ensureShare() {
    if (window.__vxShareHooked) return; window.__vxShareHooked = true;
    var prev = window.openDetails;
    if (typeof prev !== 'function') return;
    window.openDetails = async function (id, type) {
      var r = await prev.apply(this, arguments);
      setTimeout(function () {
        var actions = document.querySelector('.dm-actions');
        if (!actions || document.getElementById('vxShareBtn')) return;
        var b = document.createElement('button');
        b.id = 'vxShareBtn'; b.className = 'dm-btn-fav'; b.textContent = 'Lien';
        b.onclick = function () {
          var url = new URL(location.href); url.search = '';
          url.searchParams.set('play', String(id));
          url.searchParams.set('type', type || 'movie');
          var link = url.toString();
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(function () { toast('Lien copie'); }).catch(function () { toast(link); });
          else prompt('Lien', link);
        };
        actions.appendChild(b);
      }, 300);
      return r;
    };
  }

  function patch() {
    if (window.__vxPlusPatched) return; window.__vxPlusPatched = true;
    var prevPlay = window.play;
    if (typeof prevPlay === 'function') {
      window.play = function (id, title, type, season, ep, poster) {
        try {
          var pref = preferredSource({ id: id, type: type || 'movie', season: season || 1 });
          var sel = document.getElementById('playerSource');
          if (pref && sel && window.SOURCE_ORDER && window.SOURCE_ORDER.indexOf(pref) !== -1) sel.value = pref;
        } catch (e) {}
        var r = prevPlay.apply(this, arguments);
        setTimeout(ensureSkip, 100);
        return r;
      };
    }
    var prevChange = window.changeSource;
    if (typeof prevChange === 'function') {
      window.changeSource = function () {
        var r = prevChange.apply(this, arguments);
        var sel = document.getElementById('playerSource');
        if (sel && sel.value) rememberSource(sel.value);
        return r;
      };
    }
    var frame = document.getElementById('playerFrame');
    if (frame && !frame.dataset.vxMem) {
      frame.dataset.vxMem = '1';
      frame.addEventListener('load', function () {
        var sel = document.getElementById('playerSource');
        if (sel && sel.value) rememberSource(sel.value);
      });
    }
  }

  function boot(n) {
    n = n || 0; css(); ensureMood(); ensureSkip(); patch(); ensureShare();
    if (n < 15) setTimeout(function () { boot(n + 1); }, 700);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 500); setTimeout(handleDeep, 1200); });
  } else { setTimeout(boot, 500); setTimeout(handleDeep, 1200); }
})();
