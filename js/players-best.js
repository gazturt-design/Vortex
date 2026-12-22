/** Lecteurs - hosts verifies HTTP 200 (Dec 2026) */
(function () {
  var ORDER = [
    'peachify','vidlink','vidsrc_to','vidsrc_me','2embed','embedsu',
    '111movies','vidsrc_pm','vidsrc_net','vidsrc_rip','nontongo','primewire'
  ];
  var LABELS = {
    peachify: 'Peachify \u2605\u2605\u2605',
    vidlink: 'VidLink \u2605\u2605\u2605',
    vidsrc_to: 'VidSrc.to \u2605\u2605\u2605',
    vidsrc_me: 'VidSrc.me \u2605\u2605',
    '2embed': '2Embed \u2605\u2605',
    embedsu: 'Embed.su \u2605\u2605',
    '111movies': '111Movies \u2605\u2605',
    vidsrc_pm: 'VidSrc.pm \u2605',
    vidsrc_net: 'VidSrc.net \u2605',
    vidsrc_rip: 'VidSrc.rip \u2605',
    nontongo: 'Nontongo \u2605',
    primewire: 'PrimeWire \u2605'
  };

  function num(v, fb) {
    var n = parseInt(v, 10);
    return isNaN(n) || n < 1 ? fb : n;
  }

  function getPlayerUrl(source, id, type, season, ep) {
    id = String(id);
    type = type || 'movie';
    season = num(season, 1);
    ep = num(ep, 1);
    try {
      var cp = window.currentPlayer;
      if (cp && String(cp.id) === String(id)) {
        season = num(cp.season, season);
        ep = num(cp.ep != null ? cp.ep : cp.episode, ep);
        type = cp.type || type;
      }
    } catch (e) {}

    var map = {
      peachify: { movie: 'https://peachify.net/movie/' + id, tv: 'https://peachify.net/tv/' + id + '/' + season + '/' + ep },
      vidlink: { movie: 'https://vidlink.pro/movie/' + id, tv: 'https://vidlink.pro/tv/' + id + '/' + season + '/' + ep },
      vidsrc_to: { movie: 'https://vidsrc.to/embed/movie/' + id, tv: 'https://vidsrc.to/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_me: { movie: 'https://vidsrc.me/embed/movie?tmdb=' + id, tv: 'https://vidsrc.me/embed/tv?tmdb=' + id + '&season=' + season + '&episode=' + ep },
      '2embed': { movie: 'https://www.2embed.cc/embed/' + id, tv: 'https://www.2embed.cc/embedtv/' + id + '?s=' + season + '&e=' + ep },
      embedsu: { movie: 'https://embed.su/embed/movie/' + id, tv: 'https://embed.su/embed/tv/' + id + '/' + season + '/' + ep },
      '111movies': { movie: 'https://111movies.com/movie/' + id, tv: 'https://111movies.com/tv/' + id + '/' + season + '/' + ep },
      vidsrc_pm: { movie: 'https://vidsrc.pm/embed/movie/' + id, tv: 'https://vidsrc.pm/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_net: { movie: 'https://vidsrc.net/embed/movie/' + id, tv: 'https://vidsrc.net/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_rip: { movie: 'https://vidsrc.rip/embed/movie/' + id, tv: 'https://vidsrc.rip/embed/tv/' + id + '/' + season + '/' + ep },
      nontongo: { movie: 'https://www.nontongo.win/embed/movie/' + id, tv: 'https://www.nontongo.win/embed/tv/' + id + '/' + season + '/' + ep },
      primewire: { movie: 'https://www.primewire.tf/embed/movie?tmdb=' + id, tv: 'https://www.primewire.tf/embed/tv?tmdb=' + id + '&season=' + season + '&episode=' + ep }
    };
    var e = map[source] || map.peachify;
    return type === 'tv' || type === 'anime' ? e.tv : e.movie;
  }

  function rebuildSelect() {
    var sel = document.getElementById('playerSource');
    if (!sel) return;
    var cur = ORDER.indexOf(sel.value) >= 0 ? sel.value : 'peachify';
    sel.innerHTML = ORDER.map(function (k) {
      return '<option value="' + k + '">' + (LABELS[k] || k) + '</option>';
    }).join('');
    sel.value = cur;
  }

  function applyGlobals() {
    window.getPlayerUrl = getPlayerUrl;
    window.SOURCE_ORDER = ORDER.slice();
    window.RELIABLE_SOURCES = ORDER.slice();
    window.VORTEX_SOURCES = ORDER.slice();
    try {
      if (typeof SOURCE_ORDER !== 'undefined' && Array.isArray(SOURCE_ORDER)) {
        SOURCE_ORDER.length = 0;
        SOURCE_ORDER.push.apply(SOURCE_ORDER, ORDER);
      }
    } catch (e) {}
  }

  function patchPlay() {
    if (window.__vxBestPlay) return;
    window.__vxBestPlay = true;
    var prev = window.play;
    if (typeof prev !== 'function') return;
    window.play = function (id, title, type, season, ep, poster) {
      var t = type || 'movie';
      var s = num(season, 1);
      var e = num(ep, 1);
      try {
        window.currentPlayer = { id: id, title: title, type: t, season: s, ep: e, episode: e, poster: poster || '' };
      } catch (err) {}
      try {
        rebuildSelect();
        var sel = document.getElementById('playerSource');
        if (sel) sel.value = 'peachify';
        window._sourceIdx = 0;
      } catch (err) {}
      return prev.call(this, id, title, t, s, e, poster);
    };
  }

  function ensureNextBtn() {
    var header = document.querySelector('.player-header');
    if (!header || document.getElementById('vxBrokenBtn')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'vxBrokenBtn'; b.className = 'player-btn';
    b.textContent = 'Autre lecteur';
    b.style.cssText = 'background:rgba(229,9,20,.85);border:1px solid rgba(255,255,255,.2);font-weight:700';
    b.onclick = function () {
      if (typeof tryNextSource === 'function') tryNextSource();
      else if (typeof changeSource === 'function') {
        var sel = document.getElementById('playerSource');
        if (!sel) return;
        sel.selectedIndex = (sel.selectedIndex + 1) % sel.options.length;
        changeSource();
      }
    };
    header.appendChild(b);
  }

  function boot() {
    applyGlobals(); rebuildSelect(); patchPlay(); ensureNextBtn();
  }
  applyGlobals();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 400);
  setTimeout(boot, 1200);
  setTimeout(boot, 2500);
})();
