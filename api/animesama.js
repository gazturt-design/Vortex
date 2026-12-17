/** Proxy catalogue Anime-Sama (anime-sama.tv) → JSON Vortex */
const ORIGIN = "https://anime-sama.tv";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

function htmlUnescape(s) {
  return String(s || "")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/^#/, "")
    .trim();
}

function parseCards(html) {
  const items = [];
  const re =
    /data-url="(\/catalogue\/[^"]+)"[^>]*data-cat="[^"]*"[^>]*data-nom="([^"]*)"[^>]*data-img="([^"]*)"/gi;
  let m;
  while ((m = re.exec(html))) {
    const slug = m[1].replace(/^\/catalogue\//, "").replace(/\/$/, "");
    const name = htmlUnescape(m[2]);
    let img = m[3];
    if (img.includes("raw.githubusercontent.com/Anime-Sama/IMG") || img.includes("github")) {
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
  return items;
}

function parseSearch(html) {
  const items = [];
  const re =
    /<a href="https?:\/\/[^"]+\/catalogue\/([^"/]+)\/?"[^>]*class="asn-search-result"[^>]*>[\s\S]*?<img[^>]+src="([^"]+)"[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>/gi;
  let m;
  while ((m = re.exec(html))) {
    const slug = m[1];
    const title = htmlUnescape(m[3].replace(/<[^>]+>/g, ""));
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
      headers: {
        "User-Agent": UA,
        Accept: "text/html",
        Referer: ORIGIN + "/catalogue/",
      },
    });
    const html = await upstream.text();
    const items = parseCards(html);
    let maxPage = page;
    const pages = [...html.matchAll(/[?&]page=(\d+)/g)].map((x) => parseInt(x[1], 10));
    if (pages.length) maxPage = Math.max(...pages, page);

    return res.status(200).json({
      ok: true,
      page,
      maxPage,
      items,
      total: items.length,
      brand: "Vortex Anime",
    });
  } catch (e) {
    return res.status(502).json({ ok: false, error: String(e.message || e) });
  }
}
