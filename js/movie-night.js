/** Movie Night realtime — heartbeats broadcast multi-device */
(function () {
  const CODE_LEN = 6, PULSE_MS = 1200, STALE_MS = 5000;
  let room = null, pulseTimer = null, pruneTimer = null;
  let membersMap = Object.create(null);
  let state = { media: null, playing: false, hostName: "" };
  const pcs = {};

  function username() {
    try {
      if (window.Auth && Auth._user) {
        const u = Auth._user.username || Auth._user.name;
        if (u) { try { localStorage.setItem("vx_mn_name", u); } catch (e) {} return String(u).trim().slice(0, 24); }
      }
    } catch (e) {}
    try {
      const p = window.Profiles && Profiles.getActive && Profiles.getActive();
      if (p && p.name) return String(p.name).trim().slice(0, 24);
    } catch (e) {}
    try { const s = localStorage.getItem("vx_mn_name"); if (s) return s; } catch (e) {}
    return "invit\u00e9";
  }
  function ensureName() {
    let n = username();
    if (n && n !== "invit\u00e9") return n;
    const asked = window.prompt("Ton pseudo pour Movie Night", n || "");
    if (asked && asked.trim()) {
      n = asked.trim().slice(0, 24);
      try { localStorage.setItem("vx_mn_name", n); } catch (e) {}
    }
    return n || "invit\u00e9-" + Math.random().toString(36).slice(2, 5);
  }
  function sb() {
    try {
      if (window.Auth && Auth.client) { const c = Auth.client(); if (c) return c; }
      if (window.VORTEX_CONFIG && window.supabase)
        return window.supabase.createClient(window.VORTEX_CONFIG.SUPABASE_URL, window.VORTEX_CONFIG.SUPABASE_ANON_KEY, { realtime: { params: { eventsPerSecond: 20 } } });
    } catch (e) {}
    return null;
  }
  async function authRealtime(client) {
    try {
      if (window.Auth && Auth._user && Auth._user.access_token) { await client.realtime.setAuth(Auth._user.access_token); return; }
      const { data } = await client.auth.getSession();
      if (data?.session?.access_token) await client.realtime.setAuth(data.session.access_token);
    } catch (e) {}
  }
  function genCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < CODE_LEN; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }
  function escapeHtml(s) {
    return String(s || "").replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">");
  }
  function toast(msg) {
    let t = document.getElementById("mnToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "mnToast";
      t.style.cssText = "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:9900;background:rgba(20,20,22,.95);color:#fff;padding:10px 16px;border-radius:10px;font-size:.85rem;border:1px solid rgba(255,255,255,.12);opacity:0;transition:opacity .3s;max-width:90%";
      document.body.appendChild(t);
    }
    t.textContent = msg; t.style.opacity = "1";
    clearTimeout(t._h); t._h = setTimeout(() => { t.style.opacity = "0"; }, 2800);
  }
  function ensureStyles() {
    if (document.getElementById("mnStyles")) return;
    const st = document.createElement("style");
    st.id = "mnStyles";
    st.textContent = `#mnBtn{background:linear-gradient(135deg,rgba(229,9,20,.9),rgba(120,20,80,.85));color:#fff;border:1px solid rgba(255,255,255,.18);padding:8px 12px;border-radius:999px;font-size:.72rem;font-weight:700;cursor:pointer;display:flex;align-items:center;backdrop-filter:blur(12px);min-height:36px}.mn-overlay{position:fixed;inset:0;z-index:9700;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55);backdrop-filter:blur(18px);padding:16px}.mn-overlay.show{display:flex}.mn-panel{width:min(420px,100%);background:rgba(18,18,20,.92);border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:22px 20px;color:#eee}.mn-title{font-size:1.25rem;font-weight:800;margin:0 0 6px}.mn-sub{color:#999;font-size:.82rem;margin:0 0 16px;line-height:1.4}.mn-label{font-size:.72rem;color:#888;text-transform:uppercase;letter-spacing:.08em;margin:12px 0 6px}.mn-input{width:100%;padding:12px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#fff;font-size:.95rem;outline:none;box-sizing:border-box}.mn-row{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}.mn-btn{flex:1;min-width:120px;padding:12px 14px;border-radius:10px;border:none;font-weight:700;cursor:pointer;font-size:.88rem}.mn-btn-main{background:#e50914;color:#fff}.mn-btn-ghost{background:rgba(255,255,255,.08);color:#ddd;border:1px solid rgba(255,255,255,.12)}.mn-live{position:fixed;top:62px;right:12px;z-index:9600;display:none;background:rgba(16,16,18,.9);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px 12px;min-width:210px;max-width:300px;color:#eee;font-size:.8rem}.mn-live.show{display:block}.mn-members{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.mn-chip{padding:5px 9px;border-radius:999px;background:rgba(255,255,255,.08);font-size:.72rem;border:1px solid rgba(255,255,255,.1)}.mn-chip.host{border-color:rgba(229,9,20,.55);color:#ffb4b4}.mn-chip.me{border-color:rgba(80,180,255,.5);color:#a8d8ff}.mn-live-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.mn-live-actions button{flex:1;min-width:70px;padding:7px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.07);color:#fff;font-size:.7rem;cursor:pointer;font-weight:600}.mn-live-actions button.primary{background:#e50914;border-color:transparent}.mn-status{font-size:.68rem;color:#7a7;margin-top:4px}.mn-status.bad{color:#c77}#mnScreenVideo{position:fixed;inset:0;z-index:9500;background:#000;display:none;object-fit:contain}#mnScreenVideo.show{display:block}.mn-screen-bar{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9510;display:none;gap:8px;padding:10px 14px;border-radius:999px;background:rgba(0,0,0,.75)}.mn-screen-bar.show{display:flex}.mn-screen-bar button{padding:8px 14px;border-radius:999px;border:none;font-weight:700;cursor:pointer;font-size:.8rem;background:#e50914;color:#fff}`;
    document.head.appendChild(st);
  }
  function openModal(html) {
    ensureStyles();
    let ov = document.getElementById("mnOverlay");
    if (!ov) {
      ov = document.createElement("div"); ov.id = "mnOverlay"; ov.className = "mn-overlay"; document.body.appendChild(ov);
      ov.addEventListener("click", (e) => { if (e.target === ov) closeModal(); });
    }
    ov.innerHTML = `<div class="mn-panel">${html}</div>`; ov.classList.add("show");
  }
  function closeModal() { document.getElementById("mnOverlay")?.classList.remove("show"); }
  function showLobby() {
    const name = ensureName();
    openModal(`<h2 class="mn-title">Movie Night</h2><p class="mn-sub">Temps r\u00e9el entre appareils. Pseudo : <strong style="color:#fff">${escapeHtml(name)}</strong></p><div class="mn-row"><button type="button" class="mn-btn mn-btn-main" id="mnCreate">Cr\u00e9er une salle</button><button type="button" class="mn-btn mn-btn-ghost" id="mnJoinBtn">Rejoindre</button></div><div id="mnJoinBox" style="display:none;margin-top:12px"><div class="mn-label">Code</div><input class="mn-input" id="mnCodeIn" maxlength="8" placeholder="A3K9PQ" style="text-transform:uppercase;letter-spacing:.15em;text-align:center;font-weight:700"/><div class="mn-row"><button type="button" class="mn-btn mn-btn-main" id="mnJoinGo">Entrer</button></div></div><p class="mn-sub" style="margin-top:14px;margin-bottom:0">M\u00eame code sur t\u00e9l\u00e9phone et t\u00e9l\u00e9.</p>`);
    document.getElementById("mnCreate")?.addEventListener("click", () => createRoom());
    document.getElementById("mnJoinBtn")?.addEventListener("click", () => { document.getElementById("mnJoinBox").style.display = "block"; document.getElementById("mnCodeIn")?.focus(); });
    document.getElementById("mnJoinGo")?.addEventListener("click", () => {
      const code = (document.getElementById("mnCodeIn")?.value || "").trim().toUpperCase();
      if (code.length < 4) return toast("Code invalide");
      joinRoom(code);
    });
  }
  function memberList() {
    const now = Date.now();
    return Object.values(membersMap).filter((m) => now - m.last < STALE_MS)
      .sort((a, b) => (b.isHost ? 1 : 0) - (a.isHost ? 1 : 0) || a.user.localeCompare(b.user));
  }
  function sendPulse() {
    if (!room?.channel || room.status !== "live") return;
    const me = room.user;
    membersMap[me] = { user: me, isHost: !!room.isHost, last: Date.now() };
    room.channel.send({ type: "broadcast", event: "pulse", payload: { user: me, isHost: !!room.isHost, ts: Date.now(), media: room.isHost ? state.media : null, playing: room.isHost ? state.playing : false } }).catch(() => {});
    renderLive();
  }
  function onPulse(payload) {
    if (!payload || !payload.user) return;
    membersMap[payload.user] = { user: payload.user, isHost: !!payload.isHost, last: Date.now() };
    if (payload.isHost) state.hostName = payload.user;
    if (!room?.isHost && payload.isHost && payload.media && payload.media.id) {
      const prev = state.media && state.media.id;
      state.media = payload.media; state.playing = !!payload.playing;
      if (String(prev) !== String(payload.media.id)) applyMedia(payload.media);
    }
    renderLive();
  }
  function applyMedia(m) {
    if (!m || !m.id || room?.isHost) return;
    try { if (typeof play === "function") play(m.id, m.title || "Movie Night", m.type || "movie", m.season || 1, m.ep || 1, m.poster || ""); } catch (e) {}
  }
  function startPulseLoop() {
    stopPulseLoop(); sendPulse();
    pulseTimer = setInterval(sendPulse, PULSE_MS);
    pruneTimer = setInterval(() => {
      const now = Date.now();
      Object.keys(membersMap).forEach((k) => { if (now - membersMap[k].last > STALE_MS) delete membersMap[k]; });
      renderLive();
    }, 1000);
  }
  function stopPulseLoop() {
    if (pulseTimer) clearInterval(pulseTimer);
    if (pruneTimer) clearInterval(pruneTimer);
    pulseTimer = pruneTimer = null;
  }
  async function openChannel(code, isHost) {
    const client = sb();
    if (!client) { toast("Supabase non configur\u00e9"); return null; }
    await authRealtime(client);
    const user = ensureName();
    const topic = "movie-night-" + code.toLowerCase();
    const channel = client.channel(topic, { config: { broadcast: { self: true, ack: false } } });
    room = { code: code.toUpperCase(), user, isHost, channel, status: "connecting", stream: null };
    membersMap = Object.create(null);
    membersMap[user] = { user, isHost, last: Date.now() };
    channel.on("broadcast", { event: "pulse" }, ({ payload }) => onPulse(payload));
    channel.on("broadcast", { event: "signal" }, ({ payload }) => onSignal(payload));
    channel.on("broadcast", { event: "bye" }, ({ payload }) => { if (payload?.user) delete membersMap[payload.user]; renderLive(); });
    return new Promise((resolve) => {
      let settled = false;
      const t = setTimeout(() => { if (settled) return; settled = true; room.status = "error"; toast("Connexion salle lente"); resolve(false); }, 8000);
      channel.subscribe((status) => {
        if (status === "SUBSCRIBED") {
          if (settled) return; settled = true; clearTimeout(t);
          room.status = "live"; closeModal(); startPulseLoop(); renderLive();
          toast(isHost ? "Salle " + room.code + " \u00b7 en ligne" : "Rejoint " + room.code + " \u00b7 en ligne");
          setTimeout(sendPulse, 300); setTimeout(sendPulse, 900);
          resolve(true);
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          if (settled) return; settled = true; clearTimeout(t); room.status = "error"; toast("Erreur Realtime"); resolve(false);
        }
      });
    });
  }
  async function createRoom() { const ok = await openChannel(genCode(), true); if (!ok) room = null; }
  async function joinRoom(code) {
    code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    if (code.length < 4) return toast("Code invalide");
    const ok = await openChannel(code, false); if (!ok) room = null;
  }
  function hookPlay() {
    const orig = window.play;
    if (typeof orig !== "function" || orig.__mnHooked) return;
    const wrapped = function (id, title, type, season, ep, poster) {
      const r = orig.apply(this, arguments);
      if (room && room.isHost && room.status === "live") {
        state.media = { id, title, type: type || "movie", season: season || 1, ep: ep || 1, poster: poster || "" };
        state.playing = true; sendPulse(); setTimeout(sendPulse, 200); setTimeout(sendPulse, 600);
      }
      return r;
    };
    wrapped.__mnHooked = true; window.play = wrapped;
  }
  function renderLive() {
    ensureStyles();
    let el = document.getElementById("mnLive");
    if (!room) { if (el) el.classList.remove("show"); return; }
    if (!el) { el = document.createElement("div"); el.id = "mnLive"; el.className = "mn-live"; document.body.appendChild(el); }
    const list = memberList();
    const chips = list.map((m) => {
      const cls = "mn-chip" + (m.isHost ? " host" : "") + (m.user === room.user ? " me" : "");
      return `<span class="${cls}">${escapeHtml(m.user)}${m.isHost ? " \u00b7 host" : ""}${m.user === room.user ? " \u00b7 toi" : ""}</span>`;
    }).join("");
    const mediaLine = state.media ? `<div style="margin-top:6px;color:#ccc">\ud83c\udfac ${escapeHtml(state.media.title || "")}</div>` : `<div style="margin-top:6px;color:#777">En attente\u2026</div>`;
    const stTxt = room.status === "live" ? "\u25cf temps r\u00e9el \u00b7 " + list.length + " connect\u00e9" + (list.length > 1 ? "s" : "") : "\u25cb " + (room.status || "\u2026");
    el.innerHTML = `<div><strong>Movie Night</strong> \u00b7 <span style="letter-spacing:.14em">${escapeHtml(room.code)}</span></div><div class="${room.status === "live" ? "mn-status" : "mn-status bad"}">${stTxt}</div><div class="mn-members">${chips || '<span class="mn-chip">\u2026</span>'}</div>${mediaLine}<div class="mn-live-actions">${room.isHost ? '<button type="button" class="primary" id="mnShare">Partager l\'\u00e9cran</button>' : ""}<button type="button" id="mnCopy">Copier</button><button type="button" id="mnLeave">Quitter</button></div>`;
    el.classList.add("show");
    document.getElementById("mnCopy")?.addEventListener("click", () => { try { navigator.clipboard.writeText(room.code); toast("Code " + room.code + " copi\u00e9"); } catch (e) { toast(room.code); } });
    document.getElementById("mnLeave")?.addEventListener("click", leaveRoom);
    document.getElementById("mnShare")?.addEventListener("click", startScreenShare);
  }
  async function leaveRoom() {
    try { if (room?.channel) { room.channel.send({ type: "broadcast", event: "bye", payload: { user: room.user } }).catch(() => {}); await room.channel.unsubscribe(); } } catch (e) {}
    stopPulseLoop(); stopScreenShare(); room = null; membersMap = Object.create(null); state.media = null;
    document.getElementById("mnLive")?.classList.remove("show"); toast("Movie Night termin\u00e9e");
  }
  async function startScreenShare() {
    if (!room?.isHost) return;
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: true });
      room.stream = stream; stream.getVideoTracks()[0].onended = () => stopScreenShare();
      toast("Partage d'\u00e9cran actif");
      room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "share_on", from: room.user } });
      memberList().forEach((m) => { if (m.user !== room.user) ensurePeer(m.user, true); });
      showScreenBar(true);
    } catch (e) { toast("Partage annul\u00e9"); }
  }
  function stopScreenShare() {
    if (room?.stream) { room.stream.getTracks().forEach((t) => t.stop()); room.stream = null; }
    Object.values(pcs).forEach((pc) => { try { pc.close(); } catch (e) {} });
    Object.keys(pcs).forEach((k) => delete pcs[k]);
    const v = document.getElementById("mnScreenVideo"); if (v) { v.srcObject = null; v.classList.remove("show"); }
    showScreenBar(false);
    room?.channel?.send({ type: "broadcast", event: "signal", payload: { kind: "share_off", from: room?.user } });
  }
  function showScreenBar(on) {
    let bar = document.getElementById("mnScreenBar");
    if (!bar) {
      bar = document.createElement("div"); bar.id = "mnScreenBar"; bar.className = "mn-screen-bar";
      bar.innerHTML = `<button type="button" id="mnStopShare">Arr\u00eater le partage</button>`;
      document.body.appendChild(bar);
      bar.querySelector("#mnStopShare")?.addEventListener("click", stopScreenShare);
    }
    bar.classList.toggle("show", !!on && room?.isHost);
  }
  function ensurePeer(remoteUser, asHost) {
    if (pcs[remoteUser]) return pcs[remoteUser];
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }] });
    pcs[remoteUser] = pc;
    pc.onicecandidate = (ev) => { if (!ev.candidate || !room?.channel) return; room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "ice", from: room.user, to: remoteUser, candidate: ev.candidate } }); };
    pc.ontrack = (ev) => {
      let v = document.getElementById("mnScreenVideo");
      if (!v) { v = document.createElement("video"); v.id = "mnScreenVideo"; v.autoplay = true; v.playsInline = true; document.body.appendChild(v); }
      v.srcObject = ev.streams[0]; v.classList.add("show"); toast("\u00c9cran du host re\u00e7u");
    };
    if (asHost && room?.stream) {
      room.stream.getTracks().forEach((t) => pc.addTrack(t, room.stream));
      pc.createOffer().then((o) => pc.setLocalDescription(o)).then(() => {
        room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "offer", from: room.user, to: remoteUser, sdp: pc.localDescription } });
      });
    }
    return pc;
  }
  async function onSignal(payload) {
    if (!payload || !room) return;
    const me = room.user;
    if (payload.to && payload.to !== me && payload.kind !== "share_on" && payload.kind !== "share_off") return;
    if (payload.kind === "share_on" && !room.isHost) {
      toast("Le host partage son \u00e9cran\u2026");
      room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "need_offer", from: me, to: payload.from } }); return;
    }
    if (payload.kind === "share_off") { const v = document.getElementById("mnScreenVideo"); if (v) { v.srcObject = null; v.classList.remove("show"); } return; }
    if (payload.kind === "need_offer" && room.isHost && room.stream) { ensurePeer(payload.from, true); return; }
    if (payload.kind === "offer" && !room.isHost) {
      const pc = ensurePeer(payload.from, false);
      await pc.setRemoteDescription(payload.sdp);
      const answer = await pc.createAnswer(); await pc.setLocalDescription(answer);
      room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "answer", from: me, to: payload.from, sdp: pc.localDescription } }); return;
    }
    if (payload.kind === "answer" && room.isHost) { const pc = pcs[payload.from]; if (pc) await pc.setRemoteDescription(payload.sdp); return; }
    if (payload.kind === "ice") {
      const pc = pcs[payload.from] || ensurePeer(payload.from, room.isHost && !!room.stream);
      try { if (payload.candidate) await pc.addIceCandidate(payload.candidate); } catch (e) {}
    }
  }
  function openMovieNight() {
    hookPlay();
    if (room && room.status === "live") { renderLive(); toast("D\u00e9j\u00e0 dans " + room.code); return; }
    showLobby();
  }
  function injectButton() {
    ensureStyles();
    const right = document.querySelector(".nf-right");
    if (!right || document.getElementById("mnBtn")) return;
    const btn = document.createElement("button"); btn.id = "mnBtn"; btn.type = "button"; btn.title = "Movie Night"; btn.innerHTML = "<span>Movie Night</span>";
    btn.addEventListener("click", openMovieNight); right.insertBefore(btn, right.firstChild);
  }
  function boot() { injectButton(); hookPlay(); setTimeout(injectButton, 800); setTimeout(injectButton, 2000); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.MovieNight = { open: openMovieNight, leave: leaveRoom };
})();
