/** TV GPU Perf — webOS / LG */
(function () {
  function isTv() {
    return document.body.classList.contains('tv-mode') ||
      localStorage.getItem('vortex_platform') === 'tv';
  }

  function injectGpuCss() {
    if (document.getElementById('tvGpuCss')) return;
    var s = document.createElement('style');
    s.id = 'tvGpuCss';
    s.textContent = [
      'body.tv-mode{-webkit-font-smoothing:none;text-rendering:optimizeSpeed}',
      'body.tv-mode *,body.tv-mode *::before,body.tv-mode *::after{',
      'backdrop-filter:none!important;-webkit-backdrop-filter:none!important;',
      'filter:none!important;box-shadow:none!important;text-shadow:none!important;',
      'animation:none!important;transition:none!important;will-change:auto!important}',
      'body.tv-mode .tv-focus{outline:3px solid #fff!important;outline-offset:4px!important;',
      'transform:translateZ(0)!important;z-index:40!important;background-color:rgba(255,255,255,.04)!important}',
      'body.tv-mode .nf-cards:has(.tv-focus)> *:not(.tv-focus){opacity:1!important;transform:none!important}',
      'body.tv-mode .nf-card,body.tv-mode .nf-card-wide,body.tv-mode .nf-card-top{',
      'transform:none!important;border-radius:2px!important;contain:layout paint}',
      'body.tv-mode .nf-card{width:132px!important}',
      'body.tv-mode .nf-card-wide{width:170px!important}',
      'body.tv-mode .nf-top-num{font-size:4.2rem!important;-webkit-text-stroke:0!important;',
      'color:#fff!important;opacity:.85!important;font-weight:800!important}',
      'body.tv-mode .nf-top-img{width:110px!important;height:165px!important;box-shadow:none!important}',
      'body.tv-mode .nf-hero{height:42vh!important}',
      'body.tv-mode .nf-hero::before{animation:none!important;transform:none!important;inset:0!important}',
      'body.tv-mode .nf-hero::after{background:linear-gradient(to top,#000 10%,transparent 70%)!important}',
      'body.tv-mode .nf-cards,body.tv-mode .nf-app{scroll-behavior:auto!important;-webkit-overflow-scrolling:auto!important}',
      'body.tv-mode .vx-genre-bar,body.tv-mode .tv-hint,body.tv-mode .nf-card-overlay{display:none!important}',
      'body.tv-mode img{image-rendering:auto;content-visibility:auto}',
      'body.tv-mode .player-header{background:#111!important}'
    ].join('');
    document.head.appendChild(s);
  }

  function downgradeImages() {
    if (!isTv()) return;
    document.querySelectorAll('img[src*="image.tmdb.org"]').forEach(function (img) {
      var src = img.getAttribute('src') || '';
      if (src.indexOf('/w500') !== -1) img.src = src.replace('/w500', '/w185');
      else if (src.indexOf('/w342') !== -1) img.src = src.replace('/w342', '/w185');
      else if (src.indexOf('/original') !== -1) img.src = src.replace('/original', '/w780');
      if (img.decode) { try { img.decode().catch(function () {}); } catch (e) {} }
    });
  }

  function limitDom() {
    if (!isTv()) return;
    var rows = document.querySelectorAll('#nfRows .nf-row');
    rows.forEach(function (row, i) {
      if (i > 6) {
        row.style.display = 'none';
        return;
      }
      var cards = row.querySelectorAll('.nf-card, .nf-card-top, .nf-card-wide');
      for (var j = 15; j < cards.length; j++) cards[j].remove();
    });
  }

  function boot() {
    if (!isTv()) return;
    document.body.classList.add('tv-mode');
    injectGpuCss();
    setTimeout(function () {
      limitDom();
      downgradeImages();
    }, 600);
    setTimeout(function () {
      limitDom();
      downgradeImages();
    }, 2200);
  }

  var obs = new MutationObserver(function () {
    if (isTv()) boot();
  });
  obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); });
  } else {
    setTimeout(boot, 300);
  }

  document.addEventListener('vortex:catalog-ready', function () {
    if (isTv()) { limitDom(); downgradeImages(); }
  });
})();
