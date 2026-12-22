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
      t.style.cssText = "position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:12000;background:rgba(20,20,28,.92);border:1px solid rgba(255,255,255,.14);color:#fff;padding:10px 14px;border-radius:999px;font-size:.8rem;opacity:0;transition:opacity .25s;pointer-events:none";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = "1";
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.style.opacity = "0"; }, 2400);
  }
  function ensureStyles() {
    if (document.getElementById("mnStyles")) return;
    const s = document.createElement("style");
    s.id = "mnStyles";
    s.textContent = ".mn-overlay{position:fixed;inset:0;z-index:11000;background:rgba(0,0,0,.82);backdrop-filter:blur(14px);display:none;align-items:center;justify-content:center;padding:18px}.mn-overlay.show{display:flex}.mn-card{width:min(420px,100%);background:#14141c;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:18px;color:#fff}.mn-card h2{margin:0 0 6px;font-size:1.2rem}.mn-sub{color:#aaa;font-size:.8rem;margin:0 0 14px}.mn-label{font-size:.72rem;color:#999;margin:0 0 6px}.mn-input{width:100%;padding:12px;border-radius:10px;border:1px solid #333;background:#1c1c24;color:#fff;margin-bottom:10px}.mn-row{display:flex;gap:8px;margin-top:8px}.mn-btn{flex:1;padding:12px;border-radius:10px;border:none;font-weight:700;cursor:pointer}.mn-btn-main{background:#e50914;color:#fff}.mn-btn-ghost{background:rgba(255,255,255,.1);color:#fff}.mn-live{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:10900;background:rgba(20,20,28,.9);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px 12px;color:#fff;display:none;min-width:min(360px,92%)}.mn-live.show{display:block}.mn-status{color:#4cd964;font-size:.72rem}.mn-status.bad{color:#ff9f0a}.mn-members{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.mn-chip{background:rgba(255,255,255,.1);border-radius:999px;padding:4px 8px;font-size:.7rem}.mn-live-actions{display:flex;gap:6px;margin-top:8px}.mn-live-actions button{flex:1;padding:8px;border-radius:8px;border:none;background:rgba(255,255,255,.12);color:#fff;font-weight:650;cursor:pointer}.mn-live-actions .primary{background:#e50914}#mnScreenVideo{position:fixed;inset:0;z-index:10800;background:#000;object-fit:contain;display:none}#mnScreenVideo.show{display:block}";
    document.head.appendChild(s);
  }
  function showLobby() {
    ensureStyles();
    let ov = document.getElementById("mnOverlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "mnOverlay";
      ov.className = "mn-overlay";
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="mn-card"><h2>Movie Night</h2><p class="mn-sub">Regardez le m\u00eame titre ensemble. Un code, plusieurs appareils.</p><div class="mn-row"><button type="button" class="mn-btn mn-btn-main" id="mnCreate">Cr\u00e9er une salle</button><button type="button" class="mn-btn mn-btn-ghost" id="mnJoinBtn">Rejoindre</button></div><div id="mnJoinBox" style="display:none;margin-top:12px"><div class="mn-label">Code</div><input class="mn-input" id="mnCodeIn" maxlength="8" placeholder="A3K9PQ" style="text-transform:uppercase;letter-spacing:.15em;text-align:center;font-weight:700"/><div class="mn-row"><button type="button" class="mn-btn mn-btn-main" id="mnJoinGo">Entrer</button></div></div><p class="mn-sub" style="margin-top:14px;margin-bottom:0">M\u00eame code sur t\u00e9l\u00e9phone et t\u00e9l\u00e9.</p><button type="button" class="mn-btn mn-btn-ghost" id="mnClose" style="margin-top:10px;width:100%">Fermer</button></div>`;
    ov.classList.add("show");
    document.getElementById("mnClose").onclick = () => ov.classList.remove("show");
    document.getElementById("mnCreate").onclick = () => createRoom();
    document.getElementById("mnJoinBtn").onclick = () => { document.getElementById("mnJoinBox").style.display = "block"; };
    document.getElementById("mnJoinGo").onclick = () => joinRoom((document.getElementById("mnCodeIn").value || "").toUpperCase().trim());
  }
  function hideLobby() { const ov = document.getElementById("mnOverlay"); if (ov) ov.classList.remove("show"); }
  async function createRoom() {
    const client = sb();
    if (!client) { toast("Supabase non configur\u00e9"); return; }
    await authRealtime(client);
    const code = genCode();
    const user = ensureName();
    const channel = client.channel("mn:" + code, { config: { broadcast: { self: true } } });
    room = { code, user, isHost: true, channel, status: "live", stream: null };
    membersMap = Object.create(null);
    membersMap[user] = Date.now();
    state = { media: null, playing: false, hostName: user };
    channel.on("broadcast", { event: "pulse" }, ({ payload }) => onPulse(payload))
      .on("broadcast", { event: "signal" }, ({ payload }) => onSignal(payload))
      .subscribe(async (st) => {
        if (st === "SUBSCRIBED") {
          startPulse();
          hideLobby();
          renderLive();
          toast("Salle " + code);
        }
      });
  }
  async function joinRoom(code) {
    if (!code || code.length < 4) { toast("Code invalide"); return; }
    const client = sb();
    if (!client) { toast("Supabase non configur\u00e9"); return; }
    await authRealtime(client);
    const user = ensureName();
    const channel = client.channel("mn:" + code, { config: { broadcast: { self: true } } });
    room = { code, user, isHost: false, channel, status: "live", stream: null };
    membersMap = Object.create(null);
    membersMap[user] = Date.now();
    channel.on("broadcast", { event: "pulse" }, ({ payload }) => onPulse(payload))
      .on("broadcast", { event: "signal" }, ({ payload }) => onSignal(payload))
      .subscribe(async (st) => {
        if (st === "SUBSCRIBED") {
          startPulse();
          hideLobby();
          renderLive();
          toast("Connect\u00e9 \u00e0 " + code);
        }
      });
  }
  function startPulse() {
    stopPulse();
    const beat = () => {
      if (!room || !room.channel) return;
      room.channel.send({
        type: "broadcast",
        event: "pulse",
        payload: { user: room.user, host: room.isHost, ts: Date.now(), media: state.media, playing: state.playing }
      });
    };
    beat();
    pulseTimer = setInterval(beat, PULSE_MS);
    pruneTimer = setInterval(pruneMembers, STALE_MS);
  }
  function stopPulse() {
    clearInterval(pulseTimer); clearInterval(pruneTimer);
    pulseTimer = pruneTimer = null;
  }
  function onPulse(payload) {
    if (!payload || !payload.user) return;
    membersMap[payload.user] = Date.now();
    if (payload.media) state.media = payload.media;
    if (typeof payload.playing === "boolean") state.playing = payload.playing;
    if (payload.host) state.hostName = payload.user;
    renderLive();
  }
  function pruneMembers() {
    const now = Date.now();
    Object.keys(membersMap).forEach((u) => { if (now - membersMap[u] > STALE_MS * 2) delete membersMap[u]; });
    renderLive();
  }
  function renderLive() {
    if (!room) return;
    let el = document.getElementById("mnLive");
    if (!el) { el = document.createElement("div"); el.id = "mnLive"; el.className = "mn-live"; document.body.appendChild(el); }
    const chips = Object.keys(membersMap).map((u) => `<span class="mn-chip">${escapeHtml(u)}</span>`).join("");
    const stTxt = room.status === "live" ? "En direct" : "En attente";
    const mediaLine = state.media ? `<div style="font-size:.75rem;margin-top:4px;color:#ccc">${escapeHtml(state.media.title || "")} ${state.media.season ? "S"+state.media.season+"E"+state.media.ep : ""}</div>` : "";
    el.innerHTML = `<div><strong>Movie Night</strong> \u00b7 <span style="letter-spacing:.14em">${escapeHtml(room.code)}</span></div><div class="${room.status === "live" ? "mn-status" : "mn-status bad"}">${stTxt}</div><div class="mn-members">${chips || '<span class="mn-chip">\u2026</span>'}</div>${mediaLine}<div class="mn-live-actions">${room.isHost ? '<button type="button" class="primary" id="mnShare">Partager l\'écran</button>' : ""}<button type="button" id="mnCopy">Copier</button><button type="button" id="mnLeave">Quitter</button></div>`;
    el.classList.add("show");
    const share = document.getElementById("mnShare");
    if (share) share.onclick = startShare;
    document.getElementById("mnCopy").onclick = () => { navigator.clipboard?.writeText(room.code); toast("Code copi\u00e9"); };
    document.getElementById("mnLeave").onclick = leaveRoom;
  }
  function leaveRoom() {
    stopPulse();
    try { room?.channel?.unsubscribe(); } catch (e) {}
    Object.values(pcs).forEach((pc) => { try { pc.close(); } catch (e) {} });
    Object.keys(pcs).forEach((k) => delete pcs[k]);
    if (room?.stream) room.stream.getTracks().forEach((t) => t.stop());
    room = null;
    document.getElementById("mnLive")?.classList.remove("show");
    const v = document.getElementById("mnScreenVideo");
    if (v) { v.srcObject = null; v.classList.remove("show"); }
    toast("Movie Night termin\u00e9e");
  }
  async function startShare() {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      room.stream = stream;
      Object.keys(membersMap).forEach((u) => { if (u !== room.user) ensurePeer(u, true); });
      room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "share_on", from: room.user } });
      toast("Partage d\u00e9marr\u00e9");
      stream.getVideoTracks()[0].onended = () => {
        room.stream = null;
        room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "share_off", from: room.user } });
      };
    } catch (e) { toast("Partage refus\u00e9"); }
  }
  function ensurePeer(remoteUser, asHost) {
    if (pcs[remoteUser]) return pcs[remoteUser];
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    pcs[remoteUser] = pc;
    pc.onicecandidate = (ev) => {
      if (ev.candidate && room)
        room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "ice", from: room.user, to: remoteUser, candidate: ev.candidate } });
    };
    pc.ontrack = (ev) => {
      let v = document.getElementById("mnScreenVideo");
      if (!v) { v = document.createElement("video"); v.id = "mnScreenVideo"; v.autoplay = true; v.playsInline = true; document.body.appendChild(v); }
      v.srcObject = ev.streams[0];
      v.classList.add("show");
    };
    if (asHost && room.stream) {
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
  function hookPlay() {
    if (window.__mnPlayHooked) return;
    window.__mnPlayHooked = true;
    const orig = window.play;
    if (typeof orig !== "function") return;
    window.play = function () {
      try {
        if (room && room.isHost) {
          state.media = { id: arguments[0], title: arguments[1], type: arguments[2], season: arguments[3], ep: arguments[4] };
          state.playing = true;
        }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
  }
  function injectButton() {
    /* header chrome removed — Movie Night via window.MovieNight.open */
    ensureStyles();
    var old = document.getElementById("mnBtn");
    if (old) old.remove();
  }
  function boot() { injectButton(); hookPlay(); setTimeout(injectButton, 800); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.MovieNight = { open: openMovieNight, leave: leaveRoom };
})();
