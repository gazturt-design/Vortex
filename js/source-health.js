/**
 * Probe de santé des sources sur un échantillon (pas tout TMDB).
 * Teste les embeds les plus populaires sans ouvrir le player UI.
 */
(function () {
  var SAMPLE = 12;
  var results = [];

  function pickSample() {
    var list = (window.allContent || []).filter(function (m) {
      return m && m.poster_path && m.id;
    });
    if (!list.length) return [];
    var out = [];
    var step = Math.max(1, Math.floor(list.length / SAMPLE));
    for (var i = 0; i < list.length && out.length < SAMPLE; i += step) {
      out.push(list[i]);
    }
    return out;
  }

  function getUrl(source, m) {
    if (typeof window.getPlayerUrl === "function") {
      return window.getPlayerUrl(
        source,
        m.id,
        m.media_type || "movie",
        1,
        1
      );
    }
    return null;
  }

  function headCheck(url) {
    return new Promise(function (resolve) {
      if (!url) return resolve({ ok: false, reason: "no-url" });
      var done = false;
      var finish = function (ok, reason) {
        if (done) return;
        done = true;
        resolve({ ok: ok, reason: reason || "" });
      };
      var t = setTimeout(function () { finish(false, "timeout"); }, 6000);
      // Image/no-cors favicon style: try fetch no-cors as reachability signal
      fetch(url, { method: "GET", mode: "no-cors", cache: "no-store" })
        .then(function () {
          clearTimeout(t);
          finish(true, "reachable");
        })
        .catch(function () {
          clearTimeout(t);
          finish(false, "blocked");
        });
    });
  }

  async function runProbe() {
    var sources = window.VORTEX_SOURCES || ["vidsrc_to", "vidsrc_me", "2embed", "vidlink"];
    var sample = pickSample();
    if (!sample.length) return;
    results = [];
    for (var i = 0; i < sample.length; i++) {
      var m = sample[i];
      var source = sources[i % sources.length];
      var url = getUrl(source, m);
      var r = await headCheck(url);
      results.push({
        id: m.id,
        title: m.title || m.name,
        type: m.media_type || "movie",
        source: source,
        ok: r.ok,
        reason: r.reason,
      });
      await new Promise(function (res) { setTimeout(res, 120); });
    }
    try {
      sessionStorage.setItem("vx_source_health", JSON.stringify({
        t: Date.now(),
        results: results,
      }));
    } catch (e) {}
    var okN = results.filter(function (x) { return x.ok; }).length;
    console.info(
      "[Vortex] Source health: " + okN + "/" + results.length +
      " ok on sample (not full catalog)"
    );
    window.VORTEX_SOURCE_HEALTH = results;
  }

  function boot() {
    if (!(window.allContent && window.allContent.length > 20)) {
      setTimeout(boot, 2000);
      return;
    }
    // Delay so UI stays smooth
    setTimeout(runProbe, 8000);
  }

  document.addEventListener("vortex:catalog-ready", function () {
    setTimeout(runProbe, 5000);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(boot, 5000);
    });
  } else setTimeout(boot, 5000);

  window.vortexProbeSources = runProbe;
})();
