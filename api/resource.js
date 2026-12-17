/**
 * Proxy ressource neutre (alias stream) — path /api/resource
 * Query: d=base64(url)  ou  u=url
 */
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,HEAD");
  res.setHeader("Access-Control-Allow-Headers", "*");
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    let raw = String(req.query.u || "");
    if (req.query.d) {
      try { raw = Buffer.from(String(req.query.d), "base64").toString("utf8"); } catch {}
    }
    if (raw.startsWith("b64.")) {
      try { raw = Buffer.from(raw.slice(4), "base64").toString("utf8"); } catch {}
    }
    if (!raw) return res.status(400).send("missing");
    let url;
    try { url = new URL(raw); } catch { return res.status(400).send("bad"); }
    if (!["http:", "https:"].includes(url.protocol)) return res.status(400).send("proto");
    const host = url.hostname.toLowerCase();
    if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.)/.test(host)) return res.status(403).send("private");

    const headers = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "*/*",
      "Accept-Language": "fr-FR,fr;q=0.9",
      Referer: "https://www.google.com/",
    };
    if (req.headers.range) headers.Range = req.headers.range;

    const upstream = await fetch(url.toString(), { headers, redirect: "follow" });
    const ct = upstream.headers.get("content-type") || "application/octet-stream";
    res.status(upstream.status);
    res.setHeader("Content-Type", ct);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=90");
    const cr = upstream.headers.get("content-range");
    if (cr) res.setHeader("Content-Range", cr);
    const cl = upstream.headers.get("content-length");
    if (cl) res.setHeader("Content-Length", cl);
    res.setHeader("Accept-Ranges", "bytes");

    const isM3u =
      /mpegurl|m3u8/i.test(ct) ||
      url.pathname.endsWith(".m3u8") ||
      (/text\/plain|octet-stream/i.test(ct) && /m3u8|playlist/i.test(url.pathname));

    if (isM3u) {
      let body = await upstream.text();
      body = body.split("\n").map((line) => {
        const t = line.trim();
        if (!t) return line;
        if (t.startsWith("#")) {
          return line.replace(/URI="([^"]+)"/gi, (_, u) => {
            try {
              const abs = new URL(u, url).toString();
              const b64 = Buffer.from(abs, "utf8").toString("base64");
              return `URI="/api/resource?d=${encodeURIComponent(b64)}"`;
            } catch { return _; }
          });
        }
        if (/^https?:\/\//i.test(t) || t.startsWith("/")) {
          try {
            const abs = new URL(t, url).toString();
            const b64 = Buffer.from(abs, "utf8").toString("base64");
            return `/api/resource?d=${encodeURIComponent(b64)}`;
          } catch { return line; }
        }
        try {
          const abs = new URL(t, url).toString();
          const b64 = Buffer.from(abs, "utf8").toString("base64");
          return `/api/resource?d=${encodeURIComponent(b64)}`;
        } catch { return line; }
      }).join("\n");
      res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
      return res.send(body);
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    return res.send(buf);
  } catch (e) {
    return res.status(502).send(String(e.message || e));
  }
}
