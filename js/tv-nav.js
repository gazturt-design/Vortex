/** TV Navigation - webOS GPU-safe focus */
(function () {
  var FOCUSABLE = '.nf-card, .nf-card-wide, .nf-card-top, .nf-btn, .nf-icon-btn, .nf-avatar, .vx-genre-chip, .vx-mood-chip, .vx-dur-chip, .platform-card, .dm-btn-play, .dm-btn-fav, .dm-season-btn, .dm-episode, .player-btn, .vx-skip-btn, .vx-next-ep, .vx-broken-btn, .vx-queue-btn, .vx-resume-fab, .player-source-select';
  var enabled = false;
  var focusEl = null;
  var moving = false;

  function css() {
    if (document.getElementById('tvNavCss')) return;
    var s = document.createElement('style');
    s.id = 'tvNavCss';
    s.textContent =
      'body.tv-mode{cursor:none}' +
      'body.tv-mode *:focus{outline:none}' +
      'body.tv-mode .tv-focus{outline:3px solid #fff!important;outline-offset:4px!important;z-index:40!important}' +
      'body.tv-mode .nf-cards{scroll-behavior:auto}' +
      'body.tv-mode .nf-card{width:140px}' +
      'body.tv-mode .nf-icon-btn,body.tv-mode .player-btn{min-width:48px;min-height:48px}' +
      'body.tv-mode .nf-header{height:72px}';
    document.head.appendChild(s);
  }

  function isTv() {
    return document.body.classList.contains('tv-mode') || localStorage.getItem('vortex_platform') === 'tv';
  }
  function visible(el) {
    if (!el || el.disabled) return false;
    var st = getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
    var r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2 && r.bottom > -40 && r.top < innerHeight + 220;
  }
  function candidates(scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(FOCUSABLE)).filter(visible);
  }
  function scrollRowTo(el) {
    var row = el.closest('.nf-cards');
    if (!row) {
      el.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'center' });
      return;
    }
    var rowRect = row.getBoundingClientRect();
    var elRect = el.getBoundingClientRect();
    var offset = elRect.left - rowRect.left - (rowRect.width / 2 - elRect.width / 2);
    row.scrollBy({ left: offset, behavior: 'auto' });
    var top = el.getBoundingClientRect().top;
    if (top < 100 || top > innerHeight - 140) {
      el.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'nearest' });
    }
  }
  function setFocus(el, scroll) {
    if (!el || el === focusEl) return;
    if (focusEl) focusEl.classList.remove('tv-focus');
    focusEl = el;
    el.classList.add('tv-focus');
    try { el.setAttribute('tabindex', '0'); el.focus({ preventScroll: true }); } catch (e) {}
    if (scroll !== false) scrollRowTo(el);
  }
  function activate(el) {
    if (!el) return;
    if (el.tagName === 'SELECT') { el.focus(); return; }
    el.click();
  }
  function centerOf(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function findInDirection(dir) {
    var list = candidates();
    if (!list.length) return null;
    if (!focusEl || list.indexOf(focusEl) === -1) return list[0];
    var cur = centerOf(focusEl);
    var best = null, bestScore = Infinity;
    for (var i = 0; i < list.length; i++) {
      var el = list[i]; if (el === focusEl) continue;
      var c = centerOf(el);
      var dx = c.x - cur.x, dy = c.y - cur.y, ok = false;
      if (dir === 'left') ok = dx < -18 && Math.abs(dy) < Math.max(90, Math.abs(dx) * 1.25);
      if (dir === 'right') ok = dx > 18 && Math.abs(dy) < Math.max(90, Math.abs(dx) * 1.25);
      if (dir === 'up') ok = dy < -18 && Math.abs(dx) < Math.max(140, Math.abs(dy) * 1.45);
      if (dir === 'down') ok = dy > 18 && Math.abs(dx) < Math.max(140, Math.abs(dy) * 1.45);
      if (!ok) continue;
      var dist = (dir === 'left' || dir === 'right') ? Math.abs(dx) + Math.abs(dy) * 2.1 : Math.abs(dy) + Math.abs(dx) * 1.5;
      if (dist < bestScore) { bestScore = dist; best = el; }
    }
    if (!best && (dir === 'left' || dir === 'right')) {
      var row = focusEl.closest('.nf-cards, .nf-row, .platform-grid, .dm-seasons, .dm-episodes, .nf-right, .nf-buttons');
      if (row) {
        var sibs = candidates(row);
        var idx = sibs.indexOf(focusEl);
        if (idx >= 0) {
          if (dir === 'right' && sibs[idx + 1]) return sibs[idx + 1];
          if (dir === 'left' && sibs[idx - 1]) return sibs[idx - 1];
        }
      }
    }
    return best;
  }
  function findBestInList(list, dir) {
    if (!list.length) return null;
    if (!focusEl || list.indexOf(focusEl) === -1) return list[0];
    var cur = centerOf(focusEl);
    var best = null, bestScore = Infinity;
    for (var i = 0; i < list.length; i++) {
      var el = list[i]; if (el === focusEl) continue;
      var c = centerOf(el);
      var dx = c.x - cur.x, dy = c.y - cur.y, ok = false;
      if (dir === 'left') ok = dx < -6;
      if (dir === 'right') ok = dx > 6;
      if (dir === 'up') ok = dy < -6;
      if (dir === 'down') ok = dy > 6;
      if (!ok) continue;
      var dist = Math.abs(dx) + Math.abs(dy);
      if (dist < bestScore) { bestScore = dist; best = el; }
    }
    if (!best) {
      var idx = list.indexOf(focusEl);
      if (dir === 'right' || dir === 'down') best = list[idx + 1] || list[0];
      if (dir === 'left' || dir === 'up') best = list[idx - 1] || list[list.length - 1];
    }
    return best;
  }
  function bootstrapFocus() {
    if (!isTv()) return;
    enabled = true;
    document.body.classList.add('tv-mode');
    css();
    setTimeout(function () {
      var first = candidates()[0] || document.querySelector('.nf-btn-play, .platform-card, .nf-card');
      if (first) setFocus(first);
    }, 350);
  }
  function onKey(e) {
    if (!isTv()) return;
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    var key = e.key, code = e.keyCode;
    var isUp = key === 'ArrowUp' || code === 38;
    var isDown = key === 'ArrowDown' || code === 40;
    var isLeft = key === 'ArrowLeft' || code === 37;
    var isRight = key === 'ArrowRight' || code === 39;
    var isEnter = key === 'Enter' || key === ' ' || code === 13 || code === 23 || key === 'Select';
    var isBack = key === 'Escape' || key === 'Backspace' || code === 27 || code === 10009 || key === 'BrowserBack';
    if (!(isUp || isDown || isLeft || isRight || isEnter || isBack)) return;
    e.preventDefault();
    e.stopPropagation();
    if ((isUp || isDown || isLeft || isRight) && moving) return;
    if (isUp || isDown || isLeft || isRight) {
      moving = true;
      setTimeout(function () { moving = false; }, 120);
    }

    var playerOpen = document.getElementById('playerOverlay') && document.getElementById('playerOverlay').classList.contains('active');
    var detailsOpen = document.getElementById('detailsModal') && document.getElementById('detailsModal').classList.contains('active');
    var searchOpen = document.getElementById('searchOverlay') && document.getElementById('searchOverlay').classList.contains('active');

    if (isBack) {
      if (playerOpen && typeof closePlayer === 'function') { closePlayer(); setTimeout(function () { setFocus(candidates()[0]); }, 200); return; }
      if (detailsOpen && typeof closeDetails === 'function') { closeDetails(); setTimeout(function () { setFocus(candidates()[0]); }, 200); return; }
      if (searchOpen && typeof closeSearch === 'function') { closeSearch(); return; }
      return;
    }
    if (isEnter) {
      activate(focusEl || candidates()[0]);
      setTimeout(function () {
        if (document.getElementById('detailsModal') && document.getElementById('detailsModal').classList.contains('active')) {
          var play = document.getElementById('dmPlayBtn'); if (play) setFocus(play);
        } else if (document.getElementById('playerOverlay') && document.getElementById('playerOverlay').classList.contains('active')) {
          var btn = document.querySelector('.player-header .player-btn, #vxBrokenBtn, #playerSource'); if (btn) setFocus(btn);
        }
      }, 220);
      return;
    }
    var dir = null;
    if (isLeft) dir = 'left'; if (isRight) dir = 'right'; if (isUp) dir = 'up'; if (isDown) dir = 'down';
    if (!dir) return;
    var next = null;
    if (detailsOpen) {
      var scope = document.getElementById('detailsModal');
      var list = candidates(scope);
      next = findBestInList(list, dir);
      if (next && !scope.contains(next)) next = list[0];
    } else if (playerOpen) {
      next = findBestInList(candidates(document.querySelector('.player-header')), dir);
    } else next = findInDirection(dir);
    if (next) setFocus(next);
  }
  function onPointer(e) {
    if (!isTv()) return;
    var el = e.target.closest(FOCUSABLE);
    if (el && visible(el)) setFocus(el, false);
  }
  function watchPlatform() {
    var obs = new MutationObserver(function () {
      if (isTv() && !enabled) bootstrapFocus();
      if (!isTv() && enabled) {
        enabled = false;
        if (focusEl) focusEl.classList.remove('tv-focus');
        focusEl = null;
      }
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  function patchSelect() {
    if (window.__tvNavPatched) return;
    window.__tvNavPatched = true;
    var prev = window.selectPlatform;
    if (typeof prev === 'function') {
      window.selectPlatform = function (p) {
        var r = prev.apply(this, arguments);
        if (p === 'tv') setTimeout(bootstrapFocus, 500);
        return r;
      };
    }
  }
  function boot() {
    css();
    patchSelect();
    watchPlatform();
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('mouseover', onPointer, true);
    if (isTv()) bootstrapFocus();
    setTimeout(function () { if (isTv() && !focusEl) bootstrapFocus(); }, 2500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
