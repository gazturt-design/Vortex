/** Classement issu du test live 2026-12-17 — films, séries, anime */
window.SOURCE_ORDER = [
  "vidsrc_to",
  "vidsrc_me",
  "2embed",
  "vidlink",
  "nontongo",
  "autoembed",
  "filemoon",
  "vidsrc_cc",
  "multiembed",
  "peachify",
  "embedwish",
];
window.RELIABLE_SOURCES = [
  "vidsrc_to",
  "vidsrc_me",
  "2embed",
  "vidlink",
  "nontongo",
  "autoembed",
];
// Override si nf-app a déjà déclaré
if (typeof SOURCE_ORDER !== "undefined") {
  try {
    SOURCE_ORDER.length = 0;
    SOURCE_ORDER.push.apply(SOURCE_ORDER, window.SOURCE_ORDER);
  } catch (e) {}
}
if (typeof RELIABLE_SOURCES !== "undefined") {
  try {
    RELIABLE_SOURCES.length = 0;
    RELIABLE_SOURCES.push.apply(RELIABLE_SOURCES, window.RELIABLE_SOURCES);
  } catch (e) {}
}
