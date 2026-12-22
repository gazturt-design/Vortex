/** Mobile cleanup — une seule barre filtres, hero visible, posters stables, header clean */
(function () {
  function injectCss() {
    if (document.getElementById('mobileCleanupCss')) return;
    var s = document.createElement('style');
    s.id = 'mobileCleanupCss';
    s.textContent =
      '@media (max-width: 820px){' +
      '.vx-genre-bar,.vx-mood-bar,.vx-dur-bar{display:none!important;}' +
      '.nf-hero{' +
      'display:flex!important;min-height:420px!important;height:auto!important;' +
      'aspect-ratio:2/3!important;max-height:72vh!important;' +
      'margin:8px 14px 12px!important;border-radius:12px!important;' +
      'overflow:hidden!important;padding:0!important;align-items:flex-end!important;' +
      '}' +
      '.nf-hero-layer,.nf-hero-layer.active{' +
      'opacity:1!important;inset:0!important;transform:none!important;animation:none!important;' +
      '}' +
      '.nf-hero-content{' +
      'width:100%!important;max-width:100%!important;padding:16px 14px!important;' +
      'text-align:center!important;z-index:5!important;' +
      '}' +
      '.nf-hero h1{font-size:1.4rem!important;margin-bottom:6px!important;}' +
      '.nf-hero p{display:none!important;}' +
      '.nf-hero-badge{display:none!important;}' +
      '.nf-buttons{justify-content:center!important;gap:8px!important;}' +
      '.nf-btn{flex:1!important;max-width:48%!important;}' +
      '.nf-card,.nf-card img,.nf-card-wide,.nf-card-wide img{' +
      'opacity:1!important;visibility:visible!important;' +
      'animation:none!important;transform:none!important;' +
      '}' +
      '.nf-row{animation:none!important;opacity:1!important;}' +
      '.vx-resume-fab,#vxResumeFab{bottom:72px!important;z-index:250!important;}' +
      '.vx-group-nav{top:auto;position:relative!important;' +
      'padding:6px 12px 10px!important;background:transparent!important;' +
      'border:none!important;backdrop-filter:none!important;}' +
      '.nf-header .nf-right,.nf-header .nf-icon-btn,.nf-header .nf-avatar,#mnBtn{display:none!important;}' +
      '}' +
      '@media (min-width:821px){' +
      '.vx-mood-bar{display:none!important;}' +
      '}';
    document.head.appendChild(s);
  }

  function stripHeaderRight() {
    if (window.matchMedia('(min-width:821px)').matches) return;
    document.querySelectorAll('.nf-header .nf-right, .nf-header .nf-icon-btn, .nf-header .nf-avatar, #mnBtn').forEach(function (el) {
      if (el.id === 'nfDesktopRight' || (el.closest && el.closest('#nfDesktopRight'))) return;
      el.remove();
    });
  }

  function dedupeHistoryRows() {
    var rows = document.getElementById('nfRows');
    if (!rows) return;
    var seenContinue = false;
    rows.querySelectorAll('.nf-row').forEach(function (row) {
      var t = ((row.querySelector('.nf-row-title') || {}).textContent || '').toLowerCase();
      if (/continuer|continue/.test(t)) {
        if (seenContinue) row.style.display = 'none';
        else { seenContinue = true; row.style.display = ''; }
      }
    });
  }

  function stabilizePosters() {
    document.querySelectorAll('.nf-card img, .nf-card-wide img, .nf-top-img').forEach(function (img) {
      if (!img.src || img.dataset.stable) return;
      img.dataset.stable = '1';
      img.style.opacity = '1';
      img.style.visibility = 'visible';
      img.addEventListener('load', function () {
        img.style.opacity = '1';
        img.style.visibility = 'visible';
      });
    });
  }

  function ensureHeroBackdrop() {
    var hero = document.querySelector('.nf-hero');
    if (!hero) return;
    var layer = hero.querySelector('.nf-hero-layer.active') || hero.querySelector('.nf-hero-layer');
    if (layer) {
      layer.style.opacity = '1';
      if (!layer.style.backgroundImage) {
        var bg = getComputedStyle(hero).getPropertyValue('--hero-bg');
        if (bg) layer.style.backgroundImage = bg;
      }
    } else {
      hero.style.backgroundImage = getComputedStyle(hero).getPropertyValue('--hero-bg') || '';
      hero.style.backgroundSize = 'cover';
      hero.style.backgroundPosition = 'center 20%';
    }
    var content = hero.querySelector('.nf-hero-content');
    if (content) content.style.opacity = '1';
  }

  function collapseFilters() {
    var navs = document.querySelectorAll('#vxGroupNav, .vx-group-nav');
    navs.forEach(function (n, i) { if (i > 0) n.remove(); });
    document.querySelectorAll('.vx-genre-bar, .vx-mood-bar, .vx-dur-bar').forEach(function (el) {
      if (window.matchMedia('(max-width:820px)').matches) el.style.display = 'none';
    });
  }

  function boot() {
    injectCss();
    stripHeaderRight();
    collapseFilters();
    dedupeHistoryRows();
    stabilizePosters();
    ensureHeroBackdrop();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 200); });
  else setTimeout(boot, 200);
  setTimeout(boot, 1000);
  setTimeout(boot, 2500);
  setTimeout(boot, 5000);

  function watch() {
    var rows = document.getElementById('nfRows');
    if (!rows) return setTimeout(watch, 500);
    var t = null;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () {
        stripHeaderRight();
        collapseFilters();
        dedupeHistoryRows();
        stabilizePosters();
        ensureHeroBackdrop();
      }, 120);
    }).observe(rows, { childList: true, subtree: true });
    var header = document.querySelector('.nf-header');
    if (header) {
      new MutationObserver(function () { stripHeaderRight(); }).observe(header, { childList: true, subtree: true });
    }
  }
  watch();
})();
