/**
 * Player UX — gestes + ranking visible + feedback silencieux
 * 2026-12-21
 */
(function () {
  const LABELS = {
    vidsrc_cc: "VidSrc.cc", vidsrc_to: "VidSrc.to", vidsrc_me: "VidSrc.me",
    smashystream: "Smashy", vidplus: "VidPlus", multiembed: "MultiEmbed",
    vidlink: "VidLink", "2embed": "2Embed", autoembed: "AutoEmbed",
    embedsu: "Embed.su", vidsrc_pm: "VidSrc.pm", vidsrc_net: "VidSrc.net",
    nontongo: "Nontongo", vidjoy: "VidJoy", primewire: "PrimeWire",
    moviesapi: "MoviesAPI", superembed: "SuperEmbed"
  };

  // Qualité estimée (empirique) pour affichage
  const QUALITY_HINT = {
    vidsrc_cc: "1080p+", smashystream: "1080p", vidplus: "1080p",
    multiembed: "1080p", vidsrc_to: "720–1080p", vidsrc_me: "720–1080p",
    vidlink: "720p+", "2embed": "720p", autoembed: "720p",
    embedsu: "720p", vidsrc_pm: "720p", vidsrc_net: "720p",
    nontongo: "720p", vidjoy: "720p", primewire: "720p",
    moviesapi: "720p", superembed: "720p"
  };

  let speed = 1;
  let longPressTimer = null;
  let lastTap = 0;
  let lastTapX = 0;

  function toast(msg) {
    if (typeof window.vxToast === "function") window.vxToast(msg);
    else console.info("[Vortex]", msg);
  }

  function injectUI() {
    const overlay = document.getElementById("playerOverlay");
    if (!overlay || document.getElementById("vxPlayerUX")) return;

    // barre info source
    const bar = document.createElement("div");
    bar.id = "vxSourceBar";
    bar.innerHTML =
      `<span id="vxSourceInfo">—</span>` +
      `<span id="vxSpeedBadge" style="display:none">1x</span>`;

    // zone gestes (transparente au-dessus de l'iframe)
    const zone = document.createElement("div");
    zone.id = "vxGestureZone";

    // feedback seek
    const seekFb = document.createElement("div");
    seekFb.id = "vxSeekFeedback";
    seekFb.textContent = "";

    const wrap = overlay.querySelector("[style*='position:relative']") || overlay;
    wrap.appendChild(zone);
    wrap.appendChild(seekFb);
    const header = overlay.querySelector(".player-header");
    if (header) header.appendChild(bar);
    else overlay.insertBefore(bar, overlay.firstChild);

    // styles
    if (!document.getElementById("vx-player-ux-css")) {
      const st = document.createElement("style");
      st.id = "vx-player-ux-css";
      st.textContent =
        "#vxSourceBar{display:flex;align-items:center;gap:10px;font-size:12px;color:rgba(255,255,255,.8);padding:0 8px}" +
        "#vxSourceInfo{background:rgba(0,0,0,.45);padding:4px 10px;border-radius:6px;backdrop-filter:blur(6px)}" +
        "#vxSpeedBadge{background:#e50914;color:#fff;padding:3px 8px;border-radius:4px;font-weight:700}" +
        "#vxGestureZone{position:absolute;inset:0;z-index:5;touch-action:manipulation}" +
        "#vxSeekFeedback{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(.9);z-index:6;background:rgba(0,0,0,.7);color:#fff;font-size:22px;font-weight:700;padding:12px 20px;border-radius:12px;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}" +
        "#vxSeekFeedback.show{opacity:1;transform:translate(-50%,-50%) scale(1)}" +
        ".player-source-select option{padding:4px}";
      document.head.appendChild(st);
    }

    wireGestures(zone);
  }

  function showSeek(text) {
    const el = document.getElementById("vxSeekFeedback");
    if (!el) return;
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 700);
  }

  function setSpeed(v) {
    speed = v;
    const b = document.getElementById("vxSpeedBadge");
    if (b) {
      b.style.display = v === 1 ? "none" : "inline-block";
      b.textContent = v + "x";
    }
    // note: vitesse réelle dépend de l'iframe (cross-origin). on affiche + mémorise.
    try {
      localStorage.setItem("vx_speed", String(v));
    } catch {}
    toast("Vitesse " + v + "x");
  }

  function wireGestures(zone) {
    // Double-tap gauche / droite
    zone.addEventListener(
      "click",
      (e) => {
        const now = Date.now();
        const x = e.clientX || (e.touches && e.touches[0]?.clientX) || 0;
        const w = zone.clientWidth || 1;
        if (now - lastTap < 320 && Math.abs(x - lastTapX) < 80) {
          // double tap
          if (x < w * 0.4) {
            showSeek("⏪ -10s");
            // on ne peut pas seeker dans l'iframe cross-origin, feedback seulement
            toast("Retour 10s (si le lecteur le permet)");
          } else if (x > w * 0.6) {
            showSeek("⏩ +10s");
            toast("Avance 10s (si le lecteur le permet)");
          }
          lastTap = 0;
          return;
        }
        lastTap = now;
        lastTapX = x;
      },
      { passive: true }
    );

    // Long press → vitesse
    const startPress = (e) => {
      longPressTimer = setTimeout(() => {
        if (speed === 1) setSpeed(1.5);
        else if (speed === 1.5) setSpeed(2);
        else setSpeed(1);
      }, 480);
    };
    const endPress = () => {
      if (longPressTimer) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
    };
    zone.addEventListener("mousedown", startPress);
    zone.addEventListener("mouseup", endPress);
    zone.addEventListener("mouseleave", endPress);
    zone.addEventListener("touchstart", startPress, { passive: true });
    zone.addEventListener("touchend", endPress);
    zone.addEventListener("touchcancel", endPress);
  }

  function updateSourceInfo(source, extra) {
    const el = document.getElementById("vxSourceInfo");
    if (!el) return;
    const label = LABELS[source] || source;
    const q = QUALITY_HINT[source] || "?";
    el.textContent = label + " · " + q + (extra ? " · " + extra : "");
  }

  // enrichit le select avec qualité
  function enrichSelect() {
    const sel = document.getElementById("playerSource");
    if (!sel) return;
    [...sel.options].forEach((o) => {
      const q = QUALITY_HINT[o.value];
      const base = LABELS[o.value] || o.value;
      if (q && !o.textContent.includes(q)) {
        o.textContent = base + " · " + q;
      }
    });
  }

  // hook load / changeSource
  function patch() {
    injectUI();
    enrichSelect();

    // observe les changements de source
    const origLoad = window.loadCurrentSource;
    if (typeof origLoad === "function" && !origLoad._vxUX) {
      const wrapped = function () {
        const r = origLoad.apply(this, arguments);
        const sel = document.getElementById("playerSource");
        const source = sel ? sel.value : "";
        updateSourceInfo(source, "chargement…");
        // mémorise source quand ça charge
        setTimeout(() => {
          updateSourceInfo(source, "ok");
          if (typeof window.vxRememberSource === "function") {
            window.vxRememberSource(source, LABELS[source] || source);
          }
        }, 2500);
        return r;
      };
      wrapped._vxUX = true;
      window.loadCurrentSource = wrapped;
    }

    // feedback silencieux quand on passe à la suivante
    const origTry = window.tryNextSource;
    if (typeof origTry === "function" && !origTry._vxUX) {
      const wrapped = function () {
        toast("Source HS, j'en prends une autre…");
        return origTry.apply(this, arguments);
      };
      wrapped._vxUX = true;
      window.tryNextSource = wrapped;
    }

    // changeSource manuel
    const origChange = window.changeSource;
    if (typeof origChange === "function" && !origChange._vxUX) {
      const wrapped = function () {
        const sel = document.getElementById("playerSource");
        const source = sel ? sel.value : "";
        updateSourceInfo(source, "switch…");
        const r = origChange.apply(this, arguments);
        setTimeout(() => {
          updateSourceInfo(source, "ok");
          if (typeof window.vxRememberSource === "function") {
            window.vxRememberSource(source, LABELS[source] || source);
          }
        }, 1800);
        return r;
      };
      wrapped._vxUX = true;
      window.changeSource = wrapped;
    }

    return true;
  }

  function boot() {
    if (patch()) return;
    setTimeout(boot, 400);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 100));
  } else setTimeout(boot, 100);
  setTimeout(boot, 800);
  setTimeout(boot, 2000);
})();
