/**
 * Vortex Player backend — resolves sources for a TMDB title.
 * GET /api/player?id=1396&type=tv&s=1&e=1&title=Breaking%20Bad
 */
const SOURCES = [
  { id: "vidsrc_to", label: "Vortex A", rank: 1 },
  { id: "vidsrc_me", label: "Vortex B", rank: 2 },
  { id: "vidsrc_cc", label: "Vortex C", rank: 3 },
  { id: "vidsrc_net", label: "Vortex D", rank: 4 },
  { id: "vidsrc_pm", label: "Vortex E", rank: 5 },
  { id: "embedsu", label: "Vortex F", rank: 6 },
  { id: "2embed", label: "Vortex G", rank: 7 },
  { id: "vidlink", label: "Vortex H", rank: 8 },
  { id: "autoembed", label: "Vortex I", rank: 9 },
  { id: "multiembed", label: "Vortex J", rank: 10 },
  { id: "vidplus", label: "Vortex K", rank: 11 },
  { id: "smashystream", label: "Vortex L", rank: 12 },
  { id: "moviesapi", label: "Vortex M", rank: 13 },
  { id: "nontongo", label: "Vortex N", rank: 14 },
  { id: "vidjoy", label: "Vortex O", rank: 15 },
  { id: "primewire", label: "Vortex P", rank: 16 },
  { id: "superembed", label: "Vortex Q", rank: 17 },
];

function buildRaw(source, id, type, season, ep) {
  id = String(id);
  season = season || 1;
  ep = ep || 1;
  const map = {
    vidsrc_to: {
      movie: `https://vidsrc.to/embed/movie/${id}`,
      tv: `https://vidsrc.to/embed/tv/${id}/${season}/${ep}`,
    },
    vidsrc_me: {
      movie: `https://vidsrc.me/embed/movie?tmdb=${id}`,
      tv: `https://vidsrc.me/embed/tv?tmdb=${id}&season=${season}&episode=${ep}`,
    },
    vidsrc_cc: {
      movie: `https://vidsrc.cc/v2/embed/movie/${id}`,
      tv: `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${ep}`,
    },
    vidsrc_net: {
      movie: `https://vidsrc.net/embed/movie/${id}`,
      tv: `https://vidsrc.net/embed/tv/${id}/${season}/${ep}`,
    },
    vidsrc_pm: {
      movie: `https://vidsrc.pm/embed/movie/${id}`,
      tv: `https://vidsrc.pm/embed/tv/${id}/${season}/${ep}`,
    },
    embedsu: {
      movie: `https://embed.su/embed/movie/${id}`,
      tv: `https://embed.su/embed/tv/${id}/${season}/${ep}`,
    },
    "2embed": {
      movie: `https://www.2embed.cc/embed/${id}`,
      tv: `https://www.2embed.cc/embedtv/${id}?s=${season}&e=${ep}`,
    },
    vidlink: {
      movie: `https://vidlink.pro/movie/${id}`,
      tv: `https://vidlink.pro/tv/${id}/${season}/${ep}`,
    },
    autoembed: {
      movie: `https://player.autoembed.cc/embed/movie/${id}`,
      tv: `https://player.autoembed.cc/embed/tv/${id}/${season}/${ep}`,
    },
    multiembed: {
      movie: `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1`,
      tv: `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1&s=${season}&e=${ep}`,
    },
    vidplus: {
      movie: `https://player.vidplus.to/embed/movie/${id}`,
      tv: `https://player.vidplus.to/embed/tv/${id}/${season}/${ep}`,
    },
    smashystream: {
      movie: `https://player.smashy.stream/movie/${id}`,
      tv: `https://player.smashy.stream/tv/${id}?s=${season}&e=${ep}`,
    },
    moviesapi: {
      movie: `https://moviesapi.club/movie/${id}`,
      tv: `https://moviesapi.club/tv/${id}-${season}-${ep}`,
    },
    nontongo: {
      movie: `https://www.nontongo.win/embed/movie/${id}`,
      tv: `https://www.nontongo.win/embed/tv/${id}/${season}/${ep}`,
    },
    vidjoy: {
      movie: `https://vidjoy.pro/embed/movie/${id}`,
      tv: `https://vidjoy.pro/embed/tv/${id}/${season}/${ep}`,
    },
    primewire: {
      movie: `https://www.primewire.tf/embed/movie?tmdb=${id}`,
      tv: `https://www.primewire.tf/embed/tv?tmdb=${id}&season=${season}&episode=${ep}`,
    },
    superembed: {
      movie: `https://multiembed.mov/?video_id=${id}&tmdb=1`,
      tv: `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${season}&e=${ep}`,
    },
  };
  const entry = map[source] || map.vidsrc_to;
  return type === "tv" ? entry.tv : entry.movie;
}

function proxyUrl(raw) {
  const enc = "b64." + Buffer.from(raw, "utf8").toString("base64");
  return "/api/watch?mode=fetch&u=" + encodeURIComponent(enc);
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Cache-Control", "public, max-age=120");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const id = String(req.query.id || "").trim();
    const type = String(req.query.type || "movie").toLowerCase() === "tv" ? "tv" : "movie";
    const season = Math.max(1, parseInt(req.query.s || req.query.season || "1", 10) || 1);
    const ep = Math.max(1, parseInt(req.query.e || req.query.episode || "1", 10) || 1);
    const title = String(req.query.title || "");

    if (!id) return res.status(400).json({ ok: false, error: "missing id" });

    const sources = SOURCES.map((s) => {
      const raw = buildRaw(s.id, id, type, season, ep);
      return {
        id: s.id,
        label: s.label,
        rank: s.rank,
        raw,
        embed: proxyUrl(raw),
        direct: raw,
      };
    });

    return res.status(200).json({
      ok: true,
      player: "Vortex Player",
      version: 1,
      meta: { id, type, season, episode: ep, title },
      defaultSource: sources[0].id,
      sources,
      tips: {
        audio: "Utilise le menu du flux (⚙) pour VO / sous-titres FR quand dispo",
        quality: "La résolution dépend de la source active",
      },
    });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e.message || e) });
  }
}
