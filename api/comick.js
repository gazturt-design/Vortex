export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  try {
    const path = String(req.query.path || "").replace(/^\/+/, "");
    if (!path || path.includes("..")) {
      return res.status(400).json({ error: "missing path" });
    }
    const url = `https://api.comick.fun/${path}`;
    const upstream = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "VortexProxy/1.0",
      },
    });
    const text = await upstream.text();
    const ct = upstream.headers.get("content-type") || "";
    if (!ct.includes("json") && !text.trim().startsWith("{") && !text.trim().startsWith("[")) {
      return res.status(502).json({ error: "ComicK non-JSON", status: upstream.status });
    }
    res.status(upstream.status).setHeader("Content-Type", "application/json; charset=utf-8");
    res.send(text);
  } catch (e) {
    res.status(500).json({ error: e.message || "comick proxy error" });
  }
}
