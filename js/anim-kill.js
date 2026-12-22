/** Hard animation kill — removes is-out, forces visible cards forever */
(function () {
  function kill() {
    // remove classes that blank content
    document.querySelectorAll('.is-out, .nf-fade-text').forEach(function (el) {
      el.classList.remove('is-out');
      el.classList.remove('nf-fade-text');
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.filter = 'none';
    });

    // force catalog visible
    document.querySelectorAll('.nf-row, .nf-card, .nf-card-wide, .nf-card-top, .nf-card img, .nf-top-img, .nf-cards').forEach(function (el) {
      el.style.opacity = '1';
      el.style.visibility = 'visible';
      el.style.animation = 'none';
      if (el.tagName === 'IMG') {
        el.style.transform = 'none';
      }
    });

    // hero content always readable
    var hc = document.querySelector('.nf-hero-content');
    if (hc) {
      hc.style.opacity = '1';
      hc.style.transform = 'none';
      hc.style.filter = 'none';
      hc.classList.remove('is-out', 'nf-fade-text');
    }

    // keep at least one hero layer active visible
    var active = document.querySelector('.nf-hero-layer.active');
    if (active) {
      active.style.opacity = '1';
      active.style.transform = 'none';
      active.style.animation = 'none';
    } else {
      var any = document.querySelector('.nf-hero-layer');
      if (any) {
        any.classList.add('active');
        any.style.opacity = '1';
      }
    }

    // kill ::before ken burns if somehow present
    document.querySelectorAll('.nf-hero').forEach(function (h) {
      h.style.setProperty('--kill', '1');
    });
  }

  function boot() {
    kill();
    // strip any style tags that re-enable row entrance anims
    document.querySelectorAll('style').forEach(function (st) {
      if (!st.textContent) return;
      if (/vxRowIn|vxFadeIn|heroKen|kenBurns|posterIn/.test(st.textContent) && st.id !== 'animKillInline') {
        // neutralize by appending kill rules to the same tag
        if (!st.dataset.animKilled) {
          st.dataset.animKilled = '1';
          st.textContent +=
            '\n.nf-row,.nf-card,.nf-card img{animation:none!important;opacity:1!important;}' +
            '\n.nf-hero-content.is-out,.nf-fade-text.is-out{opacity:1!important;transform:none!important;filter:none!important;}';
        }
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 300);
  setTimeout(boot, 1000);
  setTimeout(boot, 2500);
  setTimeout(boot, 5000);

  // continuous guard 8s after load
  var n = 0;
  var iv = setInterval(function () {
    kill();
    n++;
    if (n > 40) clearInterval(iv);
  }, 200);

  var rows = document.getElementById('nfRows');
  function watch(el) {
    if (!el) return;
    new MutationObserver(function () {
      kill();
    }).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
  }
  watch(rows);
  watch(document.querySelector('.nf-hero'));
  if (!rows) setTimeout(function () { watch(document.getElementById('nfRows')); }, 1000);
})();
