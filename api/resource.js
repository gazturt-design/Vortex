/** Proxy ressources same-origin (Edutice) */
function b64url(abs) {
  return "/api/resource?d=" + encodeURIComponent(Buffer.from(abs, "utf8").toString("base64"));
}
function rewriteHtml(html, pageUrl) {
  const origin = new URL(pageUrl).origin;
  html = html.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, "");
  html = html.replace(/\s(src|href|action|data-src|poster)=["']([^"']+)["']/gi, (m, attr, val) => {
    if (!val || /^(data:|javascript:|#|blob:|mailto:|about:)/i.test(val)) return m;
    if (/googlesyndication|doubleclick|propeller|popads/i.test(val)) return ` ${attr}="about:blank"`;
    try {
      const abs = new URL(val, pageUrl).toString();
      if (!/^https?:/i.test(abs)) return m;
      return ` ${attr}="${b64url(abs)}"`;
    } catch {
      return m;
    }
  });
  const inject = `<script>(function(){
var ORIGIN=${JSON.stringify(origin)};
function abs(u){try{return new URL(u,ORIGIN).href}catch(e){return u}}
function px(u){
  if(!u||typeof u!=="string")return u;
  if(/^(data:|blob:|javascript:|about:|#)/i.test(u))return u;
  if(u.indexOf("/api/resource")===0)return u;
  try{
    var a=abs(u);
    if(!/^https?:/i.test(a))return u;
    return "/api/resource?d="+encodeURIComponent(btoa(unescape(encodeURIComponent(a))));
  }catch(e){return u}
}
try{var F=window.fetch;window.fetch=function(i,n){try{if(typeof i==="string")i=px(i);else if(i&&i.url)i=new Request(px(i.url),i)}catch(e){}return F.call(this,i,n)}}catch(e){}
try{var o=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){try{if(typeof u==="string")arguments[1]=px(u)}catch(e){}return o.apply(this,arguments)}}catch(e){}
try{var SA=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){if(n&&/^(src|href)$/i.test(n)&&typeof v==="string")v=px(v);return SA.call(this,n,v)}}catch(e){}
})();</script>`;
  if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, inject + "</head>");
  else html = inject + html;
  return html;
}
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,HEAD");
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Content-Security-Policy", "frame-ancestors *");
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
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
      Accept: "*/*",
      "Accept-Language": "fr-FR,fr;q=0.9",
      Referer: url.origin + "/",
    };
    if (req.headers.range) headers.Range = req.headers.range;
    const upstream = await fetch(url.toString(), { headers, redirect: "follow" });
    const ct = upstream.headers.get("content-type") || "application/octet-stream";
    if (/text\/html/i.test(ct)) {
      let html = await upstream.text();
      html = rewriteHtml(html, url.toString());
      res.status(upstream.status);
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Access-Control-Allow-Origin", "*");
      return res.send(html);
    }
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
            try { return `URI="${b64url(new URL(u, url).toString())}"`; } catch { return _; }
          });
        }
        try {
          const abs = new URL(t, url).toString();
          if (/^https?:/i.test(abs) || t.startsWith("/")) return b64url(abs);
        } catch {}
        return line;
      }).join("\n");
      res.status(200);
      res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
      res.setHeader("Access-Control-Allow-Origin", "*");
      return res.send(body);
    }
    res.status(upstream.status);
    res.setHeader("Content-Type", ct);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=90");
    const cr = upstream.headers.get("content-range");
    if (cr) res.setHeader("Content-Range", cr);
    const cl = upstream.headers.get("content-length");
    if (cl) res.setHeader("Content-Length", cl);
    res.setHeader("Accept-Ranges", "bytes");
    return res.send(Buffer.from(await upstream.arrayBuffer()));
  } catch (e) {
    return res.status(502).send(String(e.message || e));
  }
}
