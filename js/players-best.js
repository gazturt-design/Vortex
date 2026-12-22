/** Lecteurs - sans Peachify / Vortex Player */
(function () {
  var ORDER = [
    'vidsrc_to','vidsrc_me','vidsrc_xyz','2embed','embedsu','vidlink','autoembed',
    'moviesapi','smashy','videasy','movies111',
    'vidsrc_pm','vidsrc_rip','vidsrc_nl','vidsrc_net','vidsrc_cc',
    'multiembed','nontongo','vidjoy','primewire','hexawatch'
  ];
  var LABELS = {
    vidsrc_to: 'VidSrc.to *', vidsrc_me: 'VidSrc.me *', vidsrc_xyz: 'VidSrc.xyz *',
    '2embed': '2Embed *', embedsu: 'Embed.su *', vidlink: 'VidLink *',
    autoembed: 'AutoEmbed *', moviesapi: 'MoviesAPI *', smashy: 'Smashy *',
    videasy: 'Videasy *', movies111: '111Movies', vidsrc_pm: 'VidSrc.pm',
    vidsrc_rip: 'VidSrc.rip', vidsrc_nl: 'VidSrc.nl', vidsrc_net: 'VidSrc.net',
    vidsrc_cc: 'VidSrc.cc', multiembed: 'MultiEmbed', nontongo: 'Nontongo',
    vidjoy: 'VidJoy', primewire: 'PrimeWire', hexawatch: 'HexaWatch'
  };

  function getPlayerUrl(source, id, type, season, ep) {
    id = String(id); type = type || 'movie'; season = season || 1; ep = ep || 1;
    var urls = {
      vidsrc_to: { movie: 'https://vidsrc.to/embed/movie/' + id, tv: 'https://vidsrc.to/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_me: { movie: 'https://vidsrc.me/embed/movie?tmdb=' + id, tv: 'https://vidsrc.me/embed/tv?tmdb=' + id + '&season=' + season + '&episode=' + ep },
      vidsrc_xyz: { movie: 'https://vidsrc.xyz/embed/movie?tmdb=' + id, tv: 'https://vidsrc.xyz/embed/tv?tmdb=' + id + '&season=' + season + '&episode=' + ep },
      vidsrc_cc: { movie: 'https://vidsrc.cc/v2/embed/movie/' + id, tv: 'https://vidsrc.cc/v2/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_net: { movie: 'https://vidsrc.net/embed/movie/' + id, tv: 'https://vidsrc.net/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_pm: { movie: 'https://vidsrc.pm/embed/movie/' + id, tv: 'https://vidsrc.pm/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_rip: { movie: 'https://vidsrc.rip/embed/movie/' + id, tv: 'https://vidsrc.rip/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_nl: { movie: 'https://vidsrc.nl/embed/movie/' + id, tv: 'https://vidsrc.nl/embed/tv/' + id + '/' + season + '/' + ep },
      '2embed': { movie: 'https://www.2embed.cc/embed/' + id, tv: 'https://www.2embed.cc/embedtv/' + id + '?s=' + season + '&e=' + ep },
      embedsu: { movie: 'https://embed.su/embed/movie/' + id, tv: 'https://embed.su/embed/tv/' + id + '/' + season + '/' + ep },
      vidlink: { movie: 'https://vidlink.pro/movie/' + id, tv: 'https://vidlink.pro/tv/' + id + '/' + season + '/' + ep },
      autoembed: { movie: 'https://player.autoembed.cc/embed/movie/' + id, tv: 'https://player.autoembed.cc/embed/tv/' + id + '/' + season + '/' + ep },
      moviesapi: { movie: 'https://moviesapi.club/movie/' + id, tv: 'https://moviesapi.club/tv/' + id + '-' + season + '-' + ep },
      multiembed: { movie: 'https://multiembed.mov/?video_id=' + id + '&tmdb=1', tv: 'https://multiembed.mov/?video_id=' + id + '&tmdb=1&s=' + season + '&e=' + ep },
      smashy: { movie: 'https://player.smashy.stream/movie/' + id, tv: 'https://player.smashy.stream/tv/' + id + '?s=' + season + '&e=' + ep },
      videasy: { movie: 'https://player.videasy.net/movie/' + id, tv: 'https://player.videasy.net/tv/' + id + '/' + season + '/' + ep },
      movies111: { movie: 'https://111movies.com/movie/' + id, tv: 'https://111movies.com/tv/' + id + '/' + season + '/' + ep },
      nontongo: { movie: 'https://www.nontongo.win/embed/movie/' + id, tv: 'https://www.nontongo.win/embed/tv/' + id + '/' + season + '/' + ep },
      vidjoy: { movie: 'https://vidjoy.pro/embed/movie/' + id, tv: 'https://vidjoy.pro/embed/tv/' + id + '/' + season + '/' + ep },
      primewire: { movie: 'https://www.primewire.tf/embed/movie?tmdb=' + id, tv: 'https://www.primewire.tf/embed/tv?tmdb=' + id + '&season=' + season + '&episode=' + ep },
      hexawatch: { movie: 'https://hexawatch.cc/embed/movie/' + id, tv: 'https://hexawatch.cc/embed/tv/' + id + '/' + season + '/' + ep }
    };
    var entry = urls[source] || urls.vidsrc_to;
    return type === 'tv' ? entry.tv : entry.movie;
  }

  function rebuildSelect() {
    var sel = document.getElementById('playerSource');
    if (!sel) return;
    var cur = ORDER.indexOf(sel.value) >= 0 ? sel.value : 'vidsrc_to';
    sel.innerHTML = ORDER.map(function (k) {
      return '<option value="' + k + '">' + (LABELS[k] || k) + '</option>';
    }).join('');
    sel.value = cur;
  }

  function applyGlobals() {
    window.getPlayerUrl = getPlayerUrl;
    window.SOURCE_ORDER = ORDER.slice();
    window.RELIABLE_SOURCES = ORDER.slice(0, 12);
    try {
      if (typeof SOURCE_ORDER !== 'undefined' && Array.isArray(SOURCE_ORDER)) {
        SOURCE_ORDER.length = 0; SOURCE_ORDER.push.apply(SOURCE_ORDER, ORDER);
      }
      if (typeof RELIABLE_SOURCES !== 'undefined' && Array.isArray(RELIABLE_SOURCES)) {
        RELIABLE_SOURCES.length = 0; RELIABLE_SOURCES.push.apply(RELIABLE_SOURCES, ORDER.slice(0, 12));
      }
    } catch (e) {}
  }

  applyGlobals();
  function boot() { applyGlobals(); rebuildSelect(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 800);
  setTimeout(boot, 2000);
})();
