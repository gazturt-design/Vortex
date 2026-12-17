/** Couche anti-filtrage CDI/Edutice */
(function () {
  const MODES = ["fetch", "shell", "soft"];
  let modeIdx = 0;

  function b64url(str) {
    try {
      return "b64." + btoa(unescape(encodeURIComponent(str)));
    } catch {
      return str;
    }
  }

  function proxied(upstreamUrl, mode) {
    mode = mode || MODES[modeIdx] || "fetch";
    const enc = b64url(upstreamUrl);
    return "/api/watch?mode=" + encodeURIComponent(mode) + "&u=" + encodeURIComponent(enc);
  }

  window.cycleProxyMode = function () {
    modeIdx = (modeIdx + 1) % MODES.length;
    return MODES[modeIdx];
  };

  window.getProxyMode = function () {
    return MODES[modeIdx];
  };

  window.proxyEmbedUrl = function (upstreamUrl) {
    return proxied(upstreamUrl, MODES[modeIdx]);
  };

  const wrap = () => {
    try {
      window.USE_PROXY = true;
    } catch (e) {}
    return true;
  };

  window.setPlayerFrame = function (url) {
    const frame = document.getElementById("playerFrame");
    if (!frame) return;
    const finalUrl = window.USE_PROXY === false ? url : proxied(url);
    frame.removeAttribute("src");
    frame.src = finalUrl;
  };

  document.addEventListener("DOMContentLoaded", wrap);
  wrap();
  setTimeout(wrap, 800);
})();
