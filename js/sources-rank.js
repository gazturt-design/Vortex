/** Classement lecteurs orienté qualité — 2026-12-21
 * Priorité donnée aux sources qui sortent plus souvent du 1080p
 * et une meilleure disponibilité VO + sous-titres sur séries US.
 */
(function () {
  // Ordre optimisé qualité (plus haut = tenté en premier)
  // Base empirique 2026 : vidsrc.cc / smashy / vidplus / multiembed
  // ont tendance à proposer plus d'options 1080p que les mirrors basiques.
  const QUALITY_ORDER = [
    "vidsrc_cc",
    "smashystream",
    "vidplus",
    "multiembed",
    "vidsrc_to",
    "vidsrc_me",
    "vidlink",
    "2embed",
    "autoembed",
    "embedsu",
    "vidsrc_pm",
    "vidsrc_net",
    "nontongo",
    "vidjoy",
    "primewire",
    "moviesapi",
    "superembed",
    "vidsrc_rip",
    "vidsrc_nl",
    "hexawatch"
  ];

  // Sources considérées fiables (santé)
  const RELIABLE = [
    "vidsrc_cc", "vidsrc_to", "vidsrc_me", "smashystream", "vidplus",
    "multiembed", "vidlink", "2embed", "autoembed", "embedsu"
  ];

  // Préférence utilisateur : "quality" | "speed" | "auto"
  let prefer = "quality";
  try {
    const saved = localStorage.getItem("vx_prefer_quality");
    if (saved === "speed" || saved === "quality" || saved === "auto") prefer = saved;
  } catch (e) {}

  function applyOrder() {
    const order = QUALITY_ORDER.slice();
    window.SOURCE_ORDER = order;
    window.RELIABLE_SOURCES = RELIABLE.slice();
    window.VORTEX_SOURCES = order.slice();

    // Sync legacy arrays if they exist
    try {
      if (typeof SOURCE_ORDER !== "undefined" && Array.isArray(SOURCE_ORDER)) {
        SOURCE_ORDER.length = 0;
        SOURCE_ORDER.push.apply(SOURCE_ORDER, order);
      }
      if (typeof RELIABLE_SOURCES !== "undefined" && Array.isArray(RELIABLE_SOURCES)) {
        RELIABLE_SOURCES.length = 0;
        RELIABLE_SOURCES.push.apply(RELIABLE_SOURCES, RELIABLE);
      }
    } catch (e) {}
  }

  applyOrder();

  // API publique
  window.vortexPreferQuality = function (mode) {
    if (mode === "quality" || mode === "speed" || mode === "auto") {
      prefer = mode;
      try { localStorage.setItem("vx_prefer_quality", mode); } catch (e) {}
    }
    // En mode speed on inverse légèrement (sources plus légères en premier)
    if (prefer === "speed") {
      const light = ["vidsrc_to", "vidsrc_me", "2embed", "autoembed", "vidlink", "embedsu"];
      const rest = QUALITY_ORDER.filter((s) => light.indexOf(s) === -1);
      window.SOURCE_ORDER = light.concat(rest);
      window.VORTEX_SOURCES = window.SOURCE_ORDER.slice();
    } else {
      applyOrder();
    }
    // Recharger le player si ouvert
    if (window.currentPlayer && typeof window.loadCurrentSource === "function") {
      window.loadCurrentSource();
    }
    return prefer;
  };

  window.vortexGetPrefer = function () { return prefer; };

  // Applique la préf au boot
  if (prefer === "speed") window.vortexPreferQuality("speed");
})();
