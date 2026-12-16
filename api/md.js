export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const path = String(req.query.path || "").replace(/^\/+/, "");
    if (!path || path.includes("..")) {
      return res.status(400).json({ error: "missing or invalid path" });
    }

    const urlObj = new URL(`https://api.mangadex.org/${path}`);
    for (const [k, v] of Object.entries(req.query)) {
      if (k === "path") continue;
      if (Array.isArray(v)) v.forEach((x) => urlObj.searchParams.append(k, x));
      else urlObj.searchParams.append(k, v);
    }

    const upstream = await fetch(urlObj.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": "VortexProxy/1.0 (https://github.com/gazturt-design/Vortex)",
      },
    });

    const text = await upstream.text();
    const ct = upstream.headers.get("content-type") || "";
    if (!ct.includes("json")) {
      return res.status(502).json({
        error: "MangaDex challenge / HTML — réessaie dans quelques secondes.",
        status: upstream.status,
      });
    }
    res.status(upstream.status).setHeader("Content-Type", "application/json; charset=utf-8");
    res.send(text);
  } catch (e) {
    res.status(500).json({ error: e.message || "proxy error" });
  }
}
