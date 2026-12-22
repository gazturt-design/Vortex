/** Interface groupee + Rick et Morty en vedette */
(function () {
  var KEY = '1f54bd990f1cdfb230adb312546d765d';
  var IMG = 'https://image.tmdb.org/t/p/w500';
  var BIG = 'https://image.tmdb.org/t/p/original';

  // Rick and Morty TMDB
  var RICK = { id: 60625, type: 'tv', title: 'Rick et Morty' };

  var GROUPS = [
    {
      id: 'g-for-you',
      label: 'Pour toi',
      match: /ma liste|continuer|top 10|tendance|vedette|favoris/i,
    },
    {
      id: 'g-series',
      label: 'Series',
      match: /serie|series|tv|drame|crime|thriller|netflix|prime|disney/i,
    },
    {
      id: 'g-cult',
      label: 'Cultes & comedies',
      match: /culte|comed|office|breaking|rick|morty|the boys/i,
    },
    {
      id: 'g-movies',
      label: 'Films',
      match: /film|cinema|box-office|action|aventure|horreur|scifi|science|fantasy|romance/i,
    },
    {
      id: 'g-anime',
      label: 'Anime & Manga',
      match: /anime|manga|animation|vortex anime|manhwa|manhua/i,
    },
  ];

  function injectCss() {
    if (document.getElementById('groupedUiCss')) return;
    var s = document.createElement('style');
    s.id = 'groupedUiCss';
    s.textContent =
      '.vx-group-nav{position:sticky;top:52px;z-index:90;display:flex;gap:8px;overflow-x:auto;' +
      'padding:10px 16px 12px;background:linear-gradient(180deg,rgba(0,0,0,.92),rgba(0,0,0,.75));' +
      'backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);scrollbar-width:none;}' +
      '.vx-group-nav::-webkit-scrollbar{display:none}' +
      '.vx-chip{flex:0 0 auto;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.18);' +
      'background:rgba(255,255,255,.06);color:#fff;font-size:.8rem;font-weight:650;cursor:pointer;' +
      'transition:background .2s,color .2s,border-color .2s}' +
      '.vx-chip:hover{background:rgba(255,255,255,.12)}' +
      '.vx-chip.active{background:#fff;color:#000;border-color:transparent}' +
      '.vx-section{padding:8px 0 4px}' +
      '.vx-section-head{display:flex;align-items:center;justify-content:space-between;' +
      'padding:18px 16px 8px;gap:12px}' +
      '.vx-section-title{font-size:1.15rem;font-weight:800;letter-spacing:-.02em;color:#fff;' +
      'display:flex;align-items:center;gap:10px}' +
      '.vx-section-title i{width:8px;height:8px;border-radius:50%;background:#e50914;display:inline-block}' +
      '.vx-section-count{font-size:.72rem;color:#888;font-weight:600}' +
      '.vx-featured-banner{margin:8px 16px 18px;border-radius:14px;overflow:hidden;position:relative;' +
      'min-height:168px;background:#111;border:1px solid rgba(255,255,255,.08);' +
      'box-shadow:0 12px 40px rgba(0,0,0,.45)}' +
      '.vx-featured-banner .bg{position:absolute;inset:0;background-size:cover;background-position:center 20%;' +
      'filter:saturate(1.05);transform:scale(1.02)}' +
      '.vx-featured-banner .shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.92) 10%,rgba(0,0,0,.35) 70%,transparent)}' +
      '.vx-featured-banner .body{position:relative;z-index:2;padding:20px 18px;max-width:70%}' +
      '.vx-featured-banner .kicker{color:#e50914;font-size:.7rem;font-weight:800;letter-spacing:.08em;margin-bottom:6px}' +
      '.vx-featured-banner h3{margin:0 0 6px;font-size:1.45rem;font-weight:900}' +
      '.vx-featured-banner p{margin:0 0 12px;color:#ccc;font-size:.82rem;line-height:1.35;max-width:36ch}' +
      '.vx-featured-banner .actions{display:flex;gap:8px;flex-wrap:wrap}' +
      '.vx-featured-banner button{border:none;border-radius:6px;padding:10px 16px;font-weight:750;cursor:pointer;font-size:.85rem}' +
      '.vx-featured-banner .play{background:#fff;color:#000}' +
      '.vx-featured-banner .info{background:rgba(109,109,110,.55);color:#fff}' +
      '@media (max-width:820px){' +
      '.vx-group-nav{top:auto;position:relative}' +
      '.vx-featured-banner .body{max-width:100%}' +
      '.vx-featured-banner{min-height:200px}' +
      '}';
    document.head.appendChild(s);
  }

  function ensureNav() {
    if (document.getElementById('vxGroupNav')) return document.getElementById('vxGroupNav');
    var app = document.getElementById('nfApp');
    var rows = document.getElementById('nfRows');
    if (!app || !rows) return null;
    var nav = document.createElement('div');
    nav.className = 'vx-group-nav';
    nav.id = 'vxGroupNav';
    nav.innerHTML = GROUPS.map(function (g, i) {
      return '<button type="button" class="vx-chip' + (i === 0 ? ' active' : '') + '" data-gid="' + g.id + '">' + g.label + '</button>';
    }).join('') + '<button type="button" class="vx-chip" data-gid="all">Tout</button>';
    rows.parentNode.insertBefore(nav, rows);
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('.vx-chip');
      if (!b) return;
      nav.querySelectorAll('.vx-chip').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      filterGroup(b.getAttribute('data-gid'));
    });
    return nav;
  }

  function filterGroup(gid) {
    document.querySelectorAll('.vx-section').forEach(function (sec) {
      if (gid === 'all') {
        sec.style.display = '';
        return;
      }
      sec.style.display = sec.id === gid ? '' : 'none';
    });
    // also show ungrouped rows when 'all'
    document.querySelectorAll('#nfRows > .nf-row').forEach(function (row) {
      if (row.closest('.vx-section')) return;
      row.style.display = gid === 'all' ? '' : 'none';
    });
    var app = document.getElementById('nfApp');
    if (app) app.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function wrapGroups() {
    var rowsEl = document.getElementById('nfRows');
    if (!rowsEl || rowsEl.dataset.grouped === '1') return;
    var rows = Array.prototype.slice.call(rowsEl.querySelectorAll(':scope > .nf-row'));
    if (rows.length < 3) return;

    var buckets = {};
    GROUPS.forEach(function (g) { buckets[g.id] = []; });
    var orphan = [];

    rows.forEach(function (row) {
      var title = ((row.querySelector('.nf-row-title') || {}).textContent || '').trim();
      var placed = false;
      for (var i = 0; i < GROUPS.length; i++) {
        if (GROUPS[i].match.test(title)) {
          buckets[GROUPS[i].id].push(row);
          placed = true;
          break;
        }
      }
      if (!placed) orphan.push(row);
    });

    // rebuild
    rowsEl.innerHTML = '';
    GROUPS.forEach(function (g) {
      var list = buckets[g.id];
      if (!list.length) return;
      var sec = document.createElement('section');
      sec.className = 'vx-section';
      sec.id = g.id;
      sec.innerHTML =
        '<div class="vx-section-head">' +
        '<div class="vx-section-title"><i></i>' + g.label + '</div>' +
        '<div class="vx-section-count">' + list.length + ' categories</div>' +
        '</div>';
      // featured banner slot for cultes
      if (g.id === 'g-cult') {
        var slot = document.createElement('div');
        slot.id = 'vxRickBanner';
        sec.appendChild(slot);
      }
      list.forEach(function (r) { sec.appendChild(r); });
      rowsEl.appendChild(sec);
    });
    orphan.forEach(function (r) { rowsEl.appendChild(r); });
    rowsEl.dataset.grouped = '1';
  }

  async function tmdb(path) {
    try {
      var r = await fetch('https://api.themoviedb.org/3' + path + (path.indexOf('?') >= 0 ? '&' : '?') + 'api_key=' + KEY + '&language=fr-FR');
      if (!r.ok) return null;
      return await r.json();
    } catch (e) { return null; }
  }

  function cardFromItem(m, type) {
    type = type || m.media_type || 'tv';
    if (typeof createPortraitCard === 'function') {
      return createPortraitCard({ ...m, media_type: type });
    }
    var div = document.createElement('div');
    div.className = 'nf-card';
    var title = m.title || m.name || '';
    var poster = m.poster_path ? IMG + m.poster_path : '';
    div.innerHTML =
      (poster ? '<img src="' + poster + '" alt="" loading="lazy"/>' : '') +
      '<div class="nf-card-overlay"><div class="nf-card-title">' + title + '</div></div>';
    div.onclick = function () {
      if (typeof openDetails === 'function') openDetails(m.id, type);
      else if (typeof play === 'function') play(m.id, title, type, 1, 1, m.poster_path || '');
    };
    return div;
  }

  async function addRickRow() {
    if (document.getElementById('row-rick-morty')) return;
    var data = await tmdb('/tv/' + RICK.id);
    if (!data) return;

    // similar / recommendations
    var rec = await tmdb('/tv/' + RICK.id + '/recommendations');
    var sim = await tmdb('/tv/' + RICK.id + '/similar');
    var pool = [];
    var seen = new Set([String(RICK.id)]);
    pool.push(data);
    function pushList(list) {
      (list || []).forEach(function (m) {
        if (!m || !m.poster_path || m.adult) return;
        if (seen.has(String(m.id))) return;
        seen.add(String(m.id));
        pool.push(m);
      });
    }
    pushList(rec && rec.results);
    pushList(sim && sim.results);

    var rows = document.getElementById('nfRows');
    if (!rows) return;

    var row = document.createElement('div');
    row.className = 'nf-row';
    row.id = 'row-rick-morty';
    row.innerHTML =
      '<div class="nf-row-title">Rick et Morty & univers</div>' +
      '<div class="nf-cards" id="row-rick-morty-cards"></div>';

    // place near top if possible
    var first = rows.querySelector('.nf-row');
    if (first) rows.insertBefore(row, first.nextSibling);
    else rows.appendChild(row);

    var box = document.getElementById('row-rick-morty-cards');
    pool.slice(0, 18).forEach(function (m) {
      box.appendChild(cardFromItem(m, 'tv'));
    });

    // banner
    renderRickBanner(data);
  }

  function renderRickBanner(data) {
    var slot = document.getElementById('vxRickBanner');
    // if groups not ready, put banner above rows
    if (!slot) {
      var rows = document.getElementById('nfRows');
      if (!rows) return;
      slot = document.createElement('div');
      slot.id = 'vxRickBanner';
      rows.insertBefore(slot, rows.firstChild);
    }
    if (slot.dataset.ready === '1') return;
    var bg = data.backdrop_path ? BIG + data.backdrop_path : (data.poster_path ? BIG + data.poster_path : '');
    var overview = (data.overview || 'Science, portails et chaos familial.').slice(0, 160);
    slot.innerHTML =
      '<div class="vx-featured-banner">' +
      '<div class="bg" style="background-image:url(\'' + bg + '\')"></div>' +
      '<div class="shade"></div>' +
      '<div class="body">' +
      '<div class="kicker">SERIE CULTE</div>' +
      '<h3>Rick et Morty</h3>' +
      '<p>' + overview + '</p>' +
      '<div class="actions">' +
      '<button type="button" class="play" id="vxRickPlay">Lecture</button>' +
      '<button type="button" class="info" id="vxRickInfo">Episodes</button>' +
      '</div></div></div>';
    slot.dataset.ready = '1';
    var playBtn = document.getElementById('vxRickPlay');
    var infoBtn = document.getElementById('vxRickInfo');
    if (playBtn) {
      playBtn.onclick = function () {
        if (typeof play === 'function') play(RICK.id, 'Rick et Morty', 'tv', 1, 1, data.poster_path || '');
      };
    }
    if (infoBtn) {
      infoBtn.onclick = function () {
        if (typeof openDetails === 'function') openDetails(RICK.id, 'tv');
      };
    }
  }

  async function run() {
    injectCss();
    ensureNav();
    await addRickRow();
    // wait a bit for other catalog scripts then group
    setTimeout(function () {
      wrapGroups();
      ensureNav();
      // re-render banner into cult section if now present
      var b = document.getElementById('vxRickBanner');
      if (b && !b.dataset.ready) {
        tmdb('/tv/' + RICK.id).then(function (d) { if (d) renderRickBanner(d); });
      }
    }, 1800);
    setTimeout(function () {
      if (document.getElementById('nfRows') && document.getElementById('nfRows').dataset.grouped !== '1') {
        wrapGroups();
      }
    }, 4000);
  }

  function boot() {
    if (!document.getElementById('nfRows')) {
      setTimeout(boot, 400);
      return;
    }
    run();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 500); });
  else setTimeout(boot, 500);
})();
