/** Interface groupee (non destructive) + Rick et Morty */
(function () {
  var KEY = '1f54bd990f1cdfb230adb312546d765d';
  var IMG = 'https://image.tmdb.org/t/p/w500';
  var BIG = 'https://image.tmdb.org/t/p/original';
  var RICK = { id: 60625, type: 'tv', title: 'Rick et Morty' };

  var FILTERS = [
    { id: 'all', label: 'Tout', match: null },
    { id: 'you', label: 'Pour toi', match: /ma liste|continuer|top 10|tendance|favoris/i },
    { id: 'series', label: 'Series', match: /serie|series|\btv\b|drame|crime/i },
    { id: 'cult', label: 'Cultes', match: /culte|comed|rick|morty|office|breaking|the boys/i },
    { id: 'movies', label: 'Films', match: /film|cinema|box-office|action|aventure|horreur|science|fantasy/i },
    { id: 'anime', label: 'Anime', match: /anime|manga|animation|vortex anime/i },
  ];

  function ensureNav() {
    if (document.getElementById('vxGroupNav')) return;
    var rows = document.getElementById('nfRows');
    if (!rows) return;
    var nav = document.createElement('div');
    nav.className = 'vx-group-nav';
    nav.id = 'vxGroupNav';
    nav.innerHTML = FILTERS.map(function (f, i) {
      return '<button type="button" class="vx-chip' + (i === 0 ? ' active' : '') + '" data-fid="' + f.id + '">' + f.label + '</button>';
    }).join('');
    rows.parentNode.insertBefore(nav, rows);
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('.vx-chip');
      if (!b) return;
      nav.querySelectorAll('.vx-chip').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      applyFilter(b.getAttribute('data-fid'));
    });
  }

  function applyFilter(fid) {
    var rule = FILTERS.find(function (f) { return f.id === fid; }) || FILTERS[0];
    document.querySelectorAll('#nfRows > .nf-row, #nfRows .nf-row').forEach(function (row) {
      if (row.id === 'row-rick-morty' && (fid === 'cult' || fid === 'all' || fid === 'series')) {
        row.style.display = '';
        return;
      }
      if (!rule.match) {
        row.style.display = '';
        return;
      }
      var title = ((row.querySelector('.nf-row-title') || {}).textContent || '');
      row.style.display = rule.match.test(title) ? '' : 'none';
    });
    var banner = document.getElementById('vxRickBanner');
    if (banner) {
      banner.style.display = (fid === 'all' || fid === 'cult' || fid === 'series') ? '' : 'none';
    }
  }

  async function tmdb(path) {
    try {
      var r = await fetch('https://api.themoviedb.org/3' + path + (path.indexOf('?') >= 0 ? '&' : '?') + 'api_key=' + KEY + '&language=fr-FR');
      if (!r.ok) return null;
      return await r.json();
    } catch (e) { return null; }
  }

  function makeCard(m, type) {
    type = type || 'tv';
    if (typeof createPortraitCard === 'function') return createPortraitCard(Object.assign({}, m, { media_type: type }));
    var div = document.createElement('div');
    div.className = 'nf-card';
    var title = m.title || m.name || '';
    var poster = m.poster_path ? IMG + m.poster_path : '';
    div.innerHTML = (poster ? '<img src="' + poster + '" alt="" loading="lazy"/>' : '') +
      '<div class="nf-card-overlay"><div class="nf-card-title">' + title + '</div></div>';
    div.onclick = function () {
      if (typeof openDetails === 'function') openDetails(m.id, type);
      else if (typeof play === 'function') play(m.id, title, type, 1, 1, m.poster_path || '');
    };
    return div;
  }

  async function addRick() {
    if (document.getElementById('row-rick-morty')) return;
    var data = await tmdb('/tv/' + RICK.id);
    if (!data) return;

    var rows = document.getElementById('nfRows');
    if (!rows) return;

    // banner (does not rebuild rows)
    if (!document.getElementById('vxRickBanner')) {
      var banner = document.createElement('div');
      banner.id = 'vxRickBanner';
      var bg = data.backdrop_path ? BIG + data.backdrop_path : '';
      var overview = (data.overview || 'Science, portails et chaos familial.').slice(0, 150);
      banner.innerHTML =
        '<div class="vx-featured-banner">' +
        '<div class="bg" style="background-image:url(\'' + bg + '\')"></div>' +
        '<div class="shade"></div>' +
        '<div class="body">' +
        '<div class="kicker" style="color:#e50914;font-size:.7rem;font-weight:800;letter-spacing:.08em;margin-bottom:6px">SERIE CULTE</div>' +
        '<h3>Rick et Morty</h3>' +
        '<p>' + overview + '</p>' +
        '<div class="actions">' +
        '<button type="button" class="play" id="vxRickPlay">Lecture</button>' +
        '<button type="button" class="info" id="vxRickInfo">Episodes</button>' +
        '</div></div></div>';
      rows.insertBefore(banner, rows.firstChild);
      var pb = document.getElementById('vxRickPlay');
      var ib = document.getElementById('vxRickInfo');
      if (pb) pb.onclick = function () {
        if (typeof play === 'function') play(RICK.id, 'Rick et Morty', 'tv', 1, 1, data.poster_path || '');
      };
      if (ib) ib.onclick = function () {
        if (typeof openDetails === 'function') openDetails(RICK.id, 'tv');
      };
    }

    var rec = await tmdb('/tv/' + RICK.id + '/recommendations');
    var sim = await tmdb('/tv/' + RICK.id + '/similar');
    var pool = [data];
    var seen = new Set([String(RICK.id)]);
    function push(list) {
      (list || []).forEach(function (m) {
        if (!m || !m.poster_path || m.adult || seen.has(String(m.id))) return;
        seen.add(String(m.id));
        pool.push(m);
      });
    }
    push(rec && rec.results);
    push(sim && sim.results);

    var row = document.createElement('div');
    row.className = 'nf-row';
    row.id = 'row-rick-morty';
    row.innerHTML = '<div class="nf-row-title">Rick et Morty & univers</div><div class="nf-cards" id="row-rick-morty-cards"></div>';
    var after = document.getElementById('vxRickBanner');
    if (after && after.nextSibling) rows.insertBefore(row, after.nextSibling);
    else rows.insertBefore(row, rows.firstChild);

    var box = document.getElementById('row-rick-morty-cards');
    pool.slice(0, 16).forEach(function (m) { box.appendChild(makeCard(m, 'tv')); });
  }

  function fixTop10Structure() {
    document.querySelectorAll('.nf-card-top').forEach(function (el) {
      var num = el.querySelector('.nf-top-num');
      var img = el.querySelector('.nf-top-img, img');
      if (!num || !img) return;
      // ensure order: num then img as siblings, not stacked blocks
      if (num.nextElementSibling !== img) {
        el.insertBefore(num, el.firstChild);
        el.appendChild(img);
      }
      // kill inline styles that break layout
      num.style.position = '';
      img.style.position = '';
    });
  }

  function boot() {
    if (!document.getElementById('nfRows')) {
      setTimeout(boot, 400);
      return;
    }
    ensureNav();
    addRick();
    fixTop10Structure();
    setTimeout(fixTop10Structure, 1200);
    setTimeout(fixTop10Structure, 3000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 600); });
  else setTimeout(boot, 600);
})();
