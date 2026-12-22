/** Lecteurs classes qualite / features */
(function () {
  var ORDER = [
    'peachify','vidlink','embedsu','videasy','smashy',
    'moviesapi','vidsrc_to','vidsrc_me','2embed','autoembed','vidsrc_xyz',
    'movies111','vidsrc_pm','vidsrc_rip','multiembed',
    'vidsrc_nl','vidsrc_net','vidsrc_cc','nontongo','vidjoy','primewire','hexawatch'
  ];
  var LABELS = {
    peachify: 'Peachify ***', vidlink: 'VidLink ***', embedsu: 'Embed.su ***',
    videasy: 'Videasy ***', smashy: 'Smashy ***',
    moviesapi: 'MoviesAPI **', vidsrc_to: 'VidSrc.to **', vidsrc_me: 'VidSrc.me **',
    '2embed': '2Embed **', autoembed: 'AutoEmbed **', vidsrc_xyz: 'VidSrc.xyz **',
    movies111: '111Movies *', vidsrc_pm: 'VidSrc.pm *', vidsrc_rip: 'VidSrc.rip *',
    multiembed: 'MultiEmbed *', vidsrc_nl: 'VidSrc.nl *', vidsrc_net: 'VidSrc.net *',
    vidsrc_cc: 'VidSrc.cc *', nontongo: 'Nontongo *', vidjoy: 'VidJoy *',
    primewire: 'PrimeWire *', hexawatch: 'HexaWatch *'
  };
  // Use unicode stars in labels
  LABELS = {
    peachify: 'Peachify \u2605\u2605\u2605', vidlink: 'VidLink \u2605\u2605\u2605', embedsu: 'Embed.su \u2605\u2605\u2605',
    videasy: 'Videasy \u2605\u2605\u2605', smashy: 'Smashy \u2605\u2605\u2605',
    moviesapi: 'MoviesAPI \u2605\u2605', vidsrc_to: 'VidSrc.to \u2605\u2605', vidsrc_me: 'VidSrc.me \u2605\u2605',
    '2embed': '2Embed \u2605\u2605', autoembed: 'AutoEmbed \u2605\u2605', vidsrc_xyz: 'VidSrc.xyz \u2605\u2605',
    movies111: '111Movies \u2605', vidsrc_pm: 'VidSrc.pm \u2605', vidsrc_rip: 'VidSrc.rip \u2605',
    multiembed: 'MultiEmbed \u2605', vidsrc_nl: 'VidSrc.nl \u2605', vidsrc_net: 'VidSrc.net \u2605',
    vidsrc_cc: 'VidSrc.cc \u2605', nontongo: 'Nontongo \u2605', vidjoy: 'VidJoy \u2605',
    primewire: 'PrimeWire \u2605', hexawatch: 'HexaWatch \u2605'
  };

  function getPlayerUrl(source, id, type, season, ep) {
    id = String(id); type = type || 'movie'; season = season || 1; ep = ep || 1;
    var urls = {
      peachify: { movie: 'https://peachify.net/movie/' + id, tv: 'https://peachify.net/tv/' + id + '/' + season + '/' + ep },
      vidlink: { movie: 'https://vidlink.pro/movie/' + id, tv: 'https://vidlink.pro/tv/' + id + '/' + season + '/' + ep },
      embedsu: { movie: 'https://embed.su/embed/movie/' + id, tv: 'https://embed.su/embed/tv/' + id + '/' + season + '/' + ep },
      videasy: { movie: 'https://player.videasy.net/movie/' + id, tv: 'https://player.videasy.net/tv/' + id + '/' + season + '/' + ep },
      smashy: { movie: 'https://player.smashy.stream/movie/' + id, tv: 'https://player.smashy.stream/tv/' + id + '?s=' + season + '&e=' + ep },
      moviesapi: { movie: 'https://moviesapi.club/movie/' + id, tv: 'https://moviesapi.club/tv/' + id + '-' + season + '-' + ep },
      vidsrc_to: { movie: 'https://vidsrc.to/embed/movie/' + id, tv: 'https://vidsrc.to/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_me: { movie: 'https://vidsrc.me/embed/movie?tmdb=' + id, tv: 'https://vidsrc.me/embed/tv?tmdb=' + id + '&season=' + season + '&episode=' + ep },
      '2embed': { movie: 'https://www.2embed.cc/embed/' + id, tv: 'https://www.2embed.cc/embedtv/' + id + '?s=' + season + '&e=' + ep },
      autoembed: { movie: 'https://player.autoembed.cc/embed/movie/' + id, tv: 'https://player.autoembed.cc/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_xyz: { movie: 'https://vidsrc.xyz/embed/movie?tmdb=' + id, tv: 'https://vidsrc.xyz/embed/tv?tmdb=' + id + '&season=' + season + '&episode=' + ep },
      movies111: { movie: 'https://111movies.com/movie/' + id, tv: 'https://111movies.com/tv/' + id + '/' + season + '/' + ep },
      vidsrc_pm: { movie: 'https://vidsrc.pm/embed/movie/' + id, tv: 'https://vidsrc.pm/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_rip: { movie: 'https://vidsrc.rip/embed/movie/' + id, tv: 'https://vidsrc.rip/embed/tv/' + id + '/' + season + '/' + ep },
      multiembed: { movie: 'https://multiembed.mov/?video_id=' + id + '&tmdb=1', tv: 'https://multiembed.mov/?video_id=' + id + '&tmdb=1&s=' + season + '&e=' + ep },
      vidsrc_nl: { movie: 'https://vidsrc.nl/embed/movie/' + id, tv: 'https://vidsrc.nl/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_net: { movie: 'https://vidsrc.net/embed/movie/' + id, tv: 'https://vidsrc.net/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_cc: { movie: 'https://vidsrc.cc/v2/embed/movie/' + id, tv: 'https://vidsrc.cc/v2/embed/tv/' + id + '/' + season + '/' + ep },
      nontongo: { movie: 'https://www.nontongo.win/embed/movie/' + id, tv: 'https://www.nontongo.win/embed/tv/' + id + '/' + season + '/' + ep },
      vidjoy: { movie: 'https://vidjoy.pro/embed/movie/' + id, tv: 'https://vidjoy.pro/embed/tv/' + id + '/' + season + '/' + ep },
      primewire: { movie: 'https://www.primewire.tf/embed/movie?tmdb=' + id, tv: 'https://www.primewire.tf/embed/tv?tmdb=' + id + '&season=' + season + '&episode=' + ep },
      hexawatch: { movie: 'https://hexawatch.cc/embed/movie/' + id, tv: 'https://hexawatch.cc/embed/tv/' + id + '/' + season + '/' + ep }
    };
    var entry = urls[source] || urls.peachify;
    return type === 'tv' ? entry.tv : entry.movie;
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
    window.RELIABLE_SOURCES = ['peachify','vidlink','embedsu','videasy','smashy','moviesapi','vidsrc_to','vidsrc_me','2embed','autoembed'];
    try {
      if (typeof SOURCE_ORDER !== 'undefined' && Array.isArray(SOURCE_ORDER)) {
        SOURCE_ORDER.length = 0; SOURCE_ORDER.push.apply(SOURCE_ORDER, ORDER);
      }
      if (typeof RELIABLE_SOURCES !== 'undefined' && Array.isArray(RELIABLE_SOURCES)) {
        RELIABLE_SOURCES.length = 0; RELIABLE_SOURCES.push.apply(RELIABLE_SOURCES, window.RELIABLE_SOURCES);
      }
    } catch (e) {}
  }

  function patchPlay() {
    if (window.__vxPeachifyPlay) return;
    window.__vxPeachifyPlay = true;
    var prev = window.play;
    if (typeof prev !== 'function') return;
    window.play = function () {
      try {
        rebuildSelect();
        var sel = document.getElementById('playerSource');
        if (sel) sel.value = 'peachify';
        try { window._sourceIdx = 0; } catch (e) {}
      } catch (e) {}
      return prev.apply(this, arguments);
    };
  }

  function ensureBrokenBtn() {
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

  function boot() { applyGlobals(); rebuildSelect(); patchPlay(); ensureBrokenBtn(); }
  applyGlobals();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 600);
  setTimeout(boot, 1800);
})();
