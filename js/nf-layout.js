/** Netflix layout: nav links + header scroll */
(function () {
  function injectNav() {
    var header = document.querySelector('.nf-header');
    if (!header || document.getElementById('nfNav')) return;
    var logo = header.querySelector('.nf-logo');
    var nav = document.createElement('nav');
    nav.className = 'nf-nav';
    nav.id = 'nfNav';
    nav.innerHTML =
      '<button type="button" class="nf-nav-link active" data-filter="all">Accueil</button>' +
      '<button type="button" class="nf-nav-link" data-filter="tv">Series</button>' +
      '<button type="button" class="nf-nav-link" data-filter="movie">Films</button>' +
      '<button type="button" class="nf-nav-link" data-filter="anime">Anime</button>' +
      '<button type="button" class="nf-nav-link" data-filter="list">Ma Liste</button>';
    if (logo && logo.nextSibling) header.insertBefore(nav, logo.nextSibling);
    else header.appendChild(nav);

    nav.addEventListener('click', function (e) {
      var btn = e.target.closest('.nf-nav-link');
      if (!btn) return;
      nav.querySelectorAll('.nf-nav-link').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var f = btn.getAttribute('data-filter');
      document.querySelectorAll('.nf-row').forEach(function (row) {
        if (f === 'all') { row.style.display = ''; return; }
        if (f === 'list') {
          row.style.display = (row.id === 'row-fav') ? '' : 'none';
          return;
        }
        var title = (row.querySelector('.nf-row-title') || {}).textContent || '';
        var show = true;
        if (f === 'tv') show = /serie|series|tv|anime|manga/i.test(title);
        if (f === 'movie') show = /film|movie|cinema/i.test(title) || (!/serie|series|anime/i.test(title) && row.id !== 'row-fav');
        if (f === 'anime') show = /anime|manga|japon/i.test(title);
        row.style.display = show ? '' : 'none';
      });
      var app = document.getElementById('nfApp');
      if (app) app.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function headerScroll() {
    var app = document.getElementById('nfApp');
    var header = document.querySelector('.nf-header');
    if (!app || !header || header.__vxScroll) return;
    header.__vxScroll = true;
    app.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', app.scrollTop > 40);
    }, { passive: true });
  }

  function boot() {
    injectNav();
    headerScroll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 800);
})();
