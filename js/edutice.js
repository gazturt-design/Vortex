/** Mode CDI / Edutice — proxy shell seulement (pas de fetch rewrite) */
(function () {
  function isSchoolNet() {
    try {
      const h = location.hostname || "";
      if (/edutice|education|\.ac-|coll\u00e8ge|college/i.test(h)) return true;
      if (localStorage.getItem("vx_proxy") === "1") return true;
    } catch (e) {}
    return false;
  }
  if (isSchoolNet()) {
    try {
      localStorage.setItem("vx_proxy", "1");
    } catch (e) {}
    window.USE_PROXY = true;
  }
  window.getProxyMode = function () {
    return "shell";
  };
})();
