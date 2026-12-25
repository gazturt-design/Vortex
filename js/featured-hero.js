/** Intelligent hero: swipe, adaptive text, richer indicators, mobile-tight */
(function () {
  var KEY = "1f54bd990f1cdfb230adb312546d765d";
  var IMG = "https://image.tmdb.org/t/p/w1280";
  var SLIDE_MS = 10000;
  var PREVIEW_AFTER = 2800;
  var slides = [];
  var idx = 0;
  var layers = [];
  var timer = null;
  var previewTimer = null;
  var current = null;
  var touchStartX = 0;

  function isTouch() {
    return window.matchMedia("(hover: none), (max-width: 820px)").matches;
  }

  function tmdb(path) {
    return fetch(
      "https://api.themoviedb.org/3" + path + (path.indexOf("?") >= 0 ? "&" : "?") + "api_key=" + KEY + "&language=fr-FR"
    ).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  function isClean(m) {
    if (!m || m.adult || !m.backdrop_path) return false;
    if (m.original_language === "ja" && m.genre_ids && m.genre_ids.indexOf(16) >= 0) return false;
    return true;
  }

  function toSlide(m, forceType) {
    return {
      id: m.id,
      title: m.title || m.name || "",
      overview: (m.overview || "").slice(0, isTouch() ? 90 : 140),
      backdrop: IMG + m.backdrop_path,
      poster: m.poster_path || "",
      type: forceType || m.media_type || (m.first_air_date ? "tv" : "movie"),
      year: (m.release_date || m.first_air_date || "").slice(0, 4),
      vote: m.vote_average ? Math.round(m.vote_average * 10) + "%" : ""
    };
  }

  function injectCss() {
    if (document.getElementById("vxHeroCss")) return;
    var s = document.createElement("style");
    s.id = "vxHeroCss";
    s.textContent = `
      .nf-hero{position:relative;overflow:hidden;isolation:isolate;min-height:64vh;max-height:86vh;touch-action:pan-y}
      .nf-hero-layer{position:absolute;inset:0;background-size:cover;background-position:center 22%;
        opacity:0;transform:scale(1.04);transition:opacity 1s cubic-bezier(.4,0,.2,1),transform 10s linear;
        will-change:opacity,transform;z-index:0;pointer-events:none}
      .nf-hero-layer.active{opacity:1!important;transform:scale(1);z-index:1}
      .nf-hero-layer.ken{transform:scale(1.07)}
      .nf-hero-preview{position:absolute;inset:0;z-index:1;opacity:0;pointer-events:none;
        transition:opacity .75s ease;overflow:hidden;background:#000}
      .nf-hero-preview.show{opacity:.85}
      .nf-hero-preview iframe{position:absolute;inset:-4% -4%;width:108%;height:108%;border:0;
        pointer-events:none;filter:brightness(.66) contrast(1.02)}
      .nf-hero-veil{position:absolute;inset:0;z-index:2;pointer-events:none;
        background:linear-gradient(90deg,rgba(0,0,0,.9) 0%,rgba(0,0,0,.46) 34%,rgba(0,0,0,.14) 64%,transparent 100%),
        linear-gradient(0deg,#141414 0%,transparent 28%,transparent 58%,rgba(0,0,0,.4) 100%)}
      .nf-hero-content{position:relative;z-index:4;padding:0 5% 12%}
      .nf-hero-content h1{font-size:clamp(1.6rem,4vw,2.8rem);line-height:1.03;margin:0 0 .4rem;max-width:66%}
      .nf-hero-content p{font-size:clamp(.8rem,1.4vw,.98rem);line-height:1.36;max-width:48%;margin:.3rem 0 .8rem;color:#ddd}
      .nf-hero-meta{opacity:.86;font-size:.8rem;margin:.2rem 0 .6rem;color:#ccc;font-weight:600}
      .nf-hero-progress{position:absolute;left:16px;right:16px;bottom:12px;height:3px;
        background:rgba(255,255,255,.15);border-radius:2px;z-index:5;overflow:hidden}
      .nf-hero-progress > i{display:block;height:100%;width:0;background:#e50914;border-radius:2px}
      .nf-hero-dots{position:absolute;right:16px;bottom:20px;z-index:5;display:flex;gap:5px}
      .nf-hero-dots b{width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.35);display:block;transition:all .2s}
      .nf-hero-dots b.on{background:#e50914;transform:scale(1.3)}
      @media (max-width:820px){
        .nf-hero{min-height:52vh;max-height:68vh}
        .nf-hero-layer{background-position:center 14%}
        .nf-hero-veil{background:linear-gradient(0deg,#141414 0%,transparent 22%,transparent 48%,rgba(0,0,0,.5) 100%),
          linear-gradient(90deg,rgba(0,0,0,.8) 0%,transparent 68%)}
        .nf-hero-content{padding:0 14px 16%}
        .nf-hero-content h1{font-size:1.4rem;max-width:96%;line-height:1.05}
        .nf-hero-content p{font-size:.72rem;max-width:92%;line-height:1.3;margin:.25rem 0 .6rem}
        .nf-hero-meta{font-size:.72rem}
        .nf-hero-dots{bottom:10px;right:8px}
        .nf-buttons{gap:8px}
        .nf-btn{padding:8px 14px;font-size:.85rem}
      }
      @media (max-width:480px){
        .nf-hero{min-height:48vh;max-height:62vh}
        .nf-hero-content h1{font-size:1.25rem}
        .nf-hero-content p{font-size:.68rem}
      }
    `;
    document.head.appendChild(s);
  }

  function ensureLayers() {
    var hero = document.querySelector(".nf-hero");
    if (!hero) return false;
    hero.style.backgroundImage = "none";
    if (!hero.querySelector(".nf-hero-layer")) {
      for (var i = 0; i < 2; i++) {
        var l = document.createElement("div");
        l.className = "nf-hero-layer" + (i === 0 ? " active" : "");
        hero.insertBefore(l, hero.firstChild);
      }
    }
    if (!hero.querySelector(".nf-hero-veil")) {
      var v = document.createElement("div");
      v.className = "nf-hero-veil";
      hero.appendChild(v);
    }
    if (!hero.querySelector(".nf-hero-preview")) {
      var pv = document.createElement("div");
      pv.className = "nf-hero-preview";
      pv.id = "vxHeroPreview";
      pv.innerHTML = '<iframe id="vxHeroPreviewFrame" title="preview" allow="autoplay; encrypted-media" tabindex="-1"></iframe>';
      hero.appendChild(pv);
    }
    if (!hero.querySelector(".nf-hero-progress")) {
      var prog = document.createElement("div");
      prog.className = "nf-hero-progress";
      prog.innerHTML = "<i></i>";
      hero.appendChild(prog);
    }
    if (!hero.querySelector(".nf-hero-dots")) {
      var dots = document.createElement("div");
      dots.className = "nf-hero-dots";
      dots.id = "vxHeroDots";
      hero.appendChild(dots);
    }
    layers = [].slice.call(hero.querySelectorAll(".nf-hero-layer"));
    return layers.length >= 2;
  }

  function wireSwipe() {
    var hero = document.querySelector(".nf-hero");
    if (!hero || hero.__vxSwipe) return;
    hero.__vxSwipe = true;
    hero.addEventListener("touchstart", function (e) {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    hero.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) showSlide(idx + 1);
        else showSlide(idx - 1);
        if (timer) clearInterval(timer);
        timer = setInterval(tick, SLIDE_MS);
      }
    }, { passive: true });
  }

  function restartProgress() {
    var bar = document.querySelector(".nf-hero-progress > i");
    if (!bar) return;
    bar.style.transition = "none";
    bar.style.width = "0%";
    void bar.offsetWidth;
    bar.style.transition = "width " + SLIDE_MS + "ms linear";
    bar.style.width = "100%";
  }

  function updateDots() {
    var host = document.getElementById("vxHeroDots");
    if (!host || !slides.length) return;
    var html = "";
    var max = Math.min(slides.length, 7);
    for (var i = 0; i < max; i++) {
      html += "<b class="" + (i === idx % max ? "on" : "") + "></b>";
    }
    host.innerHTML = html;
  }

  function stopPreview() {
    if (previewTimer) { clearTimeout(previewTimer); previewTimer = null; }
    var box = document.getElementById("vxHeroPreview");
    var frame = document.getElementById("vxHeroPreviewFrame");
    if (box) box.classList.remove("show");
    if (frame) { try { frame.src = "about:blank"; } catch (e) {} }
  }

  function previewUrl(s) {
    if (s.type === "tv") return "https://peachify.net/tv/" + s.id + "/1/1";
    return "https://peachify.net/movie/" + s.id;
  }

  function startPreview(s) {
    stopPreview();
    if (isTouch() && window.innerWidth < 540) return;
    previewTimer = setTimeout(function () {
      if (!current || current.id !== s.id) return;
      var box = document.getElementById("vxHeroPreview");
      var frame = document.getElementById("vxHeroPreviewFrame");
      if (!box || !frame) return;
      frame.src = previewUrl(s);
      setTimeout(function () {
        if (current && current.id === s.id) box.classList.add("show");
      }, 480);
    }, PREVIEW_AFTER);
  }

  function bindButtons(s) {
    var content = document.querySelector(".nf-hero-content");
    if (!content) return;
    var playBtn = content.querySelector(".nf-btn-play");
    if (playBtn) {
      playBtn.onclick = function (e) {
        e && e.preventDefault();
        stopPreview();
        if (typeof window.play === "function") window.play(s.id, s.title, s.type, 1, 1, s.poster);
      };
    }
    var infoBtn = content.querySelector(".nf-btn-info");
    if (infoBtn) {
      infoBtn.onclick = function (e) {
        e && e.preventDefault();
        stopPreview();
        if (typeof window.openDetails === "function") window.openDetails(s.id, s.type);
      };
    }
  }

  function showSlide(n) {
    if (!slides.length || layers.length < 2) return;
    idx = ((n % slides.length) + slides.length) % slides.length;
    var s = slides[idx];
    current = s;
    stopPreview();

    var activeIdx = 0;
    for (var i = 0; i < layers.length; i++) {
      if (layers[i].classList.contains("active")) activeIdx = i;
    }
    var nextLayer = layers[(activeIdx + 1) % layers.length];
    var prev = layers[activeIdx];

    var img = new Image();
    img.onload = function () {
      nextLayer.style.backgroundImage = "url('" + s.backdrop + "')";
      nextLayer.classList.remove("ken");
      void nextLayer.offsetWidth;
      if (prev) { prev.classList.remove("active"); prev.classList.remove("ken"); }
      nextLayer.classList.add("active");
      requestAnimationFrame(function () { nextLayer.classList.add("ken"); });
    };
    img.onerror = function () {
      nextLayer.style.backgroundImage = "url('" + s.backdrop + "')";
      if (prev) prev.classList.remove("active");
      nextLayer.classList.add("active");
    };
    img.src = s.backdrop;

    var content = document.querySelector(".nf-hero-content");
    if (content) {
      content.classList.add("is-swap");
      setTimeout(function () {
        var h1 = content.querySelector("h1");
        var p = content.querySelector("p");
        var meta = content.querySelector(".nf-hero-meta");
        if (!meta) {
          meta = document.createElement("div");
          meta.className = "nf-hero-meta";
          if (h1 && h1.nextSibling) content.insertBefore(meta, h1.nextSibling);
          else content.appendChild(meta);
        }
        if (h1) h1.textContent = s.title;
        if (p) p.textContent = s.overview || "";
        meta.textContent = [s.year, s.type === "tv" ? "Série" : "Film", s.vote].filter(Boolean).join(" · ");
        content.classList.remove("is-swap");
        bindButtons(s);
      }, 180);
    }

    restartProgress();
    updateDots();
    startPreview(s);
  }

  function tick() { showSlide(idx + 1); }

  function startCarousel() {
    if (!slides.length) return;
    showSlide(0);
    if (timer) clearInterval(timer);
    timer = setInterval(tick, SLIDE_MS);
    wireSwipe();

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (timer) clearInterval(timer);
        timer = null;
        stopPreview();
      } else if (!timer && slides.length) {
        timer = setInterval(tick, SLIDE_MS);
        restartProgress();
        if (current) startPreview(current);
      }
    });

    var obs = new MutationObserver(function () {
      var ov = document.getElementById("playerOverlay");
      if (ov && ov.classList.contains("active")) {
        if (timer) clearInterval(timer);
        timer = null;
        stopPreview();
      } else if (!timer && slides.length && !document.hidden) {
        timer = setInterval(tick, SLIDE_MS);
      }
    });
    var ov = document.getElementById("playerOverlay");
    if (ov) obs.observe(ov, { attributes: true, attributeFilter: ["class"] });
  }

  async function boot() {
    injectCss();
    var tries = 0;
    while (!document.querySelector(".nf-hero") && tries++ < 40) {
      await new Promise(function (r) { setTimeout(r, 150); });
    }
    if (!ensureLayers()) return;

    var seen = {};
    var out = [];
    var pinned = [
      { id: 1396, type: "tv" }, { id: 60625, type: "tv" }, { id: 66732, type: "tv" },
      { id: 100088, type: "tv" }, { id: 94605, type: "tv" }, { id: 200709, type: "tv" },
      { id: 87108, type: "tv" }, { id: 95557, type: "tv" }, { id: 569094, type: "movie" },
      { id: 76600, type: "movie" }
    ];
    for (var i = 0; i < pinned.length; i++) {
      var pin = pinned[i];
      var d = await tmdb("/" + pin.type + "/" + pin.id);
      if (d && isClean(d) && !seen[d.id]) { seen[d.id] = 1; out.push(toSlide(d, pin.type)); }
    }
    var trend = await tmdb("/trending/all/week?page=1");
    if (trend && trend.results) {
      trend.results.forEach(function (m) {
        if (!isClean(m) || seen[m.id]) return;
        seen[m.id] = 1; out.push(toSlide(m));
      });
    }
    var movies = await tmdb("/movie/popular?page=1");
    if (movies && movies.results) {
      movies.results.forEach(function (m) {
        if (!isClean(m) || seen[m.id]) return;
        seen[m.id] = 1; out.push(toSlide(m, "movie"));
      });
    }
    slides = out.slice(0, isTouch() ? 9 : 12);
    if (slides.length) startCarousel();
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 300); });
  else setTimeout(boot, 300);
})();