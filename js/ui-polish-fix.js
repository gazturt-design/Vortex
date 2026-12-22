/** UI polish: posters morts + animations fluides */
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
      /* Hero: kill double background + smooth layers */
      '.nf-hero::before{display:none!important;animation:none!important;}' +
      '.nf-hero-layer{position:absolute;inset:-4%;z-index:0;background-size:cover;background-position:center 20%;' +
      'opacity:0;transition:opacity 1.2s cubic-bezier(.4,0,.2,1);transform:scale(1.04);will-change:opacity;}' +
      '.nf-hero-layer.active{opacity:1;}' +
      '.nf-hero-content.nf-fade-text{transition:opacity .5s ease,transform .5s ease;}' +
      '.nf-hero-content.nf-fade-text.is-out{opacity:0;transform:translateY(10px);}' +
      /* Cards: no janky multi-transforms on mobile */
      '@media (max-width:820px){' +
      '.nf-card,.nf-card-wide,.nf-card-top .nf-top-img{transition:none!important;transform:none!important;}' +
      '.nf-card:hover,.nf-card-wide:hover{transform:none!important;}' +
      '}' +
      '@media (min-width:821px){' +
      '.nf-card{transition:transform .35s cubic-bezier(.22,1,.36,1),box-shadow .35s ease;}' +
      '.nf-card:hover{transform:translateY(-6px) scale(1.04);}' +
      '}' +
      /* Row enter once */
      '.nf-row.vx-anim-done{animation:none!important;}' +
      /* Broken poster state */
      '.nf-card img.is-broken,.nf-top-img.is-broken{object-fit:cover;filter:grayscale(.2);opacity:.85;}' +
      /* Resume FAB */
      '#vxResumeFab{transition:opacity .28s ease,transform .28s cubic-bezier(.22,1,.36,1);}' +
      '#vxResumeFab:not(.show){opacity:0;transform:translateY(12px);pointer-events:none;}' +
      '#vxResumeFab.show{opacity:1;transform:translateY(0);}' +
      /* Smooth horizontal scroll */
      '.nf-cards{scroll-behavior:smooth;-webkit-overflow-scrolling:touch;}';
    document.head.appendChild(s);
  }

  function normalizeSrc(src) {
    if (!src) return '';
    src = String(src).trim();
    if (!src || src === 'null' || src === 'undefined') return '';
    if (src.startsWith('data:')) return src;
    if (src.startsWith('//')) return 'https:' + src;
    if (src.startsWith('/')) return TMDB.replace('/w500', '') + src; // unlikely
    if (src.indexOf('image.tmdb.org') >= 0) return src;
    if (src.startsWith('http')) return src;
    // bare tmdb path like /abc.jpg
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
    root.querySelectorAll('.nf-card img, .nf-card-top img, .nf-top-img, .nf-hero img').forEach(function (img) {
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

  function markRowsAnimated() {
    document.querySelectorAll('.nf-row').forEach(function (row, i) {
      if (row.classList.contains('vx-anim-done')) return;
      // allow first paint animation then freeze
      setTimeout(function () {
        row.classList.add('vx-anim-done');
      }, 900 + i * 40);
    });
  }

  function fixHeroLayers() {
    var hero = document.querySelector('.nf-hero');
    if (!hero) return;
    // ensure carousel layers exist and ::before is gone (css handles display:none)
    var layers = hero.querySelectorAll('.nf-hero-layer');
    if (layers.length >= 2) {
      layers.forEach(function (l) {
        l.style.transition = 'opacity 1.2s cubic-bezier(.4,0,.2,1)';
      });
    }
  }

  function patchCreateCard() {
    // wrap global helpers if present
    if (typeof window.createPortraitCard === 'function' && !window.createPortraitCard.__vx) {
      var orig = window.createPortraitCard;
      window.createPortraitCard = function (m) {
        var el = orig.apply(this, arguments);
        try {
          var img = el && el.querySelector && el.querySelector('img');
          if (img) armImg(img, (m && (m.title || m.name)) || '');
          else if (el && m && m.poster_path) {
            // force img if missing
          }
        } catch (e) {}
        return el;
      };
      window.createPortraitCard.__vx = true;
    }
  }

  function boot() {
    injectCss();
    fixPosters();
    fixHeroLayers();
    markRowsAnimated();
    patchCreateCard();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 500);
  setTimeout(boot, 1500);
  setTimeout(boot, 3500);

  var rows = document.getElementById('nfRows');
  if (rows) {
    new MutationObserver(function () {
      fixPosters(rows);
      markRowsAnimated();
    }).observe(rows, { childList: true, subtree: true });
  } else {
    setTimeout(function () {
      var r = document.getElementById('nfRows');
      if (!r) return;
      new MutationObserver(function () {
        fixPosters(r);
        markRowsAnimated();
      }).observe(r, { childList: true, subtree: true });
    }, 800);
  }
})();
