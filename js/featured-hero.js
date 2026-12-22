/** Hero carousel - fondu 10s, sans +18, cultes inclus */
(function () {
  const KEY = "1f54bd990f1cdfb230adb312546d765d";
  const IMG = "https://image.tmdb.org/t/p/w500";
  const BIG = "https://image.tmdb.org/t/p/w1280";
  const SLIDE_MS = 10000;
  const FADE_MS = 900;

  const PINNED = [
    { id: 94605, type: "tv" },
    { id: 1396, type: "tv" },
    { id: 60625, type: "tv" },
    { id: 66732, type: "tv" },
    { id: 100088, type: "tv" },
    { id: 200709, type: "tv" },
    { id: 157336, type: "movie" },
    { id: 155, type: "movie" },
    { id: 27205, type: "movie" },
    { id: 299536, type: "movie" }
  ];

  let slides = [];
  let idx = 0;
  let timer = null;
  let layers = null;

  function tmdb(path) {
    return fetch("https://api.themoviedb.org/3" + path + (path.includes("?") ? "&" : "?") + "api_key=" + KEY + "&language=fr-FR")
      .then((r) => r.json())
      .catch(() => null);
  }

  function isClean(m) {
    if (!m) return false;
    if (m.adult) return false;
    const ids = (m.genre_ids || []).concat((m.genres || []).map((g) => g.id));
    if (ids.indexOf(10749) !== -1) return false;
    return !!(m.backdrop_path || m.poster_path);
  }

  function toSlide(m, type) {
    return {
      id: m.id,
      type: type,
      title: m.title || m.name || "",
      overview: m.overview || "",
      poster: m.poster_path || "",
      backdrop: m.backdrop_path ? BIG + m.backdrop_path : (m.poster_path ? BIG + m.poster_path : ""),
      year: (m.release_date || m.first_air_date || "").slice(0, 4),
      vote: m.vote_average || 0
    };
  }

  async function loadDiscover(seen, out) {
    for (let page = 1; page <= 3; page++) {
      const data = await tmdb("/trending/all/week?page=" + page);
      if (!data || !data.results) continue;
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
      const data = await tmdb("/" + p.type + "/" + p.id);
      if (!isClean(data)) continue;
      seen.add(key);
      out.push(toSlide(data, p.type));
    }
  }

  function injectCss() {
    if (document.getElementById("heroCarouselCss")) return;
    const st = document.createElement("style");
    st.id = "heroCarouselCss";
    st.textContent =
      ".nf-hero::before{display:none!important;animation:none!important}" +
      ".nf-hero-layer{position:absolute;inset:0;z-index:0;background-size:cover;background-position:center 20%;" +
      "opacity:0;transition:opacity 900ms ease;transform:none!important;animation:none!important;will-change:opacity}" +
      ".nf-hero-layer.active{opacity:1!important;animation:none!important;transform:none!important}" +
      ".nf-hero-content{transition:none!important;opacity:1!important;transform:none!important;filter:none!important}" +
      ".nf-hero-content.nf-fade-text,.nf-hero-content.nf-fade-text.is-out{opacity:1!important;transform:none!important;filter:none!important;transition:none!important}" +
      ".nf-hero-progress{position:absolute;left:16px;right:16px;bottom:8px;z-index:12;height:3px;background:rgba(255,255,255,.15);border-radius:99px;overflow:hidden}" +
      ".nf-hero-progress>i{display:block;height:100%;width:0%;background:#e50914;border-radius:99px}";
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
    function playCall(s) {
      if (typeof play === "function") play(s.id, s.title, s.type, 1, 1, s.poster);
    }
    const h1 = content.querySelector("h1");
    const p = content.querySelector("p");
    const playBtn = content.querySelector(".nf-btn-play");
    const info = content.querySelector(".nf-btn-info");
    if (h1) h1.textContent = slide.title;
    if (p) p.textContent = (slide.overview || "").slice(0, 180);
    if (playBtn) playBtn.onclick = function () { playCall(slide); };
    if (info) info.onclick = function () {
      if (typeof openDetails === "function") openDetails(slide.id, slide.type);
    };
    const tags = content.querySelector(".nf-hero-tags");
    if (tags) {
      tags.innerHTML = "<span>" + (slide.year || "") + "</span><span>" + (slide.type === "tv" ? "Série" : "Film") + "</span><span>" + (slide.vote ? slide.vote.toFixed(1) : "") + "</span>";
    }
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
    i.style.transition = "width " + SLIDE_MS + "ms linear";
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
    nextLayer.style.backgroundImage = "url('" + slide.backdrop + "')";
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
    try { L.hero.style.setProperty("--hero-bg", "url('" + slide.backdrop + "')"); } catch (e) {}
  }

  function startCarousel() {
    if (timer) clearInterval(timer);
    showSlide(0);
    timer = setInterval(function () { showSlide(idx + 1); }, SLIDE_MS);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (timer) clearInterval(timer); timer = null; }
      else if (!timer && slides.length) { timer = setInterval(function () { showSlide(idx + 1); }, SLIDE_MS); restartProgress(); }
    });
  }

  async function boot() {
    injectCss();
    const seen = new Set();
    const out = [];
    await loadPinned(seen, out);
    await loadDiscover(seen, out);
    slides = out.slice(0, 24);
    if (!slides.length) return;
    ensureLayers();
    startCarousel();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 400); });
  else setTimeout(boot, 400);
})();
