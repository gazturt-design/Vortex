/**
 * Compat endpoint — le client Vortex Player n'a plus besoin de VX_STREAM_MAP.
 * Renvoie juste meta + confirmation mode embed-auto.
 */
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method === "OPTIONS") return res.status(204).end();

  const id = String(req.query.id || "");
  const type = String(req.query.type || "movie");
  const s = parseInt(req.query.s || "1", 10) || 1;
  const e = parseInt(req.query.e || "1", 10) || 1;

  return res.status(200).json({
    ok: true,
    player: "Vortex Player",
    mode: "embed-auto",
    meta: { id, type, season: s, episode: e },
    note: "Client resolves streams like vidsrc; no upload required.",
  });
}
