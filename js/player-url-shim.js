/** Hard shim: always resolve getPlayerUrl(source, id|object, ...) */
(function () {
  function makeShim(orig) {
    function shim(source, id, type, season, ep) {
      if (id && typeof id === "object") {
        var o = id;
        id = o.id;
        type = o.type || type || "movie";
        season = o.season != null ? o.season : season;
        ep = o.episode != null ? o.episode : o.ep != null ? o.ep : ep;
      }
      // also accept (source, currentPlayer) only
      if (typeof source === "object" && source && source.id) {
        var p = source;
        source = id || "peachify";
        id = p.id;
        type = p.type || type;
        season = p.season;
        ep = p.episode != null ? p.episode : p.ep;
      }
      return orig.call(this, source, id, type, season, ep);
    }
    shim.__shim = true;
    shim.__orig = orig;
    return shim;
  }

  function apply() {
    if (typeof window.getPlayerUrl !== "function") return false;
    var cur = window.getPlayerUrl;
    if (cur.__shim && cur.__orig) {
      // re-wrap if underlying was replaced
      var base = cur.__orig;
      if (window.getPlayerUrl !== cur) {
        /* replaced entirely */
      }
    }
    // Always rebind to latest non-shim or keep chain
    var target = cur.__shim ? cur.__orig : cur;
    // If something replaced getPlayerUrl with non-shim, use that
    if (!cur.__shim) target = cur;
    else if (typeof target !== "function") target = cur;
    // Detect replacement: function without __shim that's different
    if (!window.getPlayerUrl.__shim) {
      window.getPlayerUrl = makeShim(window.getPlayerUrl);
      return true;
    }
    return true;
  }

  function force() {
    if (typeof window.getPlayerUrl !== "function") return;
    if (!window.getPlayerUrl.__shim) {
      window.getPlayerUrl = makeShim(window.getPlayerUrl);
    }
  }

  force();
  var n = 0;
  var iv = setInterval(function () {
    force();
    if (++n > 50) clearInterval(iv);
  }, 150);

  // Patch play/changeSource if present
  function patchPlay() {
    if (typeof window.play !== "function" || window.play.__patched) return;
    var op = window.play;
    window.play = function (id, title, type, season, episode, poster) {
      var r = op.apply(this, arguments);
      try {
        var sel = document.getElementById("playerSource");
        var key = sel ? sel.value : "peachify";
        var frame = document.getElementById("playerFrame");
        if (frame && typeof window.getPlayerUrl === "function") {
          frame.src = window.getPlayerUrl(key, id, type, season, episode) || "";
        }
      } catch (e) {}
      return r;
    };
    window.play.__patched = true;
  }
  function patchChange() {
    if (typeof window.changeSource !== "function" || window.changeSource.__patched) return;
    var oc = window.changeSource;
    window.changeSource = function () {
      try {
        var cp = window.currentPlayer;
        if (!cp) return oc.apply(this, arguments);
        var sel = document.getElementById("playerSource");
        var key = sel ? sel.value : "peachify";
        var frame = document.getElementById("playerFrame");
        if (frame && typeof window.getPlayerUrl === "function") {
          frame.src = window.getPlayerUrl(key, cp.id, cp.type, cp.season, cp.episode) || "";
          return;
        }
      } catch (e) {}
      return oc.apply(this, arguments);
    };
    window.changeSource.__patched = true;
  }
  var m = 0;
  var iv2 = setInterval(function () {
    patchPlay();
    patchChange();
    if (++m > 40) clearInterval(iv2);
  }, 200);
})();
