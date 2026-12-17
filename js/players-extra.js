/** Nouveaux lecteurs — étend getPlayerUrl si présent */
(function () {
  const EXTRA = {
    vidsrc_pm: {
      movie: (id) => `https://vidsrc.pm/embed/movie/${id}`,
      tv: (id, s, e) => `https://vidsrc.pm/embed/tv/${id}/${s}/${e}`,
    },
    vidsrc_rip: {
      movie: (id) => `https://vidsrc.rip/embed/movie/${id}`,
      tv: (id, s, e) => `https://vidsrc.rip/embed/tv/${id}/${s}/${e}`,
    },
    vidsrc_nl: {
      movie: (id) => `https://vidsrc.nl/embed/movie/${id}`,
      tv: (id, s, e) => `https://vidsrc.nl/embed/tv/${id}/${s}/${e}`,
    },
    vidsrc_net: {
      movie: (id) => `https://vidsrc.net/embed/movie/${id}`,
      tv: (id, s, e) => `https://vidsrc.net/embed/tv/${id}/${s}/${e}`,
    },
    embedsu: {
      movie: (id) => `https://embed.su/embed/movie/${id}`,
      tv: (id, s, e) => `https://embed.su/embed/tv/${id}/${s}/${e}`,
    },
    hexawatch: {
      movie: (id) => `https://hexawatch.cc/embed/movie/${id}`,
      tv: (id, s, e) => `https://hexawatch.cc/embed/tv/${id}/${s}/${e}`,
    },
    primewire: {
      movie: (id) => `https://www.primewire.tf/embed/movie?tmdb=${id}`,
      tv: (id, s, e) => `https://www.primewire.tf/embed/tv?tmdb=${id}&season=${s}&episode=${e}`,
    },
    vidjoy: {
      movie: (id) => `https://vidjoy.pro/embed/movie/${id}`,
      tv: (id, s, e) => `https://vidjoy.pro/embed/tv/${id}/${s}/${e}`,
    },
  };

  const _orig = window.getPlayerUrl;
  window.getPlayerUrl = function (source, id, type, season, ep) {
    season = season || 1;
    ep = ep || 1;
    if (EXTRA[source]) {
      return type === "tv"
        ? EXTRA[source].tv(id, season, ep)
        : EXTRA[source].movie(id);
    }
    if (typeof _orig === "function") return _orig(source, id, type, season, ep);
    return null;
  };
})();
