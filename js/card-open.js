/** Stamp data-id on every card + openDetails on click with cinematic delay */
(function () {
  function typeOf(m) {
    if (!m) return "movie";
    if (m.media_type) return m.media_type === "tv" ? "tv" : "movie";
    if (m.first_air_date) return "tv";
    return "movie";
  }

  function wrapCreate() {
    if (typeof window.createPortraitCard === "function" && !window.createPortraitCard.__vxStamp) {
      var o = window.createPortraitCard;
      window.createPortraitCard = function (m, isAnime) {
        var el = o.apply(this, arguments);
        try {
          var id = m && m.id;
          var t = isAnime ? "tv" : typeOf(m);
          if (el && id) {
            el.setAttribute("data-id", String(id));
            el.setAttribute("data-type", t);
            el.setAttribute("data-title", m.title || m.name || "");
            // replace direct play with details open
            el.onclick = function (e) {
              if (e) {
                e.preventDefault();
                e.stopPropagation();
              }
              el.classList.add("vx-cine-press");
              var veil = document.getElementById("vxCineVeil");
              if (veil) veil.classList.add("on");
              setTimeout(function () {
                el.classList.remove("vx-cine-press");
                if (veil) veil.classList.remove("on");
                if (typeof window.openDetails === "function") {
                  window.openDetails(Number(id), t);
                } else if (typeof window.play === "function") {
                  window.play(id, m.title || m.name, t, 1, 1, m.poster_path || "");
                }
              }, 160);
            };
          }
        } catch (err) {}
        return el;
      };
      window.createPortraitCard.__vxStamp = true;
    }

    if (typeof window.createTopCard === "function" && !window.createTopCard.__vxStamp) {
      var ot = window.createTopCard;
      window.createTopCard = function (m, rank) {
        var el = ot.apply(this, arguments);
        try {
          if (el && m && m.id) {
            el.setAttribute("data-id", String(m.id));
            el.setAttribute("data-type", typeOf(m));
            el.onclick = function (e) {
              if (e) {
                e.preventDefault();
                e.stopPropagation();
              }
              el.classList.add("vx-cine-press");
              setTimeout(function () {
                el.classList.remove("vx-cine-press");
                if (typeof window.openDetails === "function") {
                  window.openDetails(Number(m.id), typeOf(m));
                }
              }, 160);
            };
          }
        } catch (err) {}
        return el;
      };
      window.createTopCard.__vxStamp = true;
    }

    if (typeof window.createWideCard === "function" && !window.createWideCard.__vxStamp) {
      var ow = window.createWideCard;
      window.createWideCard = function (m, progress) {
        var el = ow.apply(this, arguments);
        try {
          if (el && m && m.id) {
            el.setAttribute("data-id", String(m.id));
            el.setAttribute("data-type", m.media_type || m.type || "movie");
            el.setAttribute("data-direct-play", "1"); // continue watching = play direct
          }
        } catch (err) {}
        return el;
      };
      window.createWideCard.__vxStamp = true;
    }
  }

  function boot() {
    wrapCreate();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 200);
  setTimeout(boot, 1000);
  setTimeout(boot, 2500);
})();
