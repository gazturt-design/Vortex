/** Netflix mobile chrome - Accueil / pills / bottom tabs */
(function () {
  function ensureHeader() {
    var header = document.querySelector('.nf-header');
    if (!header) return;

    if (!document.getElementById('nfMobileTitle')) {
      var top = document.createElement('div');
      top.className = 'nf-header-top';
      top.id = 'nfHeaderTop';

      var title = document.createElement('div');
      title.className = 'nf-mobile-title';
      title.id = 'nfMobileTitle';
      title.innerHTML = '<span class="n-mark">N</span><span>Accueil</span>';

      var right = header.querySelector('.nf-right');
      top.appendChild(title);
      if (right) top.appendChild(right);
      header.insertBefore(top, header.firstChild);
    }

    if (!document.getElementById('nfMobilePills')) {
      var pills = document.createElement('div');
      pills.className = 'nf-mobile-pills';
      pills.id = 'nfMobilePills';
      var items = [
        { id: 'tv', label: 'Series' },
        { id: 'movie', label: 'Films' },
        { id: 'new', label: 'Tout nouveau' },
        { id: 'cat', label: 'Categories' }
      ];
      items.forEach(function (it) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'nf-mobile-pill';
        b.textContent = it.label;
        b.dataset.filter = it.id;
        b.onclick = function () {
          pills.querySelectorAll('.nf-mobile-pill').forEach(function (x) {
            x.classList.remove('active');
          });
          b.classList.add('active');
          filterRows(it.id);
        };
        pills.appendChild(b);
      });
      header.appendChild(pills);
    }
  }

  function filterRows(f) {
    document.querySelectorAll('.nf-row').forEach(function (row) {
      if (f === 'cat' || f === 'new') {
        row.style.display = '';
        return;
      }
      var title = ((row.querySelector('.nf-row-title') || {}).textContent || '').toLowerCase();
      var show = true;
      if (f === 'tv') show = /serie|series|tv|anime|manga/.test(title);
      if (f === 'movie') show = /film|movie|cinema/.test(title) || (!/serie|series|anime/.test(title) && row.id !== 'row-fav');
      row.style.display = show ? '' : 'none';
    });
    var app = document.getElementById('nfApp');
    if (app) app.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function ensureTabbar() {
    if (document.getElementById('nfMobileTabbar')) return;
    var bar = document.createElement('nav');
    bar.className = 'nf-mobile-tabbar';
    bar.id = 'nfMobileTabbar';
    bar.innerHTML =
      '<button type="button" class="nf-tab active" data-tab="home"><span class="ico">H</span>Accueil</button>' +
      '<button type="button" class="nf-tab" data-tab="clips"><span class="ico">E</span>Extraits</button>' +
      '<button type="button" class="nf-tab" data-tab="search"><span class="ico">S</span>Recherche</button>' +
      '<button type="button" class="nf-tab" data-tab="me"><span class="ico">M</span>Mon Vortex</button>';
    document.body.appendChild(bar);

    bar.addEventListener('click', function (e) {
      var t = e.target.closest('.nf-tab');
      if (!t) return;
      bar.querySelectorAll('.nf-tab').forEach(function (x) { x.classList.remove('active'); });
      t.classList.add('active');
      var tab = t.getAttribute('data-tab');
      if (tab === 'search' && typeof openSearch === 'function') openSearch();
      if (tab === 'me' && typeof openAccount === 'function') openAccount();
      if (tab === 'home') {
        var app = document.getElementById('nfApp');
        if (app) app.scrollTo({ top: 0, behavior: 'smooth' });
        if (typeof closeSearch === 'function') try { closeSearch(); } catch (err) {}
      }
      if (tab === 'clips') {
        var rows = document.getElementById('nfRows');
        if (rows) rows.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  function heroTags() {
    var content = document.querySelector('.nf-hero-content');
    if (!content || content.querySelector('.nf-hero-tags')) return;
    var tags = document.createElement('div');
    tags.className = 'nf-hero-tags';
    tags.innerHTML = '<span>Selection</span><span>Populaire</span><span>VF</span>';
    var h1 = content.querySelector('h1');
    if (h1 && h1.nextSibling) content.insertBefore(tags, h1.nextSibling);
    else content.appendChild(tags);

    var info = content.querySelector('.nf-btn-info');
    if (info) info.textContent = '+ Ma liste';
    var play = content.querySelector('.nf-btn-play');
    if (play) play.textContent = 'Lecture';
  }

  function boot() {
    ensureHeader();
    ensureTabbar();
    heroTags();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 600);
  setTimeout(boot, 1800);
})();
