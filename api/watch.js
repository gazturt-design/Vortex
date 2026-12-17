/**
 * Gateway lecture — tout passe same-origin (Edutice ne voit que Vercel).
 * Modes: shell | fetch | soft
 * u peut être URL claire ou base64 (préfixe b64.)
 */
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
  "cdn.jsdelivr.net", "raw.githubusercontent.com",
];

const AD_HOST_RE = /googlesyndication|doubleclick|googletag|googleadservices|adservice|propeller|popads|popcash|adsterra|exoclick|adnxs|amazon-adsystem|taboola|outbrain|mgid|pagead|ads\./i;

function hostOk(host) {
  const h = host.toLowerCase();
  return ALLOW.some((a) => h === a || h.endsWith("." + a));
}

function decodeU(raw) {
  raw = String(raw || "");
  if (raw.startsWith("b64.")) {
    try {
      return Buffer.from(raw.slice(4), "base64").toString("utf8");
    } catch {
      return raw;
    }
  }
  return raw;
}

function absUrl(base, rel) {
  try { return new URL(rel, base).toString(); } catch { return rel; }
}

function streamPath(abs) {
  const b64 = Buffer.from(abs, "utf8").toString("base64");
  return "/api/resource?d=" + encodeURIComponent(b64);
}

function stripAds(html) {
  html = html.replace(/<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (m, src) =>
    AD_HOST_RE.test(src) ? "<!--x-->" : m
  );
  html = html.replace(/<iframe\b[^>]*src=["']([^"']+)["'][^>]*>[\s\S]*?<\/iframe>/gi, (m, src) =>
    AD_HOST_RE.test(src) ? "<!--x-->" : m
  );
  const inject = `<script>(function(){try{window.open=function(){return null};document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[target=\"_blank\"]');if(a){e.preventDefault();e.stopPropagation();}},true);}catch(e){}})();</script>`;
  if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, inject + "</head>");
  else html = inject + html;
  return html;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Robots-Tag", "noindex");
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const raw = decodeU(req.query.u || req.query.url || "");
    const mode = String(req.query.mode || "fetch");
    if (!raw) return res.status(400).send("missing");
    let url;
    try { url = new URL(raw); } catch { return res.status(400).send("bad"); }
    if (!["http:", "https:"].includes(url.protocol)) return res.status(400).send("proto");
    if (!hostOk(url.hostname)) return res.status(403).send("deny");

    if (mode === "shell") {
      const src = url.toString().replace(/"/g, "&quot;").replace(/</g, "");
      const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"/><meta name="referrer" content="no-referrer"/><meta name="robots" content="noindex"/><title>Ressource</title><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style><script>window.open=function(){return null}</script></head><body><iframe src="${src}" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="no-referrer"></iframe></body></html>`;
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("X-Vortex-Mode", "shell");
      return res.status(200).send(html);
    }

    if (mode === "soft") {
      const src = url.toString().replace(/"/g, "&quot;");
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="referrer" content="origin"/><style>body{margin:0;background:#111;color:#ccc;font:14px system-ui}iframe{border:0;width:100vw;height:100vh;position:fixed;inset:0}</style></head><body><iframe src="${src}" allowfullscreen allow="autoplay;encrypted-media"></iframe></body></html>`;
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("X-Vortex-Mode", "soft");
      return res.status(200).send(html);
    }

    const upstream = await fetch(url.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
        Referer: "https://www.google.com/",
      },
      redirect: "follow",
    });
    let html = await upstream.text();
    const base = url.toString();

    html = html.replace(/(src|href|action)=["']([^"']+)["']/gi, (m, attr, val) => {
      if (!val || /^(data:|javascript:|#|blob:|mailto:)/i.test(val)) return m;
      if (AD_HOST_RE.test(val)) return `${attr}="about:blank"`;
      try {
        const abs = absUrl(base, val);
        return `${attr}="${streamPath(abs)}"`;
      } catch {
        return m;
      }
    });

    html = html.replace(/https?:\/\/[a-z0-9._\-]+(?::\d+)?\/[^"'\\s<>]*/gi, (u) => {
      try {
        const host = new URL(u).hostname;
        if (AD_HOST_RE.test(u)) return "about:blank";
        if (hostOk(host) || /\.(m3u8|ts|mp4|js|css)(\?|$)/i.test(u)) return streamPath(u);
      } catch {}
      return u;
    });

    html = stripAds(html);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "private, max-age=30");
    res.setHeader("X-Vortex-Mode", "fetch");
    return res.status(200).send(html);
  } catch (e) {
    return res.status(500).send(String(e.message || e));
  }
}
