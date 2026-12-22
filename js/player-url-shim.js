/** Shim: getPlayerUrl(source, id|object, type, season, ep) */
(function () {
  function wrap() {
    if (typeof window.getPlayerUrl !== "function" || window.getPlayerUrl.__shim) return true;
    var orig = window.getPlayerUrl;
    window.getPlayerUrl = function (source, id, type, season, ep) {
      if (id && typeof id === "object") {
        var o = id;
        id = o.id;
        type = o.type || type || "movie";
        season = o.season != null ? o.season : season;
        ep = o.episode != null ? o.episode : o.ep != null ? o.ep : ep;
      }
      return orig.call(this, source, id, type, season, ep);
    };
    window.getPlayerUrl.__shim = true;
    return true;
  }
  var n = 0;
  function tryWrap() {
    if (wrap()) return;
    if (n++ < 40) setTimeout(tryWrap, 200);
  }
  tryWrap();
})();
