/** Hero carousel - fondu 10s, sans +18, cultes inclus */
(function () {
  const KEY = "1f54bd990f1cdfb230adb312546d765d";
  const IMG = "https://image.tmdb.org/t/p/w500";
  const BIG = "https://image.tmdb.org/t/p/original";
  const SLIDE_MS = 10000;
  const FADE_MS = 1400;

  const PINNED = [
    { id: 1396, type: "tv" }, { id: 60059, type: "tv" }, { id: 66732, type: "tv" },
    { id: 1399, type: "tv" }, { id: 94605, type: "tv" }, { id: 87108, type: "tv" },
    { id: 100088, type: "tv" }, { id: 94997, type: "tv" }, { id: 2316, type: "tv" },
    { id: 1668, type: "tv" }, { id: 1408, type: "tv" }, { id: 60625, type: "tv" },
    { id: 200709, type: "tv" }, { id: 110316, type: "tv" }, { id: 233347, type: "tv" },
    { id: 157336, type: "movie" }, { id: 27205, type: "movie" }, { id: 155, type: "movie" },
    { id: 680, type: "movie" }, { id: 13, type: "movie" }, { id: 550, type: "movie" },
    { id: 120, type: "movie" }, { id: 11, type: "movie" }, { id: 299536, type: "movie" },
    { id: 299534, type: "movie" }, { id: 324857, type: "movie" }, { id: 496243, type: "movie" },
    { id: 278, type: "movie" },
  ];

  let slides = [];
  let idx = 0;
  let timer = null;
  let layers = null;

  async function tmdb(path) {
    try {
      const r = await fetch(`https://api.themoviedb.org/3${path}${path.includes("?") ? "&" : "?"}api_key=${KEY}&language=fr-FR&include_adult=false`);
      if (!r.ok) return null;
      return r.json();
    } catch { return null; }
  }

  function isClean(item) {
    return !!(item && !item.adult && item.backdrop_path);
  }

  function toSlide(item, type) {
    type = type || item.media_type || (item.first_air_date ? "tv" : "movie");
    return {
      id: item.id,
      type,
      title: item.title || item.name || "",
      overview: item.overview || "",
      backdrop: BIG + item.backdrop_path,
      poster: item.poster_path || "",
      vote: item.vote_average || 0,
      year: (item.release_date || item.first_air_date || "").slice(0, 4),
    };
  }

  async function pull(path, pages, seen, out) {
    for (let page = 1; page <= pages; page++) {
      const data = await tmdb(path + (path.includes("?") ? "&" : "?") + "page=" + page);
      if (!data?.results) continue;
      data.results.forEach((m) => {
        if (!isClean(m)) return;
        const type = m.media_type || (m.first_air_date ? "tv" : "movie");
        if (type !== "movie" && type !== "tv") return;
        const key = type + m.id;
        if (seen.has(key)) return;
        seen.add(key);
        out.push(toSlide(m, type));
      });
    }
  }

  async function loadPinned(seen, out) {
    for (const p of PINNED) {
      const key = p.type + p.id;
      if (seen.has(key)) continue;
      const data = await tmdb(`/${p.type}/${p.id}`);
      if (!isClean(data)) continue;
      seen.add(key);
      out.push(toSlide(data, p.type));
    }
  }

  function injectCss() {
    if (document.getElementById("heroCarouselCss")) return;
    const st = document.createElement("style");
    st.id = "heroCarouselCss";
    st.textContent = `.nf-hero::before{display:none!important;animation:none!important}.nf-hero-layer{position:absolute;inset:-4%;z-index:0;background-size:cover;background-position:center 20%;opacity:0;transition:opacity ${FADE_MS}ms cubic-bezier(.4,0,.2,1);transform:scale(1.05);will-change:opacity,transform}.nf-hero-layer.active{opacity:1;animation:heroKen ${SLIDE_MS}ms ease-in-out forwards}@keyframes heroKen{from{transform:scale(1.05)}to{transform:scale(1.12) translate(-1.5%,-1%)}}.nf-hero-content.nf-fade-text{transition:opacity .55s ease,transform .55s ease,filter .55s ease}.nf-hero-content.nf-fade-text.is-out{opacity:0;transform:translateY(12px);filter:blur(4px)}.nf-hero-progress{position:absolute;left:16px;right:16px;bottom:8px;z-index:12;height:3px;background:rgba(255,255,255,.15);border-radius:99px;overflow:hidden}.nf-hero-progress>i{display:block;height:100%;width:0%;background:#e50914;border-radius:99px}`;
    document.head.appendChild(st);
  }

  function ensureLayers() {
    const hero = document.querySelector(".nf-hero");
    if (!hero) return null;
    if (layers) return layers;
    const a = document.createElement("div");
    const b = document.createElement("div");
    a.className = "nf-hero-layer active";
    b.className = "nf-hero-layer";
    hero.insertBefore(a, hero.firstChild);
    hero.insertBefore(b, hero.firstChild);
    layers = { a, b, active: "a", hero };
    return layers;
  }

  function setContent(slide, animate) {
    const content = document.querySelector(".nf-hero-content");
    if (!content) return;
    content.classList.add("nf-fade-text");
    const apply = () => {
      const h1 = content.querySelector("h1");
      const p = content.querySelector("p");
      const play = content.querySelector(".nf-btn-play");
      const info = content.querySelector(".nf-btn-info");
      if (h1) h1.textContent = slide.title;
      if (p) p.textContent = (slide.overview || "").slice(0, 180);
      if (play) {
        play.onclick = () => playCall(slide);
      }
      if (info) {
        info.onclick = () => {
          if (typeof openDetails === "function") openDetails(slide.id, slide.type);
        };
      }
      const tags = content.querySelector(".nf-hero-tags");
      if (tags) {
        tags.innerHTML = `<span>${slide.year || ""}</span><span>${slide.type === "tv" ? "Série" : "Film"}</span><span>${slide.vote ? slide.vote.toFixed(1) : ""}</span>`;
      }
    };
    function playCall(slide) {
      if (typeof play === "function") play(slide.id, slide.title, slide.type, 1, 1, slide.poster);
    }
    if (!animate) {
      apply();
      return;
    }
    content.classList.add("is-out");
    setTimeout(() => {
      apply();
      content.classList.remove("is-out");
    }, 500);
  }

  function restartProgress() {
    const hero = document.querySelector(".nf-hero");
    if (!hero) return;
    let bar = document.querySelector(".nf-hero-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "nf-hero-progress";
      bar.innerHTML = "<i></i>";
      hero.appendChild(bar);
    }
    const i = bar.querySelector("i");
    if (!i) return;
    i.style.transition = "none";
    i.style.width = "0%";
    void i.offsetWidth;
    i.style.transition = `width ${SLIDE_MS}ms linear`;
    i.style.width = "100%";
  }

  function showSlide(i) {
    if (!slides.length) return;
    idx = ((i % slides.length) + slides.length) % slides.length;
    const slide = slides[idx];
    const L = ensureLayers();
    if (!L || !slide.backdrop) return;
    const nextLayer = L.active === "a" ? L.b : L.a;
    const prevLayer = L.active === "a" ? L.a : L.b;
    nextLayer.style.backgroundImage = `url('${slide.backdrop}')`;
    // crossfade: activate next first, then fade out prev (1 frame delay)
    void nextLayer.offsetWidth;
    nextLayer.classList.add("active");
    requestAnimationFrame(function () {
      prevLayer.classList.remove("active");
    });
    L.active = L.active === "a" ? "b" : "a";
    setContent(slide, true);
    restartProgress();
    try {
      window.__vortexHeroSlide = slide;
      window.dispatchEvent(new CustomEvent("vortex:hero-slide", { detail: slide }));
    } catch (e) {}
    try { L.hero.style.setProperty("--hero-bg", `url('${slide.backdrop}')`); } catch (e) {}
  }

  function startCarousel() {
    if (timer) clearInterval(timer);
    showSlide(0);
    timer = setInterval(() => showSlide(idx + 1), SLIDE_MS);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { if (timer) clearInterval(timer); timer = null; }
      else if (!timer && slides.length) { timer = setInterval(() => showSlide(idx + 1), SLIDE_MS); restartProgress(); }
    });
  }

  function ensureRow(id, title) {
    let row = document.getElementById(id);
    if (row) return document.getElementById(id + "-cards");
    const rows = document.getElementById("nfRows");
    if (!rows) return null;
    row = document.createElement("div");
    row.className = "nf-row";
    row.id = id;
    row.innerHTML = `<div class="nf-row-title">${title}</div><div class="nf-cards" id="${id}-cards"></div>`;
    rows.insertBefore(row, rows.firstChild);
    return document.getElementById(id + "-cards");
  }

  function card(m) {
    if (typeof createPortraitCard === "function") return createPortraitCard(m);
    const div = document.createElement("div");
    div.className = "nf-card";
    const poster = m.poster_path ? IMG + m.poster_path : "";
    const title = m.title || m.name || "";
    div.innerHTML = poster
      ? `<img src="${poster}" alt="${title}" loading="lazy" onerror="this.src='';this.classList.add('is-broken')"/>`
      : `<div style="height:100%;display:grid;place-items:center;color:#666;font-size:12px;padding:8px;text-align:center">${title}</div>`;
    div.onclick = () => {
      if (typeof play === "function") play(m.id, title, m.media_type || "movie", 1, 1, m.poster_path || "");
    };
    return div;
  }

  async function build() {
    injectCss();
    const seen = new Set();
    const out = [];
    await loadPinned(seen, out);
    await pull("/trending/all/week", 2, seen, out);
    await pull("/movie/popular", 2, seen, out);
    await pull("/tv/popular", 2, seen, out);
    slides = out.filter((s) => s.backdrop);
    if (!slides.length) return;
    startCarousel();
  }

  function boot() {
    if (!document.querySelector(".nf-hero")) return;
    build();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 300));
  else setTimeout(boot, 300);
})();
