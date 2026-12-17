/** Proxy CDN — navigateur ne contacte jamais le CDN upstream (Edutice). */
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,HEAD");
  res.setHeader("Access-Control-Allow-Headers", "*");
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const raw = String(req.query.u || "");
    if (!raw) return res.status(400).send("missing u");
    let url;
    try { url = new URL(raw); } catch { return res.status(400).send("bad url"); }
    if (!["http:", "https:"].includes(url.protocol)) return res.status(400).send("protocol");

    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host.startsWith("127.") || host.startsWith("10.") || host.startsWith("192.168.")) {
      return res.status(403).send("private");
    }

    const headers = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "*/*",
      Referer: url.origin + "/",
      Origin: url.origin,
    };
    if (req.headers.range) headers.Range = req.headers.range;

    const upstream = await fetch(url.toString(), { headers, redirect: "follow" });
    const ct = upstream.headers.get("content-type") || "application/octet-stream";
    res.status(upstream.status);
    res.setHeader("Content-Type", ct);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=120");
    const cr = upstream.headers.get("content-range");
    if (cr) res.setHeader("Content-Range", cr);
    const cl = upstream.headers.get("content-length");
    if (cl) res.setHeader("Content-Length", cl);
    res.setHeader("Accept-Ranges", "bytes");

    const isM3u =
      ct.includes("mpegurl") ||
      ct.includes("m3u8") ||
      url.pathname.endsWith(".m3u8") ||
      (ct.includes("text/plain") && /m3u8|playlist/i.test(url.pathname));

    if (isM3u) {
      let body = await upstream.text();
      body = body.split("\n").map((line) => {
        const t = line.trim();
        if (!t) return line;
        if (t.startsWith("#")) {
          return line.replace(/URI="([^"]+)"/gi, (_, u) => {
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
      return res.send(body);
    }

    if (ct.includes("text/html") || ct.includes("javascript") || ct.includes("ecmascript")) {
      let body = await upstream.text();
      if (ct.includes("text/html")) {
        body = body.replace(/(src|href)=["']([^"']+)["']/gi, (m, attr, val) => {
          if (!val || /^(data:|javascript:|#|blob:)/i.test(val)) return m;
          try {
            const abs = new URL(val, url).toString();
            return `${attr}="/api/stream?u=${encodeURIComponent(abs)}"`;
          } catch { return m; }
        });
      }
      if (ct.includes("javascript") || ct.includes("ecmascript")) {
        body = body.replace(/https?:\/\/[a-zA-Z0-9][a-zA-Z0-9._~:\/?#\[\]@!$&'()*+,;=%-]+/g, (u) => {
          try {
            const p = new URL(u);
            if (/\.(m3u8|ts|mp4|m4s|key)(\?|$)/i.test(p.pathname) || /cdn|stream|video|media|cloudfront|fastly|akamai/i.test(p.hostname)) {
              return `/api/stream?u=${encodeURIComponent(u)}`;
            }
          } catch {}
          return u;
        });
      }
      return res.send(body);
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    return res.send(buf);
  } catch (e) {
    return res.status(502).send(String(e.message || "proxy error"));
  }
}
