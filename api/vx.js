/**
 * Vortex exclusive stream resolve
 * GET /api/vx?id=&type=movie|tv&s=&e=
 *
 * Pipeline:
 * 1) Optional private map (VX_STREAM_MAP JSON env) — true independence when you host files
 * 2) Aggressive server-side fetch + m3u8/mp4 extraction from resolve endpoints
 * 3) Proxied media URLs only (same-origin), never third-party player UI
 */

function b64(u) {
  return Buffer.from(String(u), "utf8").toString("base64");
}
function proxyMedia(abs) {
  return "/api/resource?d=" + encodeURIComponent(b64(abs));
}

function parsePrivateMap() {
  try {
    const raw = process.env.VX_STREAM_MAP || "";
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function fromPrivateMap(map, id, type, s, e) {
  if (!map) return [];
  const key = type === "tv" ? `tv:${id}:${s}:${e}` : `movie:${id}`;
  const alt = type === "tv" ? `tv:${id}` : null;
  const entry = map[key] || (alt && map[alt]) || map[String(id)];
  if (!entry) return [];
  const list = Array.isArray(entry) ? entry : [entry];
  return list
    .map((x) => {
      if (typeof x === "string") return { quality: "auto", url: x, lang: "en" };
      return {
        quality: x.quality || x.q || "auto",
        url: x.url || x.src,
        lang: x.lang || "en",
        labels: x.label || null,
      };
    })
    .filter((x) => x.url);
}

/** Candidate pages that often expose file links in HTML/JS */
function candidatePages(id, type, s, e) {
  id = String(id);
  s = s || 1;
  e = e || 1;
  if (type === "tv") {
    return [
      `https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}`,
      `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}`,
      `https://vidsrc.to/embed/tv/${id}/${s}/${e}`,
      `https://vidsrc.pm/embed/tv/${id}/${s}/${e}`,
      `https://player.autoembed.cc/embed/tv/${id}/${s}/${e}`,
      `https://embed.su/embed/tv/${id}/${s}/${e}`,
    ];
  }
  return [
    `https://vidsrc.me/embed/movie?tmdb=${id}`,
    `https://vidsrc.cc/v2/embed/movie/${id}`,
    `https://vidsrc.to/embed/movie/${id}`,
    `https://vidsrc.pm/embed/movie/${id}`,
    `https://player.autoembed.cc/embed/movie/${id}`,
    `https://embed.su/embed/movie/${id}`,
  ];
}

function extractMediaUrls(html, base) {
  const found = new Set();
  const text = String(html || "");
  const patterns = [
    /https?:\/\/[^"'\s<>]+\.m3u8[^"'\s<>]*/gi,
    /https?:\/\/[^"'\s<>]+\.mp4[^"'\s<>]*/gi,
    /"file"\s*:\s*"(https?:\/\/[^"\s]+)"/gi,
    /"src"\s*:\s*"(https?:\/\/[^"\s]+)"/gi,
    /file\s*:\s*'(https?:\/\/[^'\s]+)'/gi,
    /source\s*:\s*'(https?:\/\/[^'\s]+)'/gi,
  ];
  for (const re of patterns) {
    let m;
    const r = new RegExp(re.source, re.flags);
    while ((m = r.exec(text))) {
      let u = m[1] || m[0];
      u = u.replace(/\\u002F/g, "/").replace(/\\\//g, "/");
      if (/m3u8|mp4/i.test(u)) found.add(u.split("\\")[0]);
    }
  }
  // relative m3u8
  const rel = text.match(/["']([^"']+\.m3u8[^"']*)["']/gi) || [];
  for (const raw of rel) {
    const p = raw.replace(/["']/g, "");
    try {
      found.add(new URL(p, base).toString());
    } catch {}
  }
  return [...found].filter((u) => /^https?:\/\//i.test(u) && !/googlesyndication|doubleclick/i.test(u));
}

async function fetchText(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
        Accept: "text/html,application/json,*/*",
        "Accept-Language": "en-US,en;q=0.9,fr;q=0.8",
        Referer: new URL(url).origin + "/",
      },
    });
    const ct = r.headers.get("content-type") || "";
    const body = await r.text();
    return { ok: r.ok, ct, body, finalUrl: r.url || url };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

async function resolveFromNetwork(id, type, s, e) {
  const pages = candidatePages(id, type, s, e);
  const streams = [];
  const seen = new Set();

  await Promise.all(
    pages.map(async (page) => {
      const res = await fetchText(page);
      if (!res || !res.body) return;
      const urls = extractMediaUrls(res.body, res.finalUrl || page);
      for (const u of urls) {
        if (seen.has(u)) continue;
        seen.add(u);
        const quality = /1080|1920/.test(u)
          ? "1080p"
          : /720/.test(u)
          ? "720p"
          : /480/.test(u)
          ? "480p"
          : "auto";
        streams.push({
          quality,
          type: /\.m3u8/i.test(u) ? "hls" : "file",
          url: proxyMedia(u),
          origin: "vx-fetch",
        });
      }
    })
  );

  // Prefer higher quality labels first
  const rank = { "1080p": 3, "720p": 2, "480p": 1, auto: 0 };
  streams.sort((a, b) => (rank[b.quality] || 0) - (rank[a.quality] || 0));
  return streams;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=30");
  if (req.method === "OPTIONS") return res.status(204).end();

  const id = String(req.query.id || "").trim();
  const type = String(req.query.type || "movie").toLowerCase() === "tv" ? "tv" : "movie";
  const s = parseInt(req.query.s || req.query.season || "1", 10) || 1;
  const e = parseInt(req.query.e || req.query.episode || "1", 10) || 1;
  const title = String(req.query.title || "");

  if (!id) return res.status(400).json({ ok: false, error: "missing id" });

  try {
    const privateMap = parsePrivateMap();
    let streams = fromPrivateMap(privateMap, id, type, s, e).map((x) => ({
      quality: x.quality || "auto",
      type: /\.m3u8/i.test(x.url) ? "hls" : "file",
      url: /^\//.test(x.url) ? x.url : proxyMedia(x.url),
      origin: "private",
      lang: x.lang || "en",
    }));

    if (!streams.length) {
      streams = await resolveFromNetwork(id, type, s, e);
    }

    return res.status(200).json({
      ok: true,
      player: "Vortex Player",
      meta: { id, type, season: s, episode: e, title },
      streams,
      independent: streams.length > 0 && streams.every((x) => x.origin === "private"),
      note:
        streams.length === 0
          ? "Aucun flux extrait. Ajoute VX_STREAM_MAP (URLs hébergées) pour une indépendance totale."
          : undefined,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err.message || err) });
  }
}
