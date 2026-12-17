/** Embed gateway Edutice + anti-pub serveur */
const ALLOW = [
  "peachify.top", "www.peachify.top",
  "vidsrc.cc", "vidsrc.me", "vidsrc.to", "vidsrc.xyz", "vidsrc.pro", "vidsrc.net", "www.vidsrc.me",
  "vidsrc.pm", "vidsrc.rip", "vidsrc.nl",
  "www.2embed.cc", "2embed.cc", "2embed.org", "www.2embed.skin", "2embed.skin",
  "autoembed.co", "www.autoembed.co",
  "embed.su", "vidlink.pro", "multiembed.mov",
  "nontongo.win", "www.nontongo.win",
  "unlimplay.com", "www.unlimplay.com",
  "player.xxiku.com", "xxiku.com",
  "moviesapi.club", "player.vidplus.to", "vidplus.to",
  "sendvid.com", "embedwish.com", "streamwish.to",
  "filemoon.sx", "voe.sx", "rabbitstream.net", "megacloud.tv",
  "hexawatch.cc", "www.primewire.tf", "primewire.tf", "vidjoy.pro",
];

const AD_HOST_RE = /googlesyndication|doubleclick|googletag|googleadservices|adservice|propeller|popads|popcash|adsterra|exoclick|adnxs|amazon-adsystem|taboola|outbrain|mgid|pagead|ads\./i;

function hostOk(host) {
  const h = host.toLowerCase();
  return ALLOW.some((a) => h === a || h.endsWith("." + a));
}
function absUrl(base, rel) {
  try { return new URL(rel, base).toString(); } catch { return rel; }
}
function stripAds(html) {
  html = html.replace(/<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (m, src) =>
    AD_HOST_RE.test(src) ? "<!-- ad script removed -->" : m
  );
  html = html.replace(/<iframe\b[^>]*src=["']([^"']+)["'][^>]*>[\s\S]*?<\/iframe>/gi, (m, src) =>
    AD_HOST_RE.test(src) ? "<!-- ad iframe removed -->" : m
  );
  const inject = `<script>(function(){try{window.open=function(){return null};document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[target=\"_blank\"]');if(a&&/ad|banner|sponsor|track/i.test(a.href||'')){e.preventDefault();e.stopPropagation();}},true);setInterval(function(){document.querySelectorAll('iframe,ins,div').forEach(function(el){var id=(el.id||'')+(el.className||'');if(/adsbygoogle|ad-container|adbox|banner-ad|popup/i.test(id))el.remove();});},1500);}catch(e){}})();</script>`;
  if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, inject + "</head>");
  else html = inject + html;
  return html;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const raw = String(req.query.u || "");
    const mode = String(req.query.mode || "fetch");
    if (!raw) return res.status(400).send("missing u");
    let url;
    try { url = new URL(raw); } catch { return res.status(400).send("bad url"); }
    if (!["http:", "https:"].includes(url.protocol)) return res.status(400).send("protocol");
    if (!hostOk(url.hostname)) return res.status(403).send("host not allowed: " + url.hostname);

    if (mode === "fetch") {
      const upstream = await fetch(url.toString(), {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml",
          Referer: url.origin + "/",
        },
        redirect: "follow",
      });
      let html = await upstream.text();
      const base = url.toString();
      html = html.replace(/(src|href|action)=["']([^"']+)["']/gi, (m, attr, val) => {
        if (!val || val.startsWith("data:") || val.startsWith("javascript:") || val.startsWith("#") || val.startsWith("blob:")) return m;
        if (AD_HOST_RE.test(val)) return `${attr}="about:blank"`;
        const abs = absUrl(base, val);
        try { return `${attr}="/api/stream?u=${encodeURIComponent(abs)}"`; } catch { return m; }
      });
      html = stripAds(html);
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=20");
      res.setHeader("X-Vortex-Mode", "fetch");
      return res.status(200).send(html);
    }

    const src = url.toString().replace(/"/g, "&quot;").replace(/</g, "");
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"/><meta name="referrer" content="no-referrer"/><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style><script>window.open=function(){return null}</script></head><body><iframe src="${src}" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="no-referrer"></iframe></body></html>`;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Vortex-Mode", "shell");
    return res.status(200).send(html);
  } catch (e) {
    return res.status(500).send(e.message || "error");
  }
}
