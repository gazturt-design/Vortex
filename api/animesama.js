/** Proxy catalogue Anime-Sama → JSON Vortex (titres fiables) */
const ORIGIN = "https://anime-sama.tv";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

function htmlUnescape(s) {
  return String(s || "")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/^#/, "")
    .trim();
}

function slugToTitle(slug) {
  return String(slug || "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function parseCards(html) {
  const items = [];
  const seen = new Set();
  const re =
    /data-url="(\/catalogue\/[^"]+)"[^>]*data-cat="[^"]*"[^>]*data-nom="([^"]*)"[^>]*data-img="([^"]*)"/gi;
  let m;
  while ((m = re.exec(html))) {
    const slug = m[1].replace(/^\/catalogue\//, "").replace(/\/$/, "");
    if (seen.has(slug)) continue;
    seen.add(slug);
    let name = htmlUnescape(m[2]);
    if (!name || name === "#" || name.toLowerCase() === "anime") name = slugToTitle(slug);
    let img = m[3];
    if (/github|raw\.githubusercontent|Anime-Sama\/IMG/i.test(img)) {
      img = `https://cdn.jsdelivr.net/gh/Anime-Sama/IMG@img/contenu/thumb/${slug}.webp`;
    }
    items.push({
      id: "as:" + slug,
      slug,
      title: name,
      name,
      poster: img,
      url: ORIGIN + "/catalogue/" + slug + "/",
      source: "animesama",
      media_type: "tv",
      isAnime: true,
    });
  }
  if (items.length < 10) {
    const blocks = html.match(/<div[^>]*class="[^"]*as-carte[^"]*"[^>]*>/gi) || [];
    for (const block of blocks) {
      const u = block.match(/data-url="\/catalogue\/([^"/]+)\/?"/i);
      const n = block.match(/data-nom="([^"]*)"/i);
      const i = block.match(/data-img="([^"]*)"/i);
      if (!u) continue;
      const slug = u[1].replace(/\/$/, "");
      if (seen.has(slug)) continue;
      seen.add(slug);
      let name = htmlUnescape(n ? n[1] : "");
      if (!name) name = slugToTitle(slug);
      let img = i ? i[1] : "";
      if (!img || /github/i.test(img)) {
        img = `https://cdn.jsdelivr.net/gh/Anime-Sama/IMG@img/contenu/thumb/${slug}.webp`;
      }
      items.push({
        id: "as:" + slug,
        slug,
        title: name,
        name,
        poster: img,
        url: ORIGIN + "/catalogue/" + slug + "/",
        source: "animesama",
        media_type: "tv",
        isAnime: true,
      });
    }
  }
  return items;
}

function parseSearch(html) {
  const items = [];
  const seen = new Set();
  const re =
    /<a href="https?:\/\/[^"]+\/catalogue\/([^"/]+)\/?"[^>]*class="asn-search-result"[^>]*>[\s\S]*?<img[^>]+src="([^"]+)"[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>/gi;
  let m;
  while ((m = re.exec(html))) {
    const slug = m[1];
    if (seen.has(slug)) continue;
    seen.add(slug);
    const title = htmlUnescape(m[3].replace(/<[^>]+>/g, "")) || slugToTitle(slug);
    items.push({
      id: "as:" + slug,
      slug,
      title,
      name: title,
      poster: m[2],
      url: ORIGIN + "/catalogue/" + slug + "/",
      source: "animesama",
      media_type: "tv",
      isAnime: true,
    });
  }
  return items;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
  if (req.method === "OPTIONS") return res.status(204).end();
  try {
    const q = String(req.query.q || "").trim();
    const page = Math.max(1, parseInt(req.query.page || "1", 10) || 1);
    if (q) {
      const upstream = await fetch(ORIGIN + "/template-php/defaut/fetch.php", {
        method: "POST",
        headers: {
          "User-Agent": UA,
          "Content-Type": "application/x-www-form-urlencoded",
          Referer: ORIGIN + "/",
          Origin: ORIGIN,
        },
        body: "query=" + encodeURIComponent(q),
      });
      const html = await upstream.text();
      const items = parseSearch(html);
      return res.status(200).json({ ok: true, q, items, total: items.length });
    }
    const upstream = await fetch(ORIGIN + "/catalogue/?page=" + page, {
      headers: { "User-Agent": UA, Accept: "text/html", Referer: ORIGIN + "/catalogue/" },
    });
    const html = await upstream.text();
    const items = parseCards(html);
    let maxPage = page;
    const pages = [...html.matchAll(/[?&]page=(\d+)/g)].map((x) => parseInt(x[1], 10));
    if (pages.length) maxPage = Math.max(...pages, page);
    return res.status(200).json({ ok: true, page, maxPage, items, total: items.length, brand: "Vortex Anime" });
  } catch (e) {
    return res.status(502).json({ ok: false, error: String(e.message || e) });
  }
}
