/** Hero carousel — anim adaptee plateforme */
(function () {
  var SLIDE_MS = 10000;
  var slides = [];
  var idx = 0;
  var timer = null;
  var layers = [];

  function platform() {
    try {
      return localStorage.getItem("vortex_platform") || "desktop";
    } catch (e) {
      return "desktop";
    }
  }

  function isTouch() {
    return window.matchMedia("(max-width:820px)").matches || platform() === "android" || platform() === "ios";
  }

  function tmdb(path) {
    var key = "1f54bd990f1cdfb230adb312546d765d";
    return fetch("https://api.themoviedb.org/3" + path + (path.indexOf("?") >= 0 ? "&" : "?") + "api_key=" + key + "&language=fr-FR")
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .catch(function () {
        return null;
      });
  }

  function isClean(m) {
    if (!m || !m.backdrop_path) return false;
    if (m.adult) return false;
    return true;
  }

  function toSlide(m, type) {
    return {
      id: m.id,
      title: m.title || m.name || "",
      overview: (m.overview || "").slice(0, isTouch() ? 120 : 220),
      type: type || m.media_type || (m.first_air_date ? "tv" : "movie"),
      poster: m.poster_path || "",
      backdrop: "https://image.tmdb.org/t/p/w1280" + m.backdrop_path,
      year: ((m.release_date || m.first_air_date || "") + "").slice(0, 4),
      vote: m.vote_average ? m.vote_average.toFixed(1) : "",
    };
  }

  function injectCss() {
    if (document.getElementById("featuredHeroCss")) return;
    var s = document.createElement("style");
    s.id = "featuredHeroCss";
    var fade = isTouch() ? "600ms" : "900ms";
    s.textContent =
      ".nf-hero{position:relative;overflow:hidden;isolation:isolate}" +
      ".nf-hero-layer{position:absolute;inset:0;background-size:cover;background-position:center top;" +
      "opacity:0;transition:opacity " +
      fade +
      " ease;transform:none!important;animation:none!important;will-change:opacity;z-index:0}" +
      ".nf-hero-layer.active{opacity:1!important}" +
      ".nf-hero-content{position:relative;z-index:2;opacity:1!important;transform:none!important;filter:none!important}" +
      ".nf-hero-progress{position:absolute;left:12px;right:12px;bottom:8px;height:3px;background:rgba(255,255,255,.15);border-radius:2px;z-index:3;overflow:hidden}" +
      ".nf-hero-progress > i{display:block;height:100%;width:0;background:#e50914;border-radius:2px}" +
      "@media (max-width:820px){.nf-hero{min-height:56vh}.nf-hero-content p{-webkit-line-clamp:3;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}}";
    document.head.appendChild(s);
  }

  function ensureLayers() {
    var hero = document.querySelector(".nf-hero");
    if (!hero) return null;
    if (!hero.querySelector(".nf-hero-layer")) {
      for (var i = 0; i < 2; i++) {
        var layer = document.createElement("div");
        layer.className = "nf-hero-layer" + (i === 0 ? " active" : "");
        hero.insertBefore(layer, hero.firstChild);
      }
    }
    if (!hero.querySelector(".nf-hero-progress")) {
      var prog = document.createElement("div");
      prog.className = "nf-hero-progress";
      prog.innerHTML = "<i></i>";
      hero.appendChild(prog);
    }
    layers = [].slice.call(hero.querySelectorAll(".nf-hero-layer"));
    return hero;
  }

  function setContent(slide) {
    var content = document.querySelector(".nf-hero-content");
    if (!content || !slide) return;
    var h1 = content.querySelector("h1");
    var p = content.querySelector("p");
    var badge = content.querySelector(".nf-hero-badge");
    if (badge) badge.textContent = "EN VEDETTE";
    if (h1) h1.textContent = slide.title;
    if (p) p.textContent = slide.overview || "";
    var playBtn = content.querySelector(".nf-btn-play");
    var info = content.querySelector(".nf-btn-info");
    if (playBtn) {
      playBtn.onclick = function () {
        if (typeof play === "function") play(slide.id, slide.title, slide.type, 1, 1, slide.poster);
      };
    }
    if (info) {
      info.onclick = function () {
        if (typeof openDetails === "function") openDetails(slide.id, slide.type);
      };
    }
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

  function showSlide(i) {
    if (!slides.length || !layers.length) return;
    idx = ((i % slides.length) + slides.length) % slides.length;
    var slide = slides[idx];
    var nextLayer = layers[(idx + 1) % layers.length];
    var active = layers[idx % layers.length];
    // double buffer: paint next then swap
    nextLayer.style.backgroundImage = "url('" + slide.backdrop + "')";
    layers.forEach(function (l) {
      l.classList.remove("active");
    });
    requestAnimationFrame(function () {
      nextLayer.classList.add("active");
      // keep one layer as active reference
      layers[0] = nextLayer;
      layers[1] = active;
      setContent(slide);
      restartProgress();
    });
  }

  function startCarousel() {
    if (timer) clearInterval(timer);
    // mobile: slower, calmer
    SLIDE_MS = isTouch() ? 12000 : 9000;
    if (platform() === "tv") SLIDE_MS = 14000;
    showSlide(0);
    timer = setInterval(function () {
      showSlide(idx + 1);
    }, SLIDE_MS);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (timer) clearInterval(timer);
        timer = null;
      } else if (!timer && slides.length) {
        timer = setInterval(function () {
          showSlide(idx + 1);
        }, SLIDE_MS);
        restartProgress();
      }
    });
  }

  async function boot() {
    injectCss();
    if (!ensureLayers()) return;
    var seen = {};
    var out = [];
    var pinned = [1396, 60625, 66732, 100088, 94605, 200709];
    for (var i = 0; i < pinned.length; i++) {
      var d = await tmdb("/tv/" + pinned[i]);
      if (d && isClean(d) && !seen[d.id]) {
        seen[d.id] = 1;
        out.push(toSlide(d, "tv"));
      }
    }
    var trend = await tmdb("/trending/all/week?page=1");
    if (trend && trend.results) {
      trend.results.forEach(function (m) {
        if (!isClean(m) || seen[m.id]) return;
        seen[m.id] = 1;
        out.push(toSlide(m));
      });
    }
    slides = out.slice(0, isTouch() ? 8 : 12);
    if (slides.length) startCarousel();
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(boot, 500);
    });
  else setTimeout(boot, 500);
})();
