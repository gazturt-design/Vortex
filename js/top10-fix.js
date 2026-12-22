/** Top 10 — number LEFT of poster (flex, not stacked) */
(function () {
  function fixDom() {
    var row = document.getElementById('row-top');
    if (row) {
      row.style.display = 'flex';
      row.style.flexDirection = 'row';
      row.style.flexWrap = 'nowrap';
      row.style.alignItems = 'flex-end';
    }
    document.querySelectorAll('.nf-card-top').forEach(function (el) {
      var num = el.querySelector('.nf-top-num');
      var img = el.querySelector('.nf-top-img') || el.querySelector('img');
      if (!num || !img) return;
      if (el.firstElementChild !== num) el.insertBefore(num, el.firstChild);
      if (num.nextElementSibling !== img) el.appendChild(img);
      ['position','left','right','top','bottom','transform','fontSize'].forEach(function (p) {
        try { num.style.removeProperty(p); } catch (e) {}
      });
      ['position','left','right','top','bottom','width','height'].forEach(function (p) {
        try { img.style.removeProperty(p); } catch (e) {}
      });
      img.classList.add('nf-top-img');
    });
  }

  function boot() { fixDom(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 100); });
  else setTimeout(boot, 100);
  setTimeout(boot, 800);
  setTimeout(boot, 2000);
  setTimeout(boot, 5000);

  function watch() {
    var rows = document.getElementById('nfRows');
    if (!rows) return setTimeout(watch, 400);
    new MutationObserver(function () { fixDom(); }).observe(rows, { childList: true, subtree: true });
  }
  watch();
})();
