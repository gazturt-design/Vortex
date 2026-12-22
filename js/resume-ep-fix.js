/** Fix: animation Reprendre + saison/episode qui retombent a 1 */
(function () {
  function injectCss() {
    if (document.getElementById('vxResumeEpFixCss')) return;
    var s = document.createElement('style');
    s.id = 'vxResumeEpFixCss';
    s.textContent =
      '.vx-resume-fab{position:fixed;left:50%;bottom:22px;z-index:9000;display:flex;align-items:center;gap:10px;max-width:min(520px,92%);padding:10px 12px 10px 10px;border-radius:999px;background:rgba(20,20,28,.72);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);box-shadow:0 12px 40px rgba(0,0,0,.45);color:#fff;cursor:pointer;opacity:0;pointer-events:none;transform:translateX(-50%) translateY(18px) scale(.96);transition:opacity .28s cubic-bezier(.16,1,.3,1),transform .28s cubic-bezier(.16,1,.3,1)}' +
      '.vx-resume-fab.show{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0) scale(1)}' +
      '.vx-resume-fab img{width:42px;height:42px;border-radius:10px;object-fit:cover;background:#222;flex-shrink:0}' +
      '.vx-resume-fab .meta{min-width:0;flex:1}' +
      '.vx-resume-fab .t{font-weight:800;font-size:.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.vx-resume-fab .s{font-size:.7rem;color:#bbb}' +
      '.vx-resume-fab .go{background:#fff;color:#000;border:none;border-radius:999px;padding:8px 12px;font-weight:800;font-size:.75rem;flex-shrink:0}' +
      '.vx-resume-fab .x{background:transparent;border:none;color:#aaa;font-size:1rem;padding:4px 6px;flex-shrink:0}' +
      '.vx-continue-row,.row-history,#row-history{animation:none!important}' +
      '.vx-continue-card{animation:none!important}' +
      '.player-title{font-variant-numeric:tabular-nums}';
    document.head.appendChild(s);
  }

  function num(v, fallback) {
    var n = parseInt(v, 10);
    return isNaN(n) || n < 1 ? fallback : n;
  }

  function normalizePlayer(cp) {
    if (!cp) return cp;
    cp.season = num(cp.season, 1);
    cp.ep = num(cp.ep != null ? cp.ep : cp.episode, 1);
    cp.episode = cp.ep;
    return cp;
  }

  function buildUrl(source, id, type, season, ep) {
    id = String(id);
    type = type || 'movie';
    season = num(season, 1);
    ep = num(ep, 1);
    var map = {
      peachify: { movie: 'https://peachify.net/movie/' + id, tv: 'https://peachify.net/tv/' + id + '/' + season + '/' + ep },
      vidlink: { movie: 'https://vidlink.pro/movie/' + id, tv: 'https://vidlink.pro/tv/' + id + '/' + season + '/' + ep },
      embedsu: { movie: 'https://embed.su/embed/movie/' + id, tv: 'https://embed.su/embed/tv/' + id + '/' + season + '/' + ep },
      videasy: { movie: 'https://player.videasy.net/movie/' + id, tv: 'https://player.videasy.net/tv/' + id + '/' + season + '/' + ep },
      smashy: { movie: 'https://player.smashy.stream/movie/' + id, tv: 'https://player.smashy.stream/tv/' + id + '?s=' + season + '&e=' + ep },
      moviesapi: { movie: 'https://moviesapi.club/movie/' + id, tv: 'https://moviesapi.club/tv/' + id + '-' + season + '-' + ep },
      vidsrc_to: { movie: 'https://vidsrc.to/embed/movie/' + id, tv: 'https://vidsrc.to/embed/tv/' + id + '/' + season + '/' + ep },
      vidsrc_me: { movie: 'https://vidsrc.me/embed/movie?tmdb=' + id, tv: 'https://vidsrc.me/embed/tv?tmdb=' + id + '&season=' + season + '&episode=' + ep },
      vidsrc_xyz: { movie: 'https://vidsrc.xyz/embed/movie?tmdb=' + id, tv: 'https://vidsrc.xyz/embed/tv?tmdb=' + id + '&season=' + season + '&episode=' + ep },
      '2embed': { movie: 'https://www.2embed.cc/embed/' + id, tv: 'https://www.2embed.cc/embedtv/' + id + '?s=' + season + '&e=' + ep },
      autoembed: { movie: 'https://player.autoembed.cc/embed/movie/' + id, tv: 'https://player.autoembed.cc/embed/tv/' + id + '/' + season + '/' + ep },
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
    var e = map[source] || map.peachify;
    return type === 'tv' || type === 'anime' ? e.tv : e.movie;
  }

  function patchPlay() {
    if (window.__vxEpFixPlay) return;
    window.__vxEpFixPlay = true;
    var prev = window.play;
    if (typeof prev !== 'function') return;
    window.play = function (id, title, type, season, ep, poster) {
      var t = type || 'movie';
      var s = num(season, 1);
      var e = num(ep, 1);
      try {
        window.currentPlayer = { id: id, title: title, type: t, season: s, ep: e, episode: e, poster: poster || '' };
      } catch (err) {}
      return prev.call(this, id, title, t, s, e, poster);
    };
  }

  function patchGetPlayerUrl() {
    window.getPlayerUrl = function (source, id, type, season, ep) {
      var cp = window.currentPlayer;
      if (cp && String(cp.id) === String(id)) {
        season = cp.season;
        ep = cp.ep != null ? cp.ep : cp.episode;
        type = cp.type || type;
      }
      return buildUrl(source, id, type, season, ep);
    };
  }

  function patchTitle() {
    var titleEl = document.getElementById('playerTitle');
    var cp = window.currentPlayer;
    if (!titleEl || !cp) return;
    normalizePlayer(cp);
    var base = cp.title || '';
    if (cp.type === 'tv' || cp.type === 'anime') base += ' · S' + cp.season + 'E' + cp.ep;
    var src = '';
    try {
      var sel = document.getElementById('playerSource');
      if (sel) src = ' · ' + sel.value;
    } catch (e) {}
    if (titleEl.textContent.indexOf('S' + cp.season + 'E' + cp.ep) < 0) {
      titleEl.textContent = base + src;
    }
  }

  function hideResumeWhenPlaying() {
    var fab = document.getElementById('vxResumeFab');
    var ov = document.getElementById('playerOverlay');
    if (!fab) return;
    var open = ov && ov.classList.contains('active');
    if (open) fab.classList.remove('show');
  }

  function observePlayer() {
    var ov = document.getElementById('playerOverlay');
    if (!ov || ov.__vxResumeObs) return;
    ov.__vxResumeObs = true;
    var mo = new MutationObserver(function () {
      hideResumeWhenPlaying();
      if (ov.classList.contains('active')) {
        if (window.currentPlayer) normalizePlayer(window.currentPlayer);
        patchTitle();
      }
    });
    mo.observe(ov, { attributes: true, attributeFilter: ['class'] });
  }

  function boot() {
    injectCss();
    patchGetPlayerUrl();
    patchPlay();
    observePlayer();
    hideResumeWhenPlaying();
    setTimeout(function () { patchGetPlayerUrl(); patchPlay(); observePlayer(); }, 900);
    setTimeout(function () { patchGetPlayerUrl(); patchPlay(); }, 2200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
