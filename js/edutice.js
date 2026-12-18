/** CDI / Edutice */
(function () {
  try {
    if (localStorage.getItem("vx_net") === "cdi") {
      window.USE_PROXY = true;
    }
  } catch (e) {}
  window.getProxyMode = function () {
    return "fetch";
  };
})();
