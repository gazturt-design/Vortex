/**
 * Bloqueur de pubs parent-frame — ne touche pas aux clics du player.
 * Bloque popups, redirections, iframes pub hors lecteur, et force le proxy CDI.
 */
(function () {
  var AD_RE = /googlesyndication|doubleclick|googletag|googleadservices|adservice|propeller|popads|popcash|adsterra|exoclick|adnxs|amazon-adsystem|taboola|outbrain|mgid|pagead2|adsystem|adn\.|advert|bannerads|trafficjunky|juicyads|clickadu|hilltopads|adcash|openx|pubmatic|rubiconproject|moatads|scorecardresearch|quantserve|adsrvr|bidswitch|casalemedia|creativecdn|serving-sys|adform|smartadserver|criteo|ads-twitter|facebook\.com\/tr|hotjar|fullstory/i;

  function isPlayerFrame(el) {
    if (!el) return false;
    if (el.id === 'playerFrame') return true;
    return !!(el.closest && el.closest('#playerOverlay, .player-overlay'));
  }

  // Block window.open popups (ads love this)
  try {
    window.open = function () { return null; };
  } catch (e) {}

  // Block target=_blank from parent only
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[target="_blank"]');
    if (!a) return;
    if (isPlayerFrame(a)) return;
    var href = a.getAttribute('href') || '';
    if (AD_RE.test(href) || href.indexOf('http') === 0) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // Remove known ad iframes outside the player
  function scrubIframes() {
    document.querySelectorAll('iframe').forEach(function (f) {
      if (isPlayerFrame(f)) return;
      var src = f.getAttribute('src') || '';
      if (AD_RE.test(src)) {
        f.removeAttribute('src');
        f.src = 'about:blank';
        f.style.display = 'none';
      }
    });
  }

  // MutationObserver: block new ad iframes/scripts outside player
  try {
    var mo = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        m.addedNodes && m.addedNodes.forEach(function (n) {
          if (!n || n.nodeType !== 1) return;
          if (isPlayerFrame(n)) return;
          if (n.tagName === 'IFRAME') {
            var src = n.getAttribute('src') || '';
            if (AD_RE.test(src)) {
              n.src = 'about:blank';
              n.style.display = 'none';
            }
          }
          if (n.tagName === 'SCRIPT') {
            var s = n.getAttribute('src') || '';
            if (AD_RE.test(s)) n.remove();
          }
          if (n.querySelectorAll) {
            n.querySelectorAll('iframe').forEach(function (f) {
              if (isPlayerFrame(f)) return;
              var src2 = f.getAttribute('src') || '';
              if (AD_RE.test(src2)) {
                f.src = 'about:blank';
                f.style.display = 'none';
              }
            });
          }
        });
      });
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  // Prefer CDI/proxy path so server-side rewrite strips ads inside embeds
  function preferProxy() {
    try {
      if (typeof window.vortexNet === 'function') window.vortexNet('cdi');
      else {
        localStorage.setItem('vx_net', 'cdi');
        sessionStorage.setItem('vx_blocked', '1');
      }
    } catch (e) {}
  }

  function boot() {
    preferProxy();
    scrubIframes();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else boot();
  setInterval(scrubIframes, 4000);

  window.vortexAdblock = {
    scrub: scrubIframes,
    preferProxy: preferProxy,
  };
})();
