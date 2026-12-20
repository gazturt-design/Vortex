/**
 * Proxy lecteurs dual-mode
 * shell/soft = iframe (réseau libre)
 * fetch = réécriture complète same-origin (Edutice)
 */
const ALLOW = [
  "peachify.top", "www.peachify.top",
  "vidsrc.cc", "vidsrc.me", "vidsrc.to", "vidsrc.xyz", "vidsrc.pro", "vidsrc.net", "www.vidsrc.me",
  "vidsrc.pm", "vidsrc.rip", "vidsrc.nl", "vidsrc.in", "vidsrc.vip",
  "www.2embed.cc", "2embed.cc", "2embed.org", "www.2embed.skin", "2embed.skin",
  "autoembed.co", "www.autoembed.co", "player.autoembed.cc",
  "embed.su", "www.embed.su", "vidlink.pro", "multiembed.mov", "www.multiembed.mov",
  "nontongo.win", "www.nontongo.win",
  "filemoon.sx", "voe.sx", "rabbitstream.net", "megacloud.tv", "megacloud.blog",
  "hexawatch.cc", "www.primewire.tf", "primewire.tf", "vidjoy.pro",
  "embedwish.com", "streamwish.to", "player.vidplus.to", "vidplus.to",
  "moviesapi.club", "player.smashy.stream", "smashy.stream",
  "cdn.jsdelivr.net", "raw.githubusercontent.com",
  "shadowlandscdn.net", "cloudnestra.com", "1cloud.net",
];

const AD_HOST_RE = /googlesyndication|doubleclick|googletag|googleadservices|adservice|propeller|popads|popcash|adsterra|exoclick|adnxs|amazon-adsystem|taboola|outbrain|mgid|pagead2|adsystem|advert|bannerads|trafficjunky|juicyads|clickadu|hilltopads|adcash|openx|pubmatic|rubiconproject|moatads|scorecardresearch|quantserve|adsrvr|bidswitch|casalemedia|creativecdn|adform|smartadserver|criteo|hotjar|fullstory/i;

function hostOk(host) {
  const h = String(host || "").toLowerCase();
  return ALLOW.some((a) => h === a || h.endsWith("." + a));
}

function decodeU(raw) {
  raw = String(raw || "");
  if (raw.startsWith("b64.")) {
    try { return Buffer.from(raw.slice(4), "base64").toString("utf8"); } catch { return raw; }
  }
  try { return decodeURIComponent(raw); } catch { return raw; }
}

function absUrl(base, rel) {
  try { return new URL(rel, base).toString(); } catch { return rel; }
}

function resourceProxy(abs) {
  const b64 = Buffer.from(abs, "utf8").toString("base64");
  return "/api/resource?d=" + encodeURIComponent(b64);
}

function rewriteHtml(html, pageUrl) {
  const origin = new URL(pageUrl).origin;
  html = html.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, "");
  html = html.replace(/<meta[^>]+http-equiv=["']?X-Frame-Options["']?[^>]*>/gi, "");

  const rewriteAttr = (attr, val) => {
    if (!val || /^(data:|javascript:|#|blob:|mailto:|about:)/i.test(val)) return null;
    if (AD_HOST_RE.test(val)) return "about:blank";
    try {
      const abs = absUrl(pageUrl, val);
      const u = new URL(abs);
      if (!/^https?:$/i.test(u.protocol)) return null;
      return resourceProxy(abs);
    } catch { return null; }
  };

  html = html.replace(/\s(src|href|action|data-src|poster)=["']([^"']+)["']/gi, (m, attr, val) => {
    const n = rewriteAttr(attr, val);
    if (n == null) return m;
    return ` ${attr}="${n}"`;
  });

  html = html.replace(/\ssrcset=["']([^"']+)["']/gi, (m, val) => {
    const parts = val.split(",").map((part) => {
      const bits = part.trim().split(/\s+/);
      const n = rewriteAttr("srcset", bits[0]);
      if (!n) return part.trim();
      return [n].concat(bits.slice(1)).join(" ");
    });
    return ` srcset="${parts.join(", ")}"`;
  });

  const inject = `<script>(function(){
var ORIGIN=${JSON.stringify(origin)};
var AD=/googlesyndication|doubleclick|propeller|popads|adsterra|exoclick|adnxs|amazon-adsystem|taboola|pagead2|adsystem|juicyads|clickadu/i;
function abs(u){try{return new URL(u,ORIGIN).href}catch(e){return u}}
function px(u){
  if(!u||typeof u!=="string")return u;
  if(/^(data:|blob:|javascript:|about:|#)/i.test(u))return u;
  if(u.indexOf("/api/resource")===0||u.indexOf("/api/watch")===0)return u;
  try{
    var a=abs(u);
    if(!/^https?:/i.test(a))return u;
    if(AD.test(a))return "about:blank";
    return "/api/resource?d="+encodeURIComponent(btoa(unescape(encodeURIComponent(a))));
  }catch(e){return u}
}
try{window.open=function(){return null}}catch(e){}
try{var F=window.fetch;window.fetch=function(input,init){try{if(typeof input==="string")input=px(input);else if(input&&input.url){input=new Request(px(input.url),input)}}catch(e){}return F.call(this,input,init)}}catch(e){}
try{var X=window.XMLHttpRequest;var open=X.prototype.open;X.prototype.open=function(method,url){try{if(typeof url==="string")url=px(url)}catch(e){}return open.apply(this,arguments)}}catch(e){}
try{var SA=Element.prototype.setAttribute;Element.prototype.setAttribute=function(name,val){if(name&&/^(src|href)$/i.test(name)&&typeof val==="string")val=px(val);return SA.call(this,name,val)}}catch(e){}
})();</script>`;

  if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, inject + "</head>");
  else html = inject + html;
  return html;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Robots-Tag", "noindex");
  res.setHeader("Cache-Control", "public, max-age=60");
  res.setHeader("Content-Security-Policy", "frame-ancestors *");
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const raw = decodeU(req.query.u || req.query.url || "");
    const mode = String(req.query.mode || "fetch");
    if (!raw) return res.status(400).send("missing");
    let url;
    try { url = new URL(raw); } catch { return res.status(400).send("bad"); }
    if (!["http:", "https:"].includes(url.protocol)) return res.status(400).send("proto");
    if (!hostOk(url.hostname)) return res.status(403).send("deny " + url.hostname);

    const srcAttr = url.toString().replace(/"/g, "&quot;").replace(/</g, "");

    if (mode === "shell" || mode === "soft") {
      const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"/><meta name="referrer" content="origin"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Vortex</title><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}iframe{border:0;position:fixed;inset:0;width:100%;height:100%}</style></head><body><iframe src="${srcAttr}" allow="autoplay;encrypted-media;picture-in-picture;fullscreen" allowfullscreen referrerpolicy="origin"></iframe></body></html>`;
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("X-Vortex-Mode", mode);
      return res.status(200).send(html);
    }

    const upstream = await fetch(url.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
        Referer: url.origin + "/",
      },
      redirect: "follow",
    });
    let html = await upstream.text();
    html = rewriteHtml(html, url.toString());
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Vortex-Mode", "fetch");
    return res.status(200).send(html);
  } catch (e) {
    return res.status(502).send(String(e.message || e));
  }
}
