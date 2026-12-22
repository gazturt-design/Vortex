/** Hero carousel — change toutes les 10s, fondu fluide */
(function () {
  var SLIDE_MS = 10000;
  var slides = [];
  var idx = 0;
  var timer = null;
  var layers = [];

  function isTouch() {
    return window.matchMedia("(max-width:820px)").matches;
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
    return !!(m && m.backdrop_path && !m.adult);
  }

  function toSlide(m, type) {
    return {
      id: m.id,
      title: m.title || m.name || "",
      overview: (m.overview || "").slice(0, isTouch() ? 110 : 200),
      type: type || m.media_type || (m.first_air_date ? "tv" : "movie"),
      poster: m.poster_path || "",
      backdrop: "https://image.tmdb.org/t/p/w1280" + m.backdrop_path,
      year: ((m.release_date || m.first_air_date || "") + "").slice(0, 4),
      vote: m.vote_average ? Number(m.vote_average).toFixed(1) : "",
    };
  }

  function injectCss() {
    if (document.getElementById("featuredHeroCss")) return;
    var s = document.createElement("style");
    s.id = "featuredHeroCss";
    var fade = isTouch() ? "700ms" : "1000ms";
    s.textContent =
      ".nf-hero{position:relative;overflow:hidden;isolation:isolate;min-height:" +
      (isTouch() ? "58vh" : "72vh") +
      "}" +
      ".nf-hero-layer{position:absolute;inset:0;background-size:cover;background-position:center top;" +
      "opacity:0;transition:opacity " +
      fade +
      " ease;z-index:0;pointer-events:none}" +
      ".nf-hero-layer.active{opacity:1!important}" +
      ".nf-hero-content{position:relative;z-index:2}" +
      ".nf-hero-meta{opacity:.9;font-size:.8rem;margin:.35rem 0 .6rem;color:#ddd}" +
      ".nf-hero-progress{position:absolute;left:12px;right:12px;bottom:8px;height:3px;background:rgba(255,255,255,.15);border-radius:2px;z-index:3;overflow:hidden}" +
      ".nf-hero-progress > i{display:block;height:100%;width:0;background:#e50914;border-radius:2px;transition:width linear}";
    document.head.appendChild(s);
  }

  function ensureLayers() {
    var hero = document.querySelector(".nf-hero");
    if (!hero) return false;
    if (!hero.querySelector(".nf-hero-layer")) {
      for (var i = 0; i < 2; i++) {
        var l = document.createElement("div");
        l.className = "nf-hero-layer" + (i === 0 ? " active" : "");
        hero.insertBefore(l, hero.firstChild);
      }
    }
    if (!hero.querySelector(".nf-hero-progress")) {
      var prog = document.createElement("div");
      prog.className = "nf-hero-progress";
      prog.innerHTML = "<i></i>";
      hero.appendChild(prog);
    }
    layers = [].slice.call(hero.querySelectorAll(".nf-hero-layer"));
    return layers.length >= 2;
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

  function showSlide(n) {
    if (!slides.length || !layers.length) return;
    idx = ((n % slides.length) + slides.length) % slides.length;
    var s = slides[idx];
    var nextLayer = layers[(layers.findIndex(function (l) {
      return l.classList.contains("active");
    }) + 1) % layers.length];
    var prev = layers.find(function (l) {
      return l.classList.contains("active");
    });
    nextLayer.style.backgroundImage = "url('" + s.backdrop + "')";
    if (prev) prev.classList.remove("active");
    nextLayer.classList.add("active");

    var content = document.querySelector(".nf-hero-content");
    if (content) {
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

      var playBtn = content.querySelector(".nf-btn-play, .nf-buttons .nf-btn");
      if (playBtn) {
        playBtn.onclick = function () {
          if (typeof play === "function") play(s.id, s.title, s.type, 1, 1, s.poster);
        };
      }
      var infoBtn = content.querySelector(".nf-btn-info");
      if (infoBtn) {
        infoBtn.onclick = function () {
          if (typeof openDetails === "function") openDetails(s.id, s.type);
        };
      }
    }
    restartProgress();
  }

  function startCarousel() {
    if (!slides.length) return;
    showSlide(0);
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      // respect setting
      try {
        if (window.vxSettings && window.vxSettings.get && window.vxSettings.get("preview", true) === false) return;
      } catch (e) {}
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
    var pinned = [1396, 60625, 66732, 100088, 94605, 200709, 87108, 95557];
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
    var movies = await tmdb("/movie/popular?page=1");
    if (movies && movies.results) {
      movies.results.forEach(function (m) {
        if (!isClean(m) || seen[m.id]) return;
        seen[m.id] = 1;
        out.push(toSlide(m, "movie"));
      });
    }
    slides = out.slice(0, isTouch() ? 10 : 14);
    if (slides.length) startCarousel();
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(boot, 400);
    });
  else setTimeout(boot, 400);
})();
