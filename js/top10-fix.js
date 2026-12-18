/** Force Top 10: rank LEFT + IN FRONT of poster */
(function () {
  const CSS = `#row-top.nf-cards,#row-top{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:flex-end!important;gap:20px!important;padding-left:48px!important;padding-bottom:12px!important}.nf-card-top{position:relative!important;display:block!important;flex:0 0 auto!important;width:140px!important;height:200px!important;margin-left:32px!important;margin-right:4px!important;background:transparent!important;overflow:visible!important}.nf-card-top .nf-top-num,span.nf-top-num{position:absolute!important;left:-40px!important;bottom:-2px!important;top:auto!important;right:auto!important;z-index:6!important;font-size:7rem!important;font-weight:900!important;line-height:.78!important;color:#000!important;-webkit-text-stroke:3px #fff!important;paint-order:stroke fill!important;letter-spacing:-.06em!important;margin:0!important;padding:0!important;display:block!important;pointer-events:none!important;transform:none!important}.nf-card-top .nf-top-img,img.nf-top-img{position:absolute!important;right:0!important;bottom:0!important;left:auto!important;top:auto!important;z-index:2!important;width:112px!important;height:168px!important;border-radius:4px!important;object-fit:cover!important;display:block!important;margin:0!important}`;
  function inject() {
    if (document.getElementById("top10FixCss")) return;
    const s = document.createElement("style");
    s.id = "top10FixCss";
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function fixDom() {
    document.querySelectorAll(".nf-card-top").forEach((el) => {
      const num = el.querySelector(".nf-top-num");
      const img = el.querySelector(".nf-top-img, img");
      if (num && img && num !== el.firstElementChild) el.insertBefore(num, el.firstChild);
    });
  }
  inject();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { inject(); setTimeout(fixDom, 50); });
  else setTimeout(fixDom, 50);
  const start = () => {
    const rows = document.getElementById("nfRows");
    if (rows) new MutationObserver(() => { inject(); fixDom(); }).observe(rows, { childList: true, subtree: true });
    else setTimeout(start, 400);
  };
  start();
  setTimeout(fixDom, 1500);
  setTimeout(fixDom, 4000);
})();
