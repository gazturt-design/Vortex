/** Hero inline preview + simpler filters */
(function () {
  var KEY = '1f54bd990f1cdfb230adb312546d765d';
  var PREVIEW_DELAY = 3000;
  var previewTimer = null;
  var gen = 0;

  function css() {
    if (document.getElementById('heroPreviewCss')) return;
    var s = document.createElement('style');
    s.id = 'heroPreviewCss';
    s.textContent = '.nf-hero{overflow:hidden}.nf-hero-preview{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:0;transition:opacity 1s ease;background:#000}.nf-hero-preview.is-on{opacity:1}.nf-hero-preview iframe,.nf-hero-preview video{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:cover;transform:scale(1.12);pointer-events:none}.nf-hero-preview::after{content:"";position:absolute;inset:0;z-index:2;background:linear-gradient(90deg, rgba(0,0,0,.82) 0%, rgba(0,0,0,.45) 42%, rgba(0,0,0,.15) 70%, rgba(0,0,0,.35) 100%),linear-gradient(to top, rgba(0,0,0,.85) 0%, transparent 45%)}.nf-hero-content{position:relative;z-index:3}.nf-hero-preview-tag{position:absolute;right:16px;bottom:48px;z-index:4;font-size:.68rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.8);background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(10px);padding:6px 10px;border-radius:999px;opacity:0;transition:opacity .4s}.nf-hero-preview.is-on ~ .nf-hero-preview-tag{opacity:1}.vx-filters-wrap{position:sticky;top:58px;z-index:41;background:rgba(8,8,12,.55);backdrop-filter:blur(18px);border-bottom:1px solid rgba(255,255,255,.08)}.vx-filters-wrap .vx-mood-bar,.vx-filters-wrap .vx-genre-bar,.vx-filters-wrap .vx-dur-bar{position:static!important;top:auto!important;background:transparent!important;border:none!important;padding-top:6px;padding-bottom:6px}.vx-filters-wrap .vx-genre-bar,.vx-filters-wrap .vx-dur-bar{display:none}.vx-filters-wrap.is-open .vx-genre-bar,.vx-filters-wrap.is-open .vx-dur-bar{display:flex}.vx-filter-toggle{margin:6px 16px 8px;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#eee;font-size:.75rem;font-weight:700;cursor:pointer}';
    document.head.appendChild(s);
  }

  function ensurePreviewShell() {
    var hero = document.querySelector('.nf-hero');
    if (!hero) return null;
    var box = document.getElementById('nfHeroPreview');
    if (!box) {
      box = document.createElement('div');
      box.id = 'nfHeroPreview';
      box.className = 'nf-hero-preview';
      box.innerHTML = '<div id="nfHeroPreviewMount"></div>';
      hero.insertBefore(box, hero.firstChild);
      var tag = document.createElement('div');
      tag.className = 'nf-hero-preview-tag';
      tag.id = 'nfHeroPreviewTag';
      tag.textContent = 'Apercu';
      hero.appendChild(tag);
    }
    return box;
  }

  function stopPreview() {
    var box = document.getElementById('nfHeroPreview');
    var mount = document.getElementById('nfHeroPreviewMount');
    if (box) box.classList.remove('is-on');
    if (mount) mount.innerHTML = '';
  }

  async function fetchTrailerKey(id, type) {
    try {
      var r = await fetch('https://api.themoviedb.org/3/' + type + '/' + id + '/videos?api_key=' + KEY + '&language=fr-FR');
      var data = await r.json();
      var list = data && data.results ? data.results : [];
      if (!list.length) {
        var r2 = await fetch('https://api.themoviedb.org/3/' + type + '/' + id + '/videos?api_key=' + KEY + '&language=en-US');
        list = (await r2.json()).results || [];
      }
      var yt = list.find(function (v) { return v.site === 'YouTube' && /Trailer|Teaser|Clip|Opening/i.test(v.type); }) || list.find(function (v) { return v.site === 'YouTube'; });
      return yt ? yt.key : null;
    } catch (e) { return null; }
  }

  function playYt(key) {
    var box = ensurePreviewShell();
    var mount = document.getElementById('nfHeroPreviewMount');
    if (!box || !mount || !key) return;
    var src = 'https://www.youtube-nocookie.com/embed/' + key + '?autoplay=1&mute=1&controls=0&rel=0&playsinline=1&modestbranding=1&showinfo=0&iv_load_policy=3&loop=1&playlist=' + key + '&start=3';
    mount.innerHTML = '<iframe src="' + src + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Apercu"></iframe>';
    setTimeout(function () { box.classList.add('is-on'); }, 280);
  }

  function onSlide(slide) {
    if (!slide || !slide.id) return;
    var my = ++gen;
    stopPreview();
    clearTimeout(previewTimer);
    previewTimer = setTimeout(async function () {
      if (my !== gen) return;
      var key = await fetchTrailerKey(slide.id, slide.type || 'movie');
      if (my !== gen) return;
      if (key) playYt(key); else stopPreview();
    }, PREVIEW_DELAY);
  }

  function simplifyFilters() {
    var mood = document.getElementById('vxMoodBar');
    var genre = document.getElementById('vxGenreBar');
    var dur = document.getElementById('vxDurBar');
    if (!mood && !genre) return;
    var wrap = document.getElementById('vxFiltersWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'vxFiltersWrap';
      wrap.className = 'vx-filters-wrap';
      var anchor = mood || genre || dur;
      if (!anchor || !anchor.parentNode) return;
      anchor.parentNode.insertBefore(wrap, anchor);
      var toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'vx-filter-toggle';
      toggle.textContent = 'Filtres · genres & duree';
      toggle.onclick = function () { wrap.classList.toggle('is-open'); };
      wrap.appendChild(toggle);
    }
    [mood, genre, dur].forEach(function (el) {
      if (el && el.parentNode !== wrap) wrap.appendChild(el);
    });
  }

  function boot() {
    css();
    ensurePreviewShell();
    simplifyFilters();
    window.addEventListener('vortex:hero-slide', function (e) { onSlide(e.detail); });
    if (window.__vortexHeroSlide) onSlide(window.__vortexHeroSlide);
    var po = document.getElementById('playerOverlay');
    if (po) {
      new MutationObserver(function () {
        if (po.classList.contains('active')) { clearTimeout(previewTimer); stopPreview(); }
      }).observe(po, { attributes: true, attributeFilter: ['class'] });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 600); });
  else setTimeout(boot, 600);
  setTimeout(simplifyFilters, 2500);
  setTimeout(simplifyFilters, 5000);
})();
