/**
 * Vortex Player — embed style vidsrc
 * URLs:
 *   /embed/movie/{tmdbId}
 *   /embed/tv/{tmdbId}/{season}/{episode}
 */
(function () {
  var path = location.pathname.replace(/\/+$/, "");
  var parts = path.split("/").filter(Boolean);
  // [embed, movie, id] or [embed, tv, id, s, e]
  var type = "movie";
  var id = "";
  var season = 1;
  var episode = 1;

  if (parts[0] === "embed") {
    if (parts[1] === "movie" && parts[2]) {
      type = "movie";
      id = parts[2];
    } else if (parts[1] === "tv" && parts[2]) {
      type = "tv";
      id = parts[2];
      season = parseInt(parts[3], 10) || 1;
      episode = parseInt(parts[4], 10) || 1;
    }
  }

  // fallback query string
  var q = new URLSearchParams(location.search);
  if (!id && q.get("id")) {
    id = q.get("id");
    type = q.get("type") || type;
    season = parseInt(q.get("s") || q.get("season") || "1", 10) || 1;
    episode = parseInt(q.get("e") || q.get("episode") || "1", 10) || 1;
  }

  var frame = document.getElementById("frame");
  var servers = document.getElementById("servers");
  var meta = document.getElementById("meta");
  var loader = document.getElementById("loader");
  var loadText = document.getElementById("loadText");
  var errBox = document.getElementById("error");
  var payload = null;
  var idx = 0;
  var gen = 0;
  var loaded = false;
  var timer = null;
  var uiTimer = null;

  function showUi() {
    document.body.classList.add("show-ui");
    clearTimeout(uiTimer);
    uiTimer = setTimeout(function () {
      document.body.classList.remove("show-ui");
    }, 3500);
  }

  document.addEventListener("mousemove", showUi);
  document.addEventListener("touchstart", showUi, { passive: true });
  showUi();

  function setLoad(t) {
    loader.classList.remove("hide");
    errBox.classList.remove("show");
    if (t) loadText.textContent = t;
  }
  function hideLoad() {
    loader.classList.add("hide");
  }

  function sourceUrls(tmdbId, media, s, e) {
    tmdbId = String(tmdbId);
    s = s || 1;
    e = e || 1;
    // Same pattern as vidsrc multi-server embeds
    return [
      {
        id: "v1",
        label: "Server 1",
        movie: "https://vidsrc.cc/v2/embed/movie/" + tmdbId,
        tv: "https://vidsrc.cc/v2/embed/tv/" + tmdbId + "/" + s + "/" + e,
      },
      {
        id: "v2",
        label: "Server 2",
        movie: "https://vidsrc.me/embed/movie?tmdb=" + tmdbId,
        tv: "https://vidsrc.me/embed/tv?tmdb=" + tmdbId + "&season=" + s + "&episode=" + e,
      },
      {
        id: "v3",
        label: "Server 3",
        movie: "https://vidsrc.to/embed/movie/" + tmdbId,
        tv: "https://vidsrc.to/embed/tv/" + tmdbId + "/" + s + "/" + e,
      },
      {
        id: "v4",
        label: "Server 4",
        movie: "https://vidsrc.pm/embed/movie/" + tmdbId,
        tv: "https://vidsrc.pm/embed/tv/" + tmdbId + "/" + s + "/" + e,
      },
      {
        id: "v5",
        label: "Server 5",
        movie: "https://www.2embed.cc/embed/" + tmdbId,
        tv: "https://www.2embed.cc/embedtv/" + tmdbId + "?s=" + s + "&e=" + e,
      },
      {
        id: "v6",
        label: "Server 6",
        movie: "https://vidlink.pro/movie/" + tmdbId,
        tv: "https://vidlink.pro/tv/" + tmdbId + "/" + s + "/" + e,
      },
      {
        id: "v7",
        label: "Server 7",
        movie: "https://player.autoembed.cc/embed/movie/" + tmdbId,
        tv: "https://player.autoembed.cc/embed/tv/" + tmdbId + "/" + s + "/" + e,
      },
      {
        id: "v8",
        label: "Server 8",
        movie: "https://embed.su/embed/movie/" + tmdbId,
        tv: "https://embed.su/embed/tv/" + tmdbId + "/" + s + "/" + e,
      },
      {
        id: "v9",
        label: "Server 9",
        movie: "https://multiembed.mov/directstream.php?video_id=" + tmdbId + "&tmdb=1",
        tv: "https://multiembed.mov/directstream.php?video_id=" + tmdbId + "&tmdb=1&s=" + s + "&e=" + e,
      },
      {
        id: "v10",
        label: "Server 10",
        movie: "https://vidjoy.pro/embed/movie/" + tmdbId,
        tv: "https://vidjoy.pro/embed/tv/" + tmdbId + "/" + s + "/" + e,
      },
    ].map(function (x) {
      return {
        id: x.id,
        label: x.label,
        url: media === "tv" ? x.tv : x.movie,
      };
    });
  }

  function proxied(url) {
    var enc;
    try {
      enc = "b64." + btoa(unescape(encodeURIComponent(url)));
    } catch (e) {
      enc = url;
    }
    return "/api/watch?mode=fetch&u=" + encodeURIComponent(enc);
  }

  function loadIdx(i, reason) {
    if (!payload || !payload.length) return;
    idx = ((i % payload.length) + payload.length) % payload.length;
    var s = payload[idx];
    servers.selectedIndex = idx;
    meta.textContent =
      (type === "tv" ? "S" + season + "E" + episode + " · " : "") +
      s.label +
      (reason ? " · " + reason : "");
    loaded = false;
    var g = ++gen;
    setLoad("Server " + (idx + 1) + "…");
    if (timer) clearTimeout(timer);
    frame.src = proxied(s.url);
    timer = setTimeout(function () {
      if (g !== gen || loaded) return;
      loadIdx(idx + 1, "auto");
    }, 12000);
  }

  frame.addEventListener("load", function () {
    if (!frame.src || frame.src.indexOf("about:") === 0) return;
    loaded = true;
    if (timer) clearTimeout(timer);
    hideLoad();
    errBox.classList.remove("show");
  });

  servers.addEventListener("change", function () {
    loadIdx(servers.selectedIndex);
  });
  document.getElementById("btnNext").onclick = function () {
    loadIdx(idx + 1, "manual");
  };
  document.getElementById("errNext").onclick = function () {
    loadIdx(idx + 1, "retry");
  };
  document.getElementById("btnFs").onclick = function () {
    var el = document.documentElement;
    if (!document.fullscreenElement) el.requestFullscreen && el.requestFullscreen();
    else document.exitFullscreen && document.exitFullscreen();
  };

  async function boot() {
    if (!id) {
      setLoad("Invalid embed URL");
      return;
    }
    setLoad("Vortex Player");
    meta.textContent = type === "tv" ? "TV " + id + " S" + season + "E" + episode : "Movie " + id;

    // Prefer backend list if available, else local vidsrc-style list
    try {
      var api =
        "/api/player?id=" +
        encodeURIComponent(id) +
        "&type=" +
        encodeURIComponent(type) +
        "&s=" +
        encodeURIComponent(season) +
        "&e=" +
        encodeURIComponent(episode);
      var r = await fetch(api);
      var data = await r.json();
      if (data && data.ok && data.sources && data.sources.length) {
        payload = data.sources.map(function (s, i) {
          return {
            id: s.id || "s" + i,
            label: s.label || "Server " + (i + 1),
            url: s.raw || s.url,
          };
        }).filter(function (s) { return !!s.url; });
      }
    } catch (e) {}

    if (!payload || !payload.length) {
      payload = sourceUrls(id, type, season, episode);
    }

    servers.innerHTML = "";
    payload.forEach(function (s, i) {
      var o = document.createElement("option");
      o.value = String(i);
      o.textContent = s.label;
      servers.appendChild(o);
    });

    loadIdx(0);
  }

  boot();
})();
