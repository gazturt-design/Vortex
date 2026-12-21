/**
 * Player UX propre style Netflix
 * - Header minimal : titre + source + croix à droite
 * - Double-tap gauche/droite = -10s / +10s (feedback fort)
 * - Long press = vitesse
 * - Moins de boutons, plus clair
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
  let hideChromeTimer = null;

  function toast(msg) {
    if (typeof window.vxToast === "function") window.vxToast(msg, 1800);
  }

  function injectStyles() {
    if (document.getElementById("vx-player-ux-css")) return;
    const st = document.createElement("style");
    st.id = "vx-player-ux-css";
    st.textContent =
      /* Header minimal */
      ".player-overlay .player-header{" +
      "display:flex;align-items:center;gap:10px;padding:10px 12px;" +
      "background:linear-gradient(to bottom,rgba(0,0,0,.85),rgba(0,0,0,.4));" +
      "position:absolute;top:0;left:0;right:0;z-index:20;" +
      "transition:opacity .3s,transform .3s}" +
      ".player-overlay.vx-chrome-hidden .player-header{opacity:0;transform:translateY(-8px);pointer-events:none}" +
      ".player-title{flex:1;min-width:0;font-weight:600;font-size:.85rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff}" +
      ".player-source-select{" +
      "background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.15);" +
      "padding:6px 10px;border-radius:8px;font-size:.72rem;max-width:150px;min-height:36px}" +
      /* Croix seule, bien à droite */
      ".player-btn.vx-close-btn{" +
      "margin-left:auto;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.2);" +
      "width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;" +
      "font-size:1.2rem;font-weight:700;color:#fff;flex-shrink:0}" +
      ".player-btn.vx-close-btn:hover{background:rgba(229,9,20,.8);border-color:#e50914}" +
      /* Cache les boutons en trop (FS, next ep, skip, etc.) */
      ".player-header .player-btn:not(.vx-close-btn)," +
      ".player-header .vx-next-ep," +
      ".player-header #vxNextEpBtn," +
      ".player-header [data-skip]," +
      ".player-header .vx-skip-btn{display:none!important}" +
      /* Zone gestes */
      "#vxGestureZone{position:absolute;inset:0;z-index:15;touch-action:manipulation}" +
      /* Feedback Netflix-like */
      "#vxSeekFeedback{" +
      "position:absolute;top:50%;z-index:18;transform:translateY(-50%) scale(.85);" +
      "background:rgba(0,0,0,.55);color:#fff;font-size:28px;font-weight:800;" +
      "width:90px;height:90px;border-radius:50%;display:flex;align-items:center;justify-content:center;" +
      "opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;backdrop-filter:blur(4px)}" +
      "#vxSeekFeedback.left{left:18%}" +
      "#vxSeekFeedback.right{right:18%;left:auto}" +
      "#vxSeekFeedback.show{opacity:1;transform:translateY(-50%) scale(1)}" +
      "#vxSpeedBadge{" +
      "position:absolute;top:70px;left:50%;transform:translateX(-50%);z-index:19;" +
      "background:#e50914;color:#fff;padding:6px 14px;border-radius:8px;font-weight:800;" +
      "font-size:14px;opacity:0;pointer-events:none;transition:opacity .2s}" +
      "#vxSpeedBadge.show{opacity:1}" +
      "#vxSourceInfo{" +
      "position:absolute;bottom:16px;left:50%;transform:translateX(-50%);z-index:16;" +
      "background:rgba(0,0,0,.6);color:rgba(255,255,255,.85);font-size:11px;" +
      "padding:4px 12px;border-radius:999px;backdrop-filter:blur(6px);" +
      "opacity:0;transition:opacity .3s;pointer-events:none}" +
      ".player-overlay:not(.vx-chrome-hidden) #vxSourceInfo{opacity:1}" +
      /* iframe full */
      "#playerFrame{position:absolute;inset:0;width:100%;height:100%;border:0;z-index:1}" +
      ".player-overlay > div[style*='position:relative']{flex:1;position:relative!important}";
    document.head.appendChild(st);
  }

  function rebuildHeader() {
    const header = document.querySelector(".player-header");
    if (!header) return;

    // Garde titre + select, force croix à droite, vire le reste
    let title = header.querySelector(".player-title");
    let sel = header.querySelector("#playerSource");
    if (!title) {
      title = document.createElement("div");
      title.className = "player-title";
      title.id = "playerTitle";
      title.textContent = "Lecture…";
    }
    if (!sel) sel = document.getElementById("playerSource");

    // Vide et reconstruit propre
    header.innerHTML = "";
    header.appendChild(title);
    if (sel) header.appendChild(sel);

    const close = document.createElement("button");
    close.type = "button";
    close.className = "player-btn vx-close-btn";
    close.title = "Fermer";
    close.setAttribute("aria-label", "Fermer");
    close.textContent = "×";
    close.onclick = () => {
      if (typeof window.closePlayer === "function") window.closePlayer();
    };
    header.appendChild(close);
  }

  function ensureLayers() {
    const overlay = document.getElementById("playerOverlay");
    if (!overlay) return;

    let wrap = overlay.querySelector("[style*='position:relative']");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.style.cssText = "position:relative;flex:1;display:flex;flex-direction:column";
      const frame = document.getElementById("playerFrame");
      if (frame) wrap.appendChild(frame);
      overlay.appendChild(wrap);
    }

    if (!document.getElementById("vxGestureZone")) {
      const zone = document.createElement("div");
      zone.id = "vxGestureZone";
      wrap.appendChild(zone);
      wireGestures(zone);
    }

    if (!document.getElementById("vxSeekFeedback")) {
      const fb = document.createElement("div");
      fb.id = "vxSeekFeedback";
      wrap.appendChild(fb);
    }

    if (!document.getElementById("vxSpeedBadge")) {
      const b = document.createElement("div");
      b.id = "vxSpeedBadge";
      b.textContent = "1.5x";
      wrap.appendChild(b);
    }

    if (!document.getElementById("vxSourceInfo")) {
      const info = document.createElement("div");
      info.id = "vxSourceInfo";
      info.textContent = "—";
      wrap.appendChild(info);
    }
  }

  function showSeek(side, text) {
    const el = document.getElementById("vxSeekFeedback");
    if (!el) return;
    el.className = "";
    el.classList.add(side);
    el.textContent = text;
    // force reflow
    void el.offsetWidth;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 650);
  }

  function setSpeed(v) {
    speed = v;
    const b = document.getElementById("vxSpeedBadge");
    if (b) {
      b.textContent = v + "x";
      b.classList.add("show");
      clearTimeout(b._t);
      b._t = setTimeout(() => b.classList.remove("show"), 1200);
    }
    try { localStorage.setItem("vx_speed", String(v)); } catch {}
  }

  function showChrome() {
    const ov = document.getElementById("playerOverlay");
    if (!ov) return;
    ov.classList.remove("vx-chrome-hidden");
    clearTimeout(hideChromeTimer);
    hideChromeTimer = setTimeout(() => {
      ov.classList.add("vx-chrome-hidden");
    }, 3200);
  }

  function wireGestures(zone) {
    // Double-tap Netflix style
    zone.addEventListener(
      "pointerup",
      (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        const now = Date.now();
        const rect = zone.getBoundingClientRect();
        const x = (e.clientX || 0) - rect.left;
        const w = rect.width || 1;

        showChrome();

        if (now - lastTap < 300 && Math.abs(x - lastTapX) < 100) {
          // double tap
          if (x < w * 0.42) {
            showSeek("left", "⏪");
            // feedback fort, style Netflix
            toast("−10 s");
          } else if (x > w * 0.58) {
            showSeek("right", "⏩");
            toast("+10 s");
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
    const startPress = () => {
      longPressTimer = setTimeout(() => {
        if (speed === 1) setSpeed(1.5);
        else if (speed === 1.5) setSpeed(2);
        else setSpeed(1);
      }, 500);
    };
    const endPress = () => {
      if (longPressTimer) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
    };
    zone.addEventListener("pointerdown", startPress);
    zone.addEventListener("pointerup", endPress);
    zone.addEventListener("pointercancel", endPress);
    zone.addEventListener("pointerleave", endPress);
  }

  function updateSourceInfo(source, extra) {
    const el = document.getElementById("vxSourceInfo");
    if (!el) return;
    const label = LABELS[source] || source;
    const q = QUALITY_HINT[source] || "";
    el.textContent = label + (q ? " · " + q : "") + (extra ? " · " + extra : "");
  }

  function enrichSelect() {
    const sel = document.getElementById("playerSource");
    if (!sel) return;
    [...sel.options].forEach((o) => {
      const q = QUALITY_HINT[o.value];
      const base = LABELS[o.value] || o.value;
      o.textContent = q ? base + " · " + q : base;
    });
  }

  function patch() {
    injectStyles();
    rebuildHeader();
    ensureLayers();
    enrichSelect();
    showChrome();

    const origLoad = window.loadCurrentSource;
    if (typeof origLoad === "function" && !origLoad._vxClean) {
      const wrapped = function () {
        const r = origLoad.apply(this, arguments);
        const sel = document.getElementById("playerSource");
        const source = sel ? sel.value : "";
        updateSourceInfo(source, "…");
        showChrome();
        setTimeout(() => {
          updateSourceInfo(source, "");
          if (typeof window.vxRememberSource === "function") {
            window.vxRememberSource(source, LABELS[source] || source);
          }
        }, 2200);
        return r;
      };
      wrapped._vxClean = true;
      window.loadCurrentSource = wrapped;
    }

    const origTry = window.tryNextSource;
    if (typeof origTry === "function" && !origTry._vxClean) {
      const wrapped = function () {
        toast("Source HS → suivante");
        return origTry.apply(this, arguments);
      };
      wrapped._vxClean = true;
      window.tryNextSource = wrapped;
    }

    const origChange = window.changeSource;
    if (typeof origChange === "function" && !origChange._vxClean) {
      const wrapped = function () {
        const sel = document.getElementById("playerSource");
        const source = sel ? sel.value : "";
        updateSourceInfo(source, "switch");
        showChrome();
        const r = origChange.apply(this, arguments);
        setTimeout(() => {
          updateSourceInfo(source, "");
          if (typeof window.vxRememberSource === "function") {
            window.vxRememberSource(source, LABELS[source] || source);
          }
        }, 1600);
        return r;
      };
      wrapped._vxClean = true;
      window.changeSource = wrapped;
    }

    // re-hide extra buttons periodically (autres scripts les rajoutent)
    setInterval(() => {
      document.querySelectorAll(
        ".player-header .player-btn:not(.vx-close-btn), .player-header .vx-next-ep, .player-header #vxNextEpBtn"
      ).forEach((el) => {
        el.style.display = "none";
      });
    }, 1500);

    return true;
  }

  function boot() {
    if (document.getElementById("playerOverlay")) {
      patch();
      return;
    }
    setTimeout(boot, 300);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 80));
  } else setTimeout(boot, 80);
  setTimeout(boot, 600);
  setTimeout(boot, 1800);
})();
