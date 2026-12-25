/** Guard common console errors and missing DOM */
(function () {
  // Suppress noisy but non-fatal errors from embeds and third-party
  var origError = console.error;
  console.error = function () {
    var msg = [].slice.call(arguments).join(" ");
    if (/failed to load|net::ERR|CORS|mixed content|vidsrc|peachify|vidrift|tmdb/i.test(msg)) return;
    return origError.apply(console, arguments);
  };

  // Safe getElementById wrapper for scripts that assume elements exist
  var origGet = document.getElementById.bind(document);
  document.getElementById = function (id) {
    try { return origGet(id); } catch (e) { return null; }
  };

  // Prevent uncaught errors from breaking the page
  window.addEventListener("error", function (e) {
    if (e && e.message && /getElementById|null|undefined|play|openDetails/.test(e.message)) {
      e.preventDefault();
      return true;
    }
  }, true);

  // Ensure critical elements exist before heavy scripts
  function ensure() {
    if (!document.getElementById("nfRows")) {
      var app = document.getElementById("nfApp") || document.body;
      var d = document.createElement("div");
      d.id = "nfRows";
      d.className = "nf-rows";
      app.appendChild(d);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensure);
  else ensure();
})();