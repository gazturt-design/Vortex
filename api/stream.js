/** Proxy assets Edutice/CDI — navigateur = uniquement Vercel */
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

    const upstream = await fetch(url.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "*/*",
        Referer: url.origin + "/",
        Origin: url.origin,
      },
      redirect: "follow",
    });

    const ct = upstream.headers.get("content-type") || "application/octet-stream";
    res.setHeader("Content-Type", ct);
    res.setHeader("Cache-Control", "public, max-age=60");
    res.setHeader("Access-Control-Allow-Origin", "*");

    if (
      ct.includes("mpegurl") ||
      ct.includes("m3u8") ||
      url.pathname.endsWith(".m3u8") ||
      (ct.includes("text/plain") && url.pathname.includes("m3u8"))
    ) {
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
      return res.status(200).send(body);
    }

    if (ct.includes("text/html") || ct.includes("javascript")) {
      let body = await upstream.text();
      if (ct.includes("text/html")) {
        body = body.replace(/(src|href)=["']([^"']+)["']/gi, (m, attr, val) => {
          if (!val || val.startsWith("data:") || val.startsWith("javascript:") || val.startsWith("#") || val.startsWith("blob:")) return m;
          try {
            const abs = new URL(val, url).toString();
            return `${attr}="/api/stream?u=${encodeURIComponent(abs)}"`;
          } catch { return m; }
        });
      }
      return res.status(upstream.status).send(body);
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    return res.status(upstream.status).send(buf);
  } catch (e) {
    return res.status(502).send(String(e.message || "proxy error"));
  }
}
