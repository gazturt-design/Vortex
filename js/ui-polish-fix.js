/** UI polish: posters morts — NO entrance animations, NO hero text blanking */
(function () {
  var TMDB = 'https://image.tmdb.org/t/p/w500';
  var PLACEHOLDER =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop stop-color="#1a1a1a"/><stop offset="1" stop-color="#2c2c2e"/></linearGradient></defs>' +
        '<rect width="100%" height="100%" fill="url(#g)"/>' +
        '<text x="50%" y="52%" fill="#666" font-family="system-ui,sans-serif" font-size="18" text-anchor="middle">Vortex</text>' +
      '</svg>'
    );

  function injectCss() {
    if (document.getElementById('uiPolishCss')) return;
    var s = document.createElement('style');
    s.id = 'uiPolishCss';
    s.textContent =
      '.nf-hero::before{display:none!important;animation:none!important;content:none!important;}' +
      '.nf-hero-layer{position:absolute;inset:0;z-index:0;background-size:cover;background-position:center 20%;' +
      'opacity:0;transition:opacity .9s ease;transform:none!important;animation:none!important;}' +
      '.nf-hero-layer.active{opacity:1!important;transform:none!important;animation:none!important;}' +
      '.nf-hero-content,.nf-hero-content.nf-fade-text,.nf-hero-content.is-out{' +
      'opacity:1!important;transform:none!important;filter:none!important;transition:none!important;}' +
      '.nf-row,.nf-card,.nf-card-wide,.nf-card img{animation:none!important;opacity:1!important;}' +
      '@media (max-width:820px){' +
      '.nf-card,.nf-card-wide,.nf-card-top .nf-top-img{transition:none!important;transform:none!important;}' +
      '.nf-card:hover,.nf-card-wide:hover{transform:none!important;}' +
      '}' +
      '@media (min-width:821px){' +
      '.nf-card{transition:transform .25s cubic-bezier(.33,0,0,1),box-shadow .25s ease;}' +
      '.nf-card:hover{transform:scale(1.08);opacity:1!important;}' +
      '}' +
      '.nf-card img.is-broken,.nf-top-img.is-broken{object-fit:cover;}' +
      '#vxResumeFab{transition:opacity .28s ease,transform .28s ease;}' +
      '#vxResumeFab:not(.show){opacity:0;transform:translateY(12px);pointer-events:none;}' +
      '#vxResumeFab.show{opacity:1;transform:translateY(0);}' +
      '.nf-cards{scroll-behavior:smooth;-webkit-overflow-scrolling:touch;}';
    document.head.appendChild(s);
  }

  function normalizeSrc(src) {
    if (!src) return '';
    src = String(src).trim();
    if (!src || src === 'null' || src === 'undefined') return '';
    if (src.startsWith('data:')) return src;
    if (src.startsWith('//')) return 'https:' + src;
    if (src.indexOf('image.tmdb.org') >= 0) return src;
    if (src.startsWith('http')) return src;
    if (src.charAt(0) === '/' || /^[a-zA-Z0-9_\/]+\.jpg/.test(src)) {
      return TMDB + (src.charAt(0) === '/' ? src : '/' + src);
    }
    return src;
  }

  function armImg(img, title) {
    if (!img || img.dataset.vxArmed) return;
    img.dataset.vxArmed = '1';
    img.decoding = 'async';
    img.loading = img.loading || 'lazy';
    img.style.opacity = '1';
    img.style.visibility = 'visible';
    var raw = img.getAttribute('src') || '';
    var norm = normalizeSrc(raw);
    if (norm && norm !== raw) img.setAttribute('src', norm);
    if (!norm) {
      img.src = PLACEHOLDER;
      img.classList.add('is-broken');
      return;
    }
    img.onerror = function () {
      if (img.dataset.vxFallback) return;
      img.dataset.vxFallback = '1';
      img.classList.add('is-broken');
      img.src = PLACEHOLDER;
      img.alt = title || img.alt || '';
    };
  }

  function fixPosters(root) {
    root = root || document;
    root.querySelectorAll('.nf-card img, .nf-card-top img, .nf-top-img').forEach(function (img) {
      var title = '';
      try {
        var card = img.closest('.nf-card, .nf-card-top');
        if (card) {
          var t = card.querySelector('.nf-card-title');
          title = (t && t.textContent) || img.alt || '';
        }
      } catch (e) {}
      armImg(img, title);
    });
  }

  function boot() {
    injectCss();
    fixPosters();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 500);
  setTimeout(boot, 1500);
  setTimeout(boot, 3500);

  var rows = document.getElementById('nfRows');
  function observe(r) {
    if (!r) return;
    new MutationObserver(function () { fixPosters(r); }).observe(r, { childList: true, subtree: true });
  }
  observe(rows);
  if (!rows) setTimeout(function () { observe(document.getElementById('nfRows')); }, 800);
})();
