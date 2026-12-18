/** UX Friendly - resume, queue, skip+/-10 Netflix, broken player, filters */
(function () {
  var QUEUE_KEY = 'vortex_queue_v1';
  var HIDE_WATCHED_KEY = 'vortex_hide_watched';

  function css() {
    if (document.getElementById('uxFriendlyCss')) return;
    var s = document.createElement('style');
    s.id = 'uxFriendlyCss';
    s.textContent = '.vx-resume-fab{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9000;display:none;align-items:center;gap:10px;max-width:min(520px,92%);padding:10px 12px 10px 10px;border-radius:999px;background:rgba(20,20,28,.62);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);box-shadow:0 12px 40px rgba(0,0,0,.4);color:#fff;cursor:pointer}.vx-resume-fab.show{display:flex}.vx-resume-fab img{width:42px;height:42px;border-radius:10px;object-fit:cover;background:#222}.vx-resume-fab .meta{min-width:0;flex:1}.vx-resume-fab .t{font-weight:800;font-size:.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vx-resume-fab .s{font-size:.7rem;color:#bbb}.vx-resume-fab .go{background:#fff;color:#000;border:none;border-radius:999px;padding:8px 12px;font-weight:800;font-size:.75rem}.vx-resume-fab .x{background:transparent;border:none;color:#aaa;font-size:1rem;padding:4px 6px}.vx-seek-layer{position:absolute;inset:0;z-index:6;pointer-events:none;display:flex}.vx-seek-side{flex:1;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .15s}.vx-seek-side.show{opacity:1}.vx-seek-bubble{width:88px;height:88px;border-radius:50%;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.2);backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-weight:800;animation:vxSeekPop .45s cubic-bezier(.16,1,.3,1) both}.vx-seek-bubble span{font-size:.72rem;opacity:.9}.vx-seek-bubble b{font-size:1.15rem;line-height:1}@keyframes vxSeekPop{0%{transform:scale(.7);opacity:0}40%{transform:scale(1.08);opacity:1}100%{transform:scale(1);opacity:.95}}.vx-broken-btn,.vx-queue-btn,.vx-dur-chip{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);color:#fff;border-radius:10px;padding:8px 10px;font-size:.72rem;font-weight:700;cursor:pointer;min-height:38px}.vx-broken-btn{background:rgba(229,9,20,.85);border-color:rgba(255,255,255,.2)}.vx-dur-bar{display:flex;gap:8px;overflow-x:auto;padding:6px 16px 2px;scrollbar-width:none}.vx-dur-bar::-webkit-scrollbar{display:none}.vx-dur-chip.active{background:#fff;color:#000}.vx-toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:9600;background:rgba(20,20,28,.9);border:1px solid rgba(255,255,255,.12);color:#fff;padding:10px 14px;border-radius:999px;font-size:.78rem;opacity:0;transition:opacity .25s;pointer-events:none}.vx-toast.show{opacity:1}.player-header{flex-wrap:wrap}';
    document.head.appendChild(s);
  }

  function toast(msg) {
    var el = document.getElementById('vxFriendToast');
    if (!el) { el = document.createElement('div'); el.id = 'vxFriendToast'; el.className = 'vx-toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('show'); }, 1800);
  }

  function loadQueue() { try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]'); } catch (e) { return []; } }
  function saveQueue(q) { try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(0, 40))); } catch (e) {} }
  function addQueue(item) {
    var q = loadQueue().filter(function (x) { return String(x.id) !== String(item.id); });
    q.unshift(item); saveQueue(q); renderQueue(); toast('Ajoute a la file');
  }
  function renderQueue() {
    var q = loadQueue();
    var row = document.getElementById('row-queue');
    if (!q.length) { if (row) row.remove(); return; }
    var rows = document.getElementById('nfRows'); if (!rows) return;
    if (!row) { row = document.createElement('div'); row.className = 'nf-row'; row.id = 'row-queue'; rows.insertBefore(row, rows.firstChild); }
    row.innerHTML = '<div class="nf-row-title">File d\'attente <button type="button" class="vx-clear-hist" id="vxClearQueue">Vider</button></div><div class="nf-cards" id="vxQueueCards"></div>';
    document.getElementById('vxClearQueue').onclick = function () { saveQueue([]); row.remove(); };
    var box = document.getElementById('vxQueueCards');
    q.forEach(function (m) {
      if (typeof createPortraitCard === 'function') {
        var card = createPortraitCard(m);
        card.onclick = function (e) {
          if (e.target.closest('.nf-card-fav-btn')) return;
          play(m.id, m.title || m.name, m.media_type || 'movie', m.season || 1, m.episode || 1, m.poster_path || '');
        };
        box.appendChild(card);
      }
    });
  }

  function lastWatch() {
    try { return (JSON.parse(localStorage.getItem('vortex_history') || '[]'))[0] || null; } catch (e) { return null; }
  }
  function ensureResumeFab() {
    var fab = document.getElementById('vxResumeFab');
    if (!fab) {
      fab = document.createElement('button'); fab.type = 'button'; fab.id = 'vxResumeFab'; fab.className = 'vx-resume-fab';
      fab.innerHTML = '<img id="vxResumeImg" alt=""/><div class="meta"><div class="t" id="vxResumeTitle"></div><div class="s" id="vxResumeSub"></div></div><span class="go">Reprendre</span><span class="x" id="vxResumeX">X</span>';
      document.body.appendChild(fab);
      fab.addEventListener('click', function (e) {
        if (e.target.id === 'vxResumeX') { e.stopPropagation(); fab.classList.remove('show'); sessionStorage.setItem('vx_resume_hide', '1'); return; }
        var m = lastWatch(); if (!m) return;
        play(m.id, m.title || m.name, m.media_type || 'movie', m.season || 1, m.episode || 1, m.poster_path || '');
        fab.classList.remove('show');
      });
    }
    if (sessionStorage.getItem('vx_resume_hide') === '1') return;
    var m = lastWatch();
    if (!m) { fab.classList.remove('show'); return; }
    var img = document.getElementById('vxResumeImg');
    var t = document.getElementById('vxResumeTitle');
    var s = document.getElementById('vxResumeSub');
    if (img) img.src = m.poster_path ? ('https://image.tmdb.org/t/p/w92' + m.poster_path) : '';
    if (t) t.textContent = m.title || m.name || 'Continuer';
    if (s) s.textContent = (m.media_type === 'tv' || m.season) ? ('S' + (m.season || 1) + ' E' + (m.episode || m.ep || 1) + ' · reprendre') : (Math.round(m.progress || 15) + '% · reprendre');
    var playerOpen = document.getElementById('playerOverlay') && document.getElementById('playerOverlay').classList.contains('active');
    fab.classList.toggle('show', !playerOpen);
  }

  function ensureDurBar() {
    if (document.getElementById('vxDurBar')) return;
    var host = document.getElementById('vxMoodBar') || document.getElementById('vxGenreBar');
    var rows = document.getElementById('nfRows');
    if (!rows && !host) return;
    var bar = document.createElement('div'); bar.className = 'vx-dur-bar'; bar.id = 'vxDurBar';
    var opts = [
      { id: 'all', label: 'Duree' },
      { id: 'short', label: '< 1h', max: 70 },
      { id: 'mid', label: '1-2h', min: 70, max: 130 },
      { id: 'long', label: 'Marathon', min: 130 },
      { id: 'hide', label: 'Masquer vus' }
    ];
    opts.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'vx-dur-chip' + (o.id === 'all' ? ' active' : '');
      b.textContent = o.label;
      b.onclick = function () {
        if (o.id === 'hide') {
          var on = localStorage.getItem(HIDE_WATCHED_KEY) === '1';
          localStorage.setItem(HIDE_WATCHED_KEY, on ? '0' : '1');
          b.classList.toggle('active', !on); applyHideWatched(); return;
        }
        bar.querySelectorAll('.vx-dur-chip').forEach(function (c) { if (c.textContent !== 'Masquer vus') c.classList.remove('active'); });
        b.classList.add('active'); applyDuration(o);
      };
      bar.appendChild(b);
    });
    if (host) host.parentNode.insertBefore(bar, host.nextSibling);
    else rows.parentNode.insertBefore(bar, rows);
  }

  function applyDuration(o) {
    var rows = document.getElementById('nfRows'); if (!rows) return;
    rows.querySelectorAll('.nf-card, .nf-card-wide').forEach(function (card) {
      var title = ((card.querySelector('.nf-card-title') && card.querySelector('.nf-card-title').textContent) || (card.querySelector('img') && card.querySelector('img').alt) || '').toLowerCase();
      var hit = (window.allContent || []).find(function (m) { return (m.title || m.name || '').toLowerCase() === title; });
      if (!hit || o.id === 'all') { card.style.display = ''; return; }
      var rt = hit.runtime || (hit.media_type === 'tv' ? 45 : 110);
      var ok = true;
      if (o.max && rt > o.max) ok = false;
      if (o.min && rt < o.min) ok = false;
      card.style.display = ok ? '' : 'none';
    });
  }

  function applyHideWatched() {
    var hide = localStorage.getItem(HIDE_WATCHED_KEY) === '1';
    var watched = {};
    try { JSON.parse(localStorage.getItem('vortex_history') || '[]').forEach(function (x) { watched[String(x.id)] = 1; }); } catch (e) {}
    document.querySelectorAll('.nf-card, .nf-card-top').forEach(function (card) {
      if (!hide) {
        if (card.dataset.hideWatched === '1') { card.style.display = ''; delete card.dataset.hideWatched; }
        return;
      }
      var title = ((card.querySelector('.nf-card-title') && card.querySelector('.nf-card-title').textContent) || (card.querySelector('img') && card.querySelector('img').alt) || '').toLowerCase();
      var hit = (window.allContent || []).find(function (m) { return (m.title || m.name || '').toLowerCase() === title; });
      if (hit && watched[String(hit.id)]) { card.style.display = 'none'; card.dataset.hideWatched = '1'; }
    });
  }

  function ensurePlayerTools() {
    var header = document.querySelector('.player-header'); if (!header) return;
    if (!document.getElementById('vxBrokenBtn')) {
      var b = document.createElement('button'); b.type = 'button'; b.id = 'vxBrokenBtn'; b.className = 'vx-broken-btn'; b.textContent = 'Ca marche pas';
      b.onclick = function () {
        if (typeof tryNextSource === 'function') { tryNextSource(); toast('Lecteur suivant...'); }
        else if (typeof changeSource === 'function') {
          var sel = document.getElementById('playerSource');
          if (sel) { sel.selectedIndex = (Math.max(0, sel.selectedIndex) + 1) % sel.options.length; changeSource(); toast('Lecteur suivant...'); }
        }
      };
      header.appendChild(b);
    }
    if (!document.getElementById('vxQueueAddBtn')) {
      var q = document.createElement('button'); q.type = 'button'; q.id = 'vxQueueAddBtn'; q.className = 'vx-queue-btn'; q.textContent = '+ File';
      q.onclick = function () {
        var p = window.currentPlayer; if (!p) return;
        addQueue({ id: p.id, title: p.title, name: p.title, media_type: p.type, poster_path: p.poster || '', season: p.season || 1, episode: p.ep || 1 });
      };
      header.appendChild(q);
    }
    ensureSeekLayer();
  }

  function ensureSeekLayer() {
    var host = document.getElementById('playerFrame') && document.getElementById('playerFrame').parentElement;
    if (!host || document.getElementById('vxSeekLayer')) return;
    host.style.position = host.style.position || 'relative';
    var layer = document.createElement('div'); layer.id = 'vxSeekLayer'; layer.className = 'vx-seek-layer';
    layer.innerHTML = '<div class="vx-seek-side" id="vxSeekLeft"><div class="vx-seek-bubble"><b>-10</b><span>secondes</span></div></div><div class="vx-seek-side" id="vxSeekRight"><div class="vx-seek-bubble"><b>+10</b><span>secondes</span></div></div>';
    host.appendChild(layer);
    var lastTap = 0, lastX = 0;
    host.addEventListener('click', function (e) {
      if (e.target.closest('button,select,a,input')) return;
      var now = Date.now();
      var x = e.clientX || 0;
      if (now - lastTap < 280 && Math.abs(x - lastX) < 120) {
        var rect = host.getBoundingClientRect();
        flashSeek(x < rect.left + rect.width / 2 ? -10 : 10);
        lastTap = 0;
      } else { lastTap = now; lastX = x; }
    }, true);
  }

  function flashSeek(delta) {
    var side = document.getElementById(delta < 0 ? 'vxSeekLeft' : 'vxSeekRight');
    if (side) {
      side.classList.remove('show'); void side.offsetWidth; side.classList.add('show');
      clearTimeout(side._t); side._t = setTimeout(function () { side.classList.remove('show'); }, 500);
    }
    var frame = document.getElementById('playerFrame');
    var p = window.currentPlayer;
    try {
      frame && frame.contentWindow && frame.contentWindow.postMessage({ event: 'command', func: 'seekTo', args: [Math.abs(delta), true] }, '*');
      frame && frame.contentWindow && frame.contentWindow.postMessage({ type: 'seek', time: delta }, '*');
    } catch (e) {}
    if (frame && p && typeof getPlayerUrl === 'function' && delta > 0) {
      var sel = document.getElementById('playerSource');
      var source = (sel && sel.value) || 'vidsrc_to';
      p._t = Math.max(0, (p._t || 0) + 10);
      var url = getPlayerUrl(source, p.id, p.type, p.season || 1, p.ep || 1);
      url += (url.indexOf('?') >= 0 ? '&' : '?') + 't=' + p._t;
      try { frame.src = (typeof proxyEmbed === 'function') ? proxyEmbed(url) : url; } catch (e) {}
    }
  }

  function groupHistoryLabels() {
    var row = document.getElementById('row-history'); if (!row) return;
    var hist = [];
    try { hist = window.watchHistory || JSON.parse(localStorage.getItem('vortex_history') || '[]'); } catch (e) {}
    row.querySelectorAll('.nf-card-wide .nf-card-title').forEach(function (el, i) {
      var h = hist[i]; if (!h) return;
      if (h.media_type === 'tv' || h.season) el.textContent = (h.title || h.name || '') + ' · S' + (h.season || 1);
    });
  }

  function patch() {
    if (window.__vxFriendlyPatched) return; window.__vxFriendlyPatched = true;
    var prevPlay = window.play;
    if (typeof prevPlay === 'function') {
      window.play = function () {
        var r = prevPlay.apply(this, arguments);
        setTimeout(function () {
          ensurePlayerTools();
          var fab = document.getElementById('vxResumeFab'); if (fab) fab.classList.remove('show');
        }, 120);
        return r;
      };
    }
    var prevClose = window.closePlayer;
    if (typeof prevClose === 'function') {
      window.closePlayer = function () {
        var r = prevClose.apply(this, arguments);
        setTimeout(function () { sessionStorage.removeItem('vx_resume_hide'); ensureResumeFab(); groupHistoryLabels(); }, 150);
        return r;
      };
    }
    var prevDetails = window.openDetails;
    if (typeof prevDetails === 'function') {
      window.openDetails = async function (id, type) {
        var r = await prevDetails.apply(this, arguments);
        setTimeout(function () {
          var actions = document.querySelector('.dm-actions');
          if (!actions || document.getElementById('vxDetailsQueue')) return;
          var b = document.createElement('button'); b.id = 'vxDetailsQueue'; b.className = 'dm-btn-fav'; b.textContent = '+ File';
          b.onclick = function () {
            var title = (document.getElementById('dmTitle') && document.getElementById('dmTitle').textContent) || String(id);
            addQueue({ id: id, title: title, name: title, media_type: type || 'movie', poster_path: '' });
          };
          actions.appendChild(b);
        }, 250);
        return r;
      };
    }
  }

  function boot(n) {
    n = n || 0; css(); patch(); ensureDurBar(); ensureResumeFab(); ensurePlayerTools(); renderQueue(); groupHistoryLabels(); applyHideWatched();
    if (n < 18) setTimeout(function () { boot(n + 1); }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 500); });
  else setTimeout(boot, 500);
  setTimeout(ensureResumeFab, 3000);
  setTimeout(renderQueue, 3500);
})();
