/**
 * Vortex Player API — vidsrc-style source list for embeds
 * GET /api/player?id=TMDB&type=movie|tv&s=1&e=1
 */
function sourcesFor(id, type, season, ep) {
  id = String(id);
  season = season || 1;
  ep = ep || 1;
  const isTv = type === "tv";
  const list = [
    {
      id: "s1",
      label: "Server 1",
      raw: isTv
        ? `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${ep}`
        : `https://vidsrc.cc/v2/embed/movie/${id}`,
    },
    {
      id: "s2",
      label: "Server 2",
      raw: isTv
        ? `https://vidsrc.me/embed/tv?tmdb=${id}&season=${season}&episode=${ep}`
        : `https://vidsrc.me/embed/movie?tmdb=${id}`,
    },
    {
      id: "s3",
      label: "Server 3",
      raw: isTv
        ? `https://vidsrc.to/embed/tv/${id}/${season}/${ep}`
        : `https://vidsrc.to/embed/movie/${id}`,
    },
    {
      id: "s4",
      label: "Server 4",
      raw: isTv
        ? `https://vidsrc.pm/embed/tv/${id}/${season}/${ep}`
        : `https://vidsrc.pm/embed/movie/${id}`,
    },
    {
      id: "s5",
      label: "Server 5",
      raw: isTv
        ? `https://www.2embed.cc/embedtv/${id}?s=${season}&e=${ep}`
        : `https://www.2embed.cc/embed/${id}`,
    },
    {
      id: "s6",
      label: "Server 6",
      raw: isTv
        ? `https://vidlink.pro/tv/${id}/${season}/${ep}`
        : `https://vidlink.pro/movie/${id}`,
    },
    {
      id: "s7",
      label: "Server 7",
      raw: isTv
        ? `https://player.autoembed.cc/embed/tv/${id}/${season}/${ep}`
        : `https://player.autoembed.cc/embed/movie/${id}`,
    },
    {
      id: "s8",
      label: "Server 8",
      raw: isTv
        ? `https://embed.su/embed/tv/${id}/${season}/${ep}`
        : `https://embed.su/embed/movie/${id}`,
    },
    {
      id: "s9",
      label: "Server 9",
      raw: isTv
        ? `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1&s=${season}&e=${ep}`
        : `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1`,
    },
    {
      id: "s10",
      label: "Server 10",
      raw: isTv
        ? `https://vidjoy.pro/embed/tv/${id}/${season}/${ep}`
        : `https://vidjoy.pro/embed/movie/${id}`,
    },
  ];
  return list.map((s) => ({
    ...s,
    url: `/api/watch?mode=fetch&u=${encodeURIComponent("b64." + Buffer.from(s.raw).toString("base64"))}`,
  }));
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=60");
  if (req.method === "OPTIONS") return res.status(204).end();

  const id = String(req.query.id || "").trim();
  const type = String(req.query.type || "movie").toLowerCase() === "tv" ? "tv" : "movie";
  const season = parseInt(req.query.s || req.query.season || "1", 10) || 1;
  const ep = parseInt(req.query.e || req.query.episode || "1", 10) || 1;

  if (!id) return res.status(400).json({ ok: false, error: "missing id" });

  const sources = sourcesFor(id, type, season, ep);
  return res.status(200).json({
    ok: true,
    player: "Vortex Player",
    id,
    type,
    season,
    episode: ep,
    embed: {
      movie: `/embed/movie/${id}`,
      tv: `/embed/tv/${id}/${season}/${ep}`,
    },
    sources,
  });
}
