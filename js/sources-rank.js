/** Classement lecteurs — 2026-12-17 */
window.SOURCE_ORDER = [
  "vidsrc_to","vidsrc_me","2embed","vidlink","nontongo","autoembed",
  "vidsrc_pm","vidsrc_rip","embedsu","vidsrc_nl",
  "hexawatch","primewire","vidjoy","filemoon","vidsrc_net",
  "vidsrc_cc","multiembed","peachify"
];
window.RELIABLE_SOURCES = [
  "vidsrc_to","vidsrc_me","2embed","vidlink","nontongo","autoembed",
  "vidsrc_pm","vidsrc_rip","embedsu","vidsrc_nl"
];
try {
  if (typeof SOURCE_ORDER !== "undefined") {
    SOURCE_ORDER.length = 0;
    SOURCE_ORDER.push.apply(SOURCE_ORDER, window.SOURCE_ORDER);
  }
  if (typeof RELIABLE_SOURCES !== "undefined") {
    RELIABLE_SOURCES.length = 0;
    RELIABLE_SOURCES.push.apply(RELIABLE_SOURCES, window.RELIABLE_SOURCES);
  }
} catch (e) {}
