/** TV Navigation - focus spatial + aura blanche + telecommande */
(function () {
  var FOCUSABLE = '.nf-card, .nf-card-wide, .nf-card-top, .nf-btn, .nf-icon-btn, .nf-avatar, .vx-genre-chip, .vx-mood-chip, .vx-dur-chip, .platform-card, .dm-btn-play, .dm-btn-fav, .dm-season-btn, .dm-episode, .player-btn, .vx-skip-btn, .vx-next-ep, .vx-broken-btn, .vx-queue-btn, .vx-resume-fab, .player-source-select';
  var enabled = false;
  var focusEl = null;

  function css() {
    if (document.getElementById('tvNavCss')) return;
    var s = document.createElement('style');
    s.id = 'tvNavCss';
    s.textContent = 'body.tv-mode{cursor:none}body.tv-mode *:focus{outline:none}body.tv-mode .tv-focus{outline:none!important;position:relative;z-index:20!important;transform:scale(1.08)!important;transition:transform .22s cubic-bezier(.16,1,.3,1), box-shadow .22s, filter .22s!important;box-shadow:0 0 0 3px rgba(255,255,255,.95),0 0 0 6px rgba(255,255,255,.25),0 0 28px 6px rgba(255,255,255,.45),0 16px 40px rgba(0,0,0,.55)!important;filter:brightness(1.08) saturate(1.05);border-radius:12px}body.tv-mode .nf-card.tv-focus,body.tv-mode .nf-card-wide.tv-focus,body.tv-mode .nf-card-top.tv-focus{transform:scale(1.12)!important;box-shadow:0 0 0 3px #fff,0 0 0 8px rgba(255,255,255,.22),0 0 36px 8px rgba(255,255,255,.4),0 20px 50px rgba(0,0,0,.6)!important}body.tv-mode .nf-btn.tv-focus,body.tv-mode .dm-btn-play.tv-focus,body.tv-mode .dm-btn-fav.tv-focus{transform:scale(1.06)!important;box-shadow:0 0 0 3px #fff,0 0 24px rgba(255,255,255,.5)!important}body.tv-mode .vx-genre-chip.tv-focus,body.tv-mode .vx-mood-chip.tv-focus,body.tv-mode .vx-dur-chip.tv-focus,body.tv-mode .platform-card.tv-focus{box-shadow:0 0 0 3px #fff,0 0 20px rgba(255,255,255,.4)!important;transform:scale(1.08)!important}body.tv-mode .nf-cards{scroll-behavior:smooth}body.tv-mode .nf-row{scroll-margin:120px}body.tv-mode .tv-hint{position:fixed;right:18px;bottom:18px;z-index:8500;background:rgba(20,20,28,.55);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(16px);color:#ddd;font-size:.72rem;padding:10px 12px;border-radius:12px;line-height:1.45;pointer-events:none;opacity:.85}body.tv-mode .tv-hint b{color:#fff}body.tv-mode .nf-icon-btn,body.tv-mode .player-btn{min-width:48px;min-height:48px}body.tv-mode .nf-card{width:200px}body.tv-mode .nf-header{height:72px}body.tv-mode .nf-card.tv-focus .nf-card-overlay{opacity:1!important}';
    document.head.appendChild(s);
  }

  function isTv() {
    return document.body.classList.contains('tv-mode') || localStorage.getItem('vortex_platform') === 'tv';
  }

  function visible(el) {
    if (!el || el.disabled) return false;
    var st = getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false;
    var r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight + 200;
  }

  function candidates(scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(FOCUSABLE)).filter(visible);
  }

  function setFocus(el, scroll) {
    if (!el) return;
    if (focusEl) focusEl.classList.remove('tv-focus');
    focusEl = el;
    el.classList.add('tv-focus');
    try { el.setAttribute('tabindex', '0'); el.focus({ preventScroll: true }); } catch (e) {}
    if (scroll !== false) el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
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
      var el = list[i];
      if (el === focusEl) continue;
      var c = centerOf(el);
      var dx = c.x - cur.x, dy = c.y - cur.y, ok = false;
      if (dir === 'left') ok = dx < -20 && Math.abs(dy) < Math.max(80, Math.abs(dx) * 1.2);
      if (dir === 'right') ok = dx > 20 && Math.abs(dy) < Math.max(80, Math.abs(dx) * 1.2);
      if (dir === 'up') ok = dy < -20 && Math.abs(dx) < Math.max(120, Math.abs(dy) * 1.4);
      if (dir === 'down') ok = dy > 20 && Math.abs(dx) < Math.max(120, Math.abs(dy) * 1.4);
      if (!ok) continue;
      var dist = (dir === 'left' || dir === 'right') ? Math.abs(dx) + Math.abs(dy) * 2.2 : Math.abs(dy) + Math.abs(dx) * 1.6;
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
      var el = list[i];
      if (el === focusEl) continue;
      var c = centerOf(el);
      var dx = c.x - cur.x, dy = c.y - cur.y, ok = false;
      if (dir === 'left') ok = dx < -8;
      if (dir === 'right') ok = dx > 8;
      if (dir === 'up') ok = dy < -8;
      if (dir === 'down') ok = dy > 8;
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

  function ensureHint() {
    if (!isTv() || document.getElementById('tvHint')) return;
    var h = document.createElement('div');
    h.id = 'tvHint'; h.className = 'tv-hint';
    h.innerHTML = '<b>\u2191\u2193\u2190\u2192</b> naviguer \u00b7 <b>OK</b> ouvrir \u00b7 <b>Retour</b> fermer';
    document.body.appendChild(h);
    setTimeout(function () { h.style.opacity = '0'; setTimeout(function () { h.remove(); }, 600); }, 5000);
  }

  function bootstrapFocus() {
    if (!isTv()) return;
    enabled = true;
    document.body.classList.add('tv-mode');
    css(); ensureHint();
    setTimeout(function () {
      var first = candidates()[0] || document.querySelector('.nf-btn-play, .platform-card, .nf-card');
      if (first) setFocus(first);
    }, 400);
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

    if (isUp || isDown || isLeft || isRight || isEnter || isBack) { e.preventDefault(); e.stopPropagation(); }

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
      }, 250);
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
      var ph = document.querySelector('.player-header');
      next = findBestInList(candidates(ph), dir);
    } else {
      next = findInDirection(dir);
    }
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
      if (!isTv() && enabled) { enabled = false; if (focusEl) focusEl.classList.remove('tv-focus'); focusEl = null; }
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  function patchSelect() {
    if (window.__tvNavPatched) return; window.__tvNavPatched = true;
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
    css(); patchSelect(); watchPlatform();
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('mouseover', onPointer, true);
    if (isTv()) bootstrapFocus();
    setTimeout(function () { if (isTv() && !focusEl) bootstrapFocus(); }, 2500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
