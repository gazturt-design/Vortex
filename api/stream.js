/**
 * Proxy assets (JS, CSS, m3u8, segments) via domaine Vercel — CDI
 */
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,HEAD");
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const raw = String(req.query.u || "");
    if (!raw) return res.status(400).send("missing u");
    let url;
    try { url = new URL(raw); } catch { return res.status(400).send("bad url"); }
    if (!["http:", "https:"].includes(url.protocol)) return res.status(400).send("protocol");

    const upstream = await fetch(url.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "*/*",
        Referer: url.origin + "/",
      },
      redirect: "follow",
    });

    const ct = upstream.headers.get("content-type") || "application/octet-stream";
    res.setHeader("Content-Type", ct);
    res.setHeader("Cache-Control", "public, max-age=120");

    if (ct.includes("mpegurl") || ct.includes("m3u8") || url.pathname.endsWith(".m3u8")) {
      let body = await upstream.text();
      body = body.split("\n").map((line) => {
        const t = line.trim();
        if (!t || t.startsWith("#")) {
          return line.replace(/URI="([^"]+)"/g, (_, u) => {
            try {
              const abs = new URL(u, url).toString();
              return `URI="/api/stream?u=${encodeURIComponent(abs)}"`;
            } catch { return _; }
          });
        }
        try {
          const abs = new URL(t, url).toString();
          return `/api/stream?u=${encodeURIComponent(abs)}`;
        } catch { return line; }
      }).join("\n");
      res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
      return res.status(200).send(body);
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    return res.status(upstream.status).send(buf);
  } catch (e) {
    return res.status(502).send(e.message || "proxy error");
  }
}
