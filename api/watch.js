/** Same-origin embed shell — bypass filtres CDI qui bloquent les domaines vidsrc/etc. */
const ALLOW = [
  "peachify.top", "www.peachify.top",
  "vidsrc.cc", "vidsrc.me", "vidsrc.to", "vidsrc.xyz", "vidsrc.pro", "vidsrc.net",
  "www.2embed.cc", "2embed.cc", "2embed.org",
  "autoembed.co", "www.autoembed.co",
  "embed.su", "vidlink.pro", "multiembed.mov",
  "nontongo.win", "www.nontongo.win",
  "unlimplay.com", "www.unlimplay.com",
  "player.xxiku.com", "xxiku.com",
  "moviesapi.club", "player.vidplus.to", "vidplus.to",
  "sendvid.com",
];

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const raw = String(req.query.u || "");
    if (!raw) return res.status(400).send("missing u");
    let url;
    try {
      url = new URL(raw);
    } catch {
      return res.status(400).send("bad url");
    }
    if (!["http:", "https:"].includes(url.protocol)) {
      return res.status(400).send("protocol");
    }
    const host = url.hostname.toLowerCase();
    if (!ALLOW.some((h) => host === h || host.endsWith("." + h))) {
      return res.status(403).send("host not allowed: " + host);
    }

    const src = url.toString().replace(/"/g, "&quot;").replace(/</g, "");
    const html = `<!DOCTYPE html>
<html lang="fr"><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<meta name="referrer" content="no-referrer"/>
<title>Vortex</title>
<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style>
</head><body>
<iframe src="${src}" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-read; clipboard-write" referrerpolicy="no-referrer"></iframe>
</body></html>`;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=60");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.status(200).send(html);
  } catch (e) {
    res.status(500).send(e.message || "error");
  }
}
