/** Lecteurs - hosts verifies HTTP 200 (scan Dec 2026) + Vidrift */
(function () {
  var ORDER = [
    'vidrift','peachify','bingeapi','embedwave','vidlink','vidfast','vidcore',
    'vidsrc_to','vidsrc_me','vidsrc_pk','vid_src_top','vidsrc_link','vidsrc_buzz',
    '2embed','embedsu','111movies','autoembed_me','autoembed_co','videm',
    'vidsrc_pm','vidsrc_net','vidsrc_rip','nontongo','primewire'
  ];
  var LABELS = {
    vidrift: 'Vidrift ★★★',
    peachify: 'Peachify ★★★',
    bingeapi: 'BingeAPI ★★★',
    embedwave: 'EmbedWave ★★★',
    vidlink: 'VidLink ★★★',
    vidfast: 'VidFast ★★★',
    vidcore: 'VidCore ★★',
    vidsrc_to: 'VidSrc.to ★★★',
    vidsrc_me: 'VidSrc.me ★★',
    vidsrc_pk: 'VidSrc.pk ★★',
    vid_src_top: 'Vid-Src.top ★★',
    vidsrc_link: 'VidSrc.link ★★',
    vidsrc_buzz: 'VidSrc.buzz ★★',
    '2embed': '2Embed ★★',
    embedsu: 'Embed.su ★★',
    '111movies': '111Movies ★★',
    autoembed_me: 'AutoEmbed.me ★★',
    autoembed_co: 'AutoEmbed.co ★★',
    videm: 'Videm ★★',
    vidsrc_pm: 'VidSrc.pm ★',
    vidsrc_net: 'VidSrc.net ★',
    vidsrc_rip: 'VidSrc.rip ★',
    nontongo: 'Nontongo ★',
    primewire: 'PrimeWire ★'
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

    var title = '';
    try {
      if (window.currentPlayer && window.currentPlayer.title) title = encodeURIComponent(window.currentPlayer.title);
    } catch (e) {}

    var map = {
      vidrift: { movie: 'https://embed.vidrift.net/embed/movie/' + id + (title ? '?title=' + title : ''), tv: 'https://embed.vidrift.net/embed/tv/' + id + '/' + season + '/' + ep + (title ? '?title=' + title : '') },
      peachify: { movie: 'https://peachify.net/movie/' + id, tv: 'https://peachify.net/tv/' + id + '/' + season + '/' + ep },
      bingeapi: { movie: 'https://bingeapi.st/embed/movie/' + id, tv: 'https://bingeapi.st/embed/tv/' + id + '/' + season + '/' + ep },
      embedwave: { movie: 'https://embedwave.cc/embed/movie/' + id, tv: 'https://embedwave.cc/embed/tv/' + id + '/' + season + '/' + ep },
      vidlink: { movie: 'https://vidlink.pro/movie/' + id, tv: 'https://vidlink.pro/tv/' + id + '/' + season + '/' + ep },
      vidfast: { movie: 'https://vidfast.pro/movie/' + id, tv: 'https://vidfast.pro/tv/' + id + '/' + season + '/' + ep },
      vidcore: { movie: 'https://vidcore.org/embed/movie/' + id, tv: 'https://vidcore.org/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_to: { movie: 'https://vidsrc.to/embed/movie/' + id, tv: 'https://vidsrc.to/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_me: { movie: 'https://vidsrc.me/embed/movie?tmdb=' + id, tv: 'https://vidsrc.me/embed/tv?tmdb=' + id + '&season=' + season + '&episode=' + ep },
      vidsrc_pk: { movie: 'https://embed.vidsrc.pk/movies/' + id, tv: 'https://embed.vidsrc.pk/tv/' + id + '/' + season + '/' + ep },
      vid_src_top: { movie: 'https://vid-src.top/embed/movie/' + id, tv: 'https://vid-src.top/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_link: { movie: 'https://vidsrc.link/embed/movie/' + id, tv: 'https://vidsrc.link/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_buzz: { movie: 'https://vidsrc.buzz/embed/movie/' + id, tv: 'https://vidsrc.buzz/embed/tv/' + id + '/' + season + '/' + ep },
      '2embed': { movie: 'https://www.2embed.cc/embed/' + id, tv: 'https://www.2embed.cc/embedtv/' + id + '?s=' + season + '&e=' + ep },
      embedsu: { movie: 'https://embed.su/embed/movie/' + id, tv: 'https://embed.su/embed/tv/' + id + '/' + season + '/' + ep },
      '111movies': { movie: 'https://111movies.com/movie/' + id, tv: 'https://111movies.com/tv/' + id + '/' + season + '/' + ep },
      autoembed_me: { movie: 'https://autoembed.me/movie/tmdb/' + id, tv: 'https://autoembed.me/tv/tmdb/' + id + '-' + season + '-' + ep },
      autoembed_co: { movie: 'https://autoembed.co/movie/tmdb/' + id, tv: 'https://autoembed.co/tv/tmdb/' + id + '-' + season + '-' + ep },
      videm: { movie: 'https://videm.cc/embed/movie/' + id, tv: 'https://videm.cc/embed/tv/' + id + '/' + season + '/' + ep },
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
    var cur = ORDER.indexOf(sel.value) >= 0 ? sel.value : 'vidrift';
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
        if (sel) sel.value = 'vidrift';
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