/** Movie Night — salles, sync, partage d'écran */
(function () {
  const CODE_LEN = 6;
  let room = null;
  let state = { media: null, playing: false, t: 0, hostName: "", members: [] };
  const pcs = {};

  function username() {
    try {
      if (window.Auth && Auth._user) return Auth._user.username || Auth._user.name || "invité";
    } catch (e) {}
    try {
      const p = window.Profiles && Profiles.getActive && Profiles.getActive();
      if (p && p.name) return p.name;
    } catch (e) {}
    return localStorage.getItem("vx_display_name") || "invité";
  }
  function requireAccount() {
    try { return !!(window.Auth && Auth._user); } catch (e) { return false; }
  }
  function sb() {
    try {
      if (window.Auth && Auth.client) return Auth.client();
      if (window.VORTEX_CONFIG && window.supabase)
        return window.supabase.createClient(window.VORTEX_CONFIG.SUPABASE_URL, window.VORTEX_CONFIG.SUPABASE_ANON_KEY);
    } catch (e) {}
    return null;
  }
  function genCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < CODE_LEN; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }
  function escapeHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function toast(msg) {
    let t = document.getElementById("mnToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "mnToast";
      t.style.cssText = "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:9900;background:rgba(20,20,22,.95);color:#fff;padding:10px 16px;border-radius:10px;font-size:.85rem;border:1px solid rgba(255,255,255,.12);opacity:0;transition:opacity .3s";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = "1";
    setTimeout(() => { t.style.opacity = "0"; }, 2600);
  }
  function ensureStyles() {
    if (document.getElementById("mnStyles")) return;
    const st = document.createElement("style");
    st.id = "mnStyles";
    st.textContent = `#mnBtn{background:linear-gradient(135deg,rgba(229,9,20,.9),rgba(120,20,80,.85));color:#fff;border:1px solid rgba(255,255,255,.18);padding:8px 12px;border-radius:999px;font-size:.72rem;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;backdrop-filter:blur(12px);min-height:36px;transition:transform .25s,box-shadow .25s}#mnBtn:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(229,9,20,.35)}.mn-overlay{position:fixed;inset:0;z-index:9700;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55);backdrop-filter:blur(18px);padding:16px}.mn-overlay.show{display:flex}.mn-panel{width:min(420px,100%);background:rgba(18,18,20,.92);border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:22px 20px;box-shadow:0 24px 80px rgba(0,0,0,.55);color:#eee;animation:mnIn .4s cubic-bezier(.22,1,.36,1)}@keyframes mnIn{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:none}}.mn-title{font-size:1.25rem;font-weight:800;margin:0 0 6px}.mn-sub{color:#999;font-size:.82rem;margin:0 0 16px;line-height:1.4}.mn-label{font-size:.72rem;color:#888;text-transform:uppercase;letter-spacing:.08em;margin:12px 0 6px}.mn-input{width:100%;padding:12px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#fff;font-size:.95rem;outline:none;box-sizing:border-box}.mn-row{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}.mn-btn{flex:1;min-width:120px;padding:12px 14px;border-radius:10px;border:none;font-weight:700;cursor:pointer;font-size:.88rem}.mn-btn-main{background:#e50914;color:#fff}.mn-btn-ghost{background:rgba(255,255,255,.08);color:#ddd;border:1px solid rgba(255,255,255,.12)}.mn-code{font-size:1.8rem;font-weight:900;letter-spacing:.28em;text-align:center;padding:14px;margin:10px 0;background:rgba(255,255,255,.05);border-radius:12px;border:1px dashed rgba(255,255,255,.15)}.mn-members{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.mn-chip{padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.08);font-size:.75rem;border:1px solid rgba(255,255,255,.1)}.mn-chip.host{border-color:rgba(229,9,20,.5);color:#ffb4b4}.mn-live{position:fixed;top:62px;right:12px;z-index:9600;display:none;background:rgba(16,16,18,.88);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px 12px;min-width:200px;max-width:280px;box-shadow:0 12px 40px rgba(0,0,0,.4);color:#eee;font-size:.8rem}.mn-live.show{display:block}#mnScreenVideo{position:fixed;inset:0;z-index:9500;background:#000;display:none;object-fit:contain}#mnScreenVideo.show{display:block}.mn-screen-bar{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9510;display:none;gap:8px;padding:10px 14px;border-radius:999px;background:rgba(0,0,0,.75);border:1px solid rgba(255,255,255,.15)}.mn-screen-bar.show{display:flex}.mn-screen-bar button{padding:8px 14px;border-radius:999px;border:none;font-weight:700;cursor:pointer;font-size:.8rem}.mn-live-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.mn-live-actions button{flex:1;min-width:70px;padding:7px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.07);color:#fff;font-size:.7rem;cursor:pointer;font-weight:600}.mn-live-actions button.primary{background:#e50914;border-color:transparent}`;
    document.head.appendChild(st);
  }
  function openModal(html) {
    ensureStyles();
    let ov = document.getElementById("mnOverlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "mnOverlay";
      ov.className = "mn-overlay";
      document.body.appendChild(ov);
      ov.addEventListener("click", (e) => { if (e.target === ov) closeModal(); });
    }
    ov.innerHTML = `<div class="mn-panel">${html}</div>`;
    ov.classList.add("show");
  }
  function closeModal() {
    const ov = document.getElementById("mnOverlay");
    if (ov) ov.classList.remove("show");
  }
  function showLobby() {
    const name = username();
    openModal(`<h2 class="mn-title">Movie Night</h2><p class="mn-sub">Regarde un film ou une série en même temps avec tes potes. Tu es <strong style="color:#fff">${escapeHtml(name)}</strong>.</p><div class="mn-row"><button type="button" class="mn-btn mn-btn-main" id="mnCreate">Créer une salle</button><button type="button" class="mn-btn mn-btn-ghost" id="mnJoinBtn">Rejoindre</button></div><div id="mnJoinBox" style="display:none;margin-top:12px"><div class="mn-label">Code de la salle</div><input class="mn-input" id="mnCodeIn" maxlength="8" placeholder="Ex: A3K9PQ" style="text-transform:uppercase;letter-spacing:.15em;text-align:center;font-weight:700"/><div class="mn-row"><button type="button" class="mn-btn mn-btn-main" id="mnJoinGo">Entrer</button></div></div><p class="mn-sub" style="margin-top:16px;margin-bottom:0">Le host lance le titre, tout le monde suit. Option partage d'écran pour une vraie soirée.</p>`);
    document.getElementById("mnCreate")?.addEventListener("click", () => createRoom());
    document.getElementById("mnJoinBtn")?.addEventListener("click", () => {
      const box = document.getElementById("mnJoinBox");
      if (box) box.style.display = "block";
      document.getElementById("mnCodeIn")?.focus();
    });
    document.getElementById("mnJoinGo")?.addEventListener("click", () => {
      const code = (document.getElementById("mnCodeIn")?.value || "").trim().toUpperCase();
      if (code.length < 4) return toast("Code invalide");
      joinRoom(code);
    });
  }
  async function wireChannel(channel, name, isHost) {
    channel
      .on("broadcast", { event: "sync" }, ({ payload }) => onSync(payload))
      .on("broadcast", { event: "control" }, ({ payload }) => onControl(payload))
      .on("broadcast", { event: "signal" }, ({ payload }) => onSignal(payload))
      .on("presence", { event: "sync" }, () => {
        const p = channel.presenceState();
        const members = [];
        Object.values(p).forEach((arr) => { (arr || []).forEach((u) => { if (u.user && !members.includes(u.user)) members.push(u.user); }); });
        if (members.length) state.members = members;
        renderLive();
      });
    await channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel.track({ user: name, host: isHost });
        closeModal();
        renderLive();
        if (isHost) toast("Salle " + room.code + " créée");
        else {
          toast("Connecté à " + room.code);
          channel.send({ type: "broadcast", event: "control", payload: { action: "request_sync", from: name } });
        }
      }
    });
  }
  async function createRoom() {
    if (!requireAccount()) {
      toast("Connecte-toi pour créer une Movie Night");
      closeModal();
      try { if (typeof openRegisterFlow === "function") openRegisterFlow(); else if (typeof openAccount === "function") openAccount(); } catch (e) {}
      return;
    }
    const client = sb();
    if (!client) return toast("Backend indisponible");
    const code = genCode();
    const name = username();
    const channel = client.channel("mn:" + code, { config: { broadcast: { self: true }, presence: { key: name } } });
    room = { code, host: name, isHost: true, channel, stream: null };
    state = { media: null, playing: false, t: 0, hostName: name, members: [name] };
    await wireChannel(channel, name, true);
  }
  async function joinRoom(code) {
    if (!requireAccount()) {
      toast("Connecte-toi pour rejoindre");
      closeModal();
      try { if (typeof openRegisterFlow === "function") openRegisterFlow(); else if (typeof openAccount === "function") openAccount(); } catch (e) {}
      return;
    }
    const client = sb();
    if (!client) return toast("Backend indisponible");
    code = code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    const name = username();
    const channel = client.channel("mn:" + code, { config: { broadcast: { self: false }, presence: { key: name } } });
    room = { code, host: "", isHost: false, channel, stream: null };
    state.members = [name];
    await wireChannel(channel, name, false);
  }
  function pushState() {
    if (!room?.isHost || !room.channel) return;
    room.channel.send({ type: "broadcast", event: "sync", payload: { media: state.media, playing: state.playing, t: state.t, host: username(), members: state.members } });
  }
  function onSync(payload) {
    if (!payload) return;
    if (payload.media) {
      state.media = payload.media;
      state.playing = !!payload.playing;
      state.t = payload.t || 0;
      state.hostName = payload.host || state.hostName;
      if (!room?.isHost && payload.media?.id && typeof play === "function") {
        try { play(payload.media.id, payload.media.title || "Movie Night", payload.media.type || "movie", payload.media.season || 1, payload.media.ep || 1, payload.media.poster || ""); } catch (e) {}
      }
    }
    if (payload.members) state.members = payload.members;
    renderLive();
  }
  function onControl(payload) {
    if (!payload) return;
    if (payload.action === "request_sync" && room?.isHost) pushState();
    if (payload.action === "leave") {
      state.members = (state.members || []).filter((m) => m !== payload.user);
      renderLive();
    }
  }
  function hookPlay() {
    const orig = window.play;
    if (typeof orig !== "function" || orig.__mnHooked) return;
    const wrapped = function (id, title, type, season, ep, poster) {
      const r = orig.apply(this, arguments);
      if (room && room.isHost) {
        state.media = { id, title, type: type || "movie", season: season || 1, ep: ep || 1, poster: poster || "" };
        state.playing = true;
        pushState();
        renderLive();
      }
      return r;
    };
    wrapped.__mnHooked = true;
    window.play = wrapped;
  }
  function renderLive() {
    ensureStyles();
    let el = document.getElementById("mnLive");
    if (!room) { if (el) el.classList.remove("show"); return; }
    if (!el) { el = document.createElement("div"); el.id = "mnLive"; el.className = "mn-live"; document.body.appendChild(el); }
    const members = (state.members || []).map((m) => {
      const isH = m === (room.host || state.hostName);
      return `<span class="mn-chip${isH ? " host" : ""}">${escapeHtml(m)}${isH ? " \u00b7 host" : ""}</span>`;
    }).join("");
    const mediaLine = state.media ? `<div style="margin-top:6px;color:#ccc">\ud83c\udfac ${escapeHtml(state.media.title || "")}</div>` : `<div style="margin-top:6px;color:#777">En attente d'un titre\u2026</div>`;
    el.innerHTML = `<div><strong>Movie Night</strong> \u00b7 <span style="letter-spacing:.12em">${escapeHtml(room.code)}</span></div><div class="mn-members">${members || '<span class="mn-chip">\u2026</span>'}</div>${mediaLine}<div class="mn-live-actions">${room.isHost ? '<button type="button" class="primary" id="mnShare">Partager l\'\u00e9cran</button>' : ""}<button type="button" id="mnCopy">Copier code</button><button type="button" id="mnLeave">Quitter</button></div>`;
    el.classList.add("show");
    document.getElementById("mnCopy")?.addEventListener("click", () => { try { navigator.clipboard.writeText(room.code); toast("Code copié"); } catch (e) { toast(room.code); } });
    document.getElementById("mnLeave")?.addEventListener("click", leaveRoom);
    document.getElementById("mnShare")?.addEventListener("click", startScreenShare);
  }
  async function leaveRoom() {
    try {
      if (room?.channel) {
        room.channel.send({ type: "broadcast", event: "control", payload: { action: "leave", user: username() } });
        await room.channel.unsubscribe();
      }
    } catch (e) {}
    stopScreenShare();
    room = null;
    state.media = null;
    document.getElementById("mnLive")?.classList.remove("show");
    toast("Movie Night terminée");
  }
  async function startScreenShare() {
    if (!room?.isHost) return;
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: true });
      room.stream = stream;
      stream.getVideoTracks()[0].onended = () => stopScreenShare();
      toast("Partage d'écran actif");
      room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "share_on", from: username() } });
      (state.members || []).forEach((m) => { if (m !== username()) ensurePeer(m, true); });
      showScreenBar(true);
    } catch (e) { toast("Partage annulé ou refusé"); }
  }
  function stopScreenShare() {
    if (room?.stream) { room.stream.getTracks().forEach((t) => t.stop()); room.stream = null; }
    Object.values(pcs).forEach((pc) => { try { pc.close(); } catch (e) {} });
    for (const k of Object.keys(pcs)) delete pcs[k];
    const v = document.getElementById("mnScreenVideo");
    if (v) { v.srcObject = null; v.classList.remove("show"); }
    showScreenBar(false);
    if (room?.channel) room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "share_off", from: username() } });
  }
  function showScreenBar(on) {
    let bar = document.getElementById("mnScreenBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "mnScreenBar";
      bar.className = "mn-screen-bar";
      bar.innerHTML = `<button type="button" style="background:#e50914;color:#fff" id="mnStopShare">Arrêter le partage</button>`;
      document.body.appendChild(bar);
      bar.querySelector("#mnStopShare")?.addEventListener("click", stopScreenShare);
    }
    bar.classList.toggle("show", !!on && room?.isHost);
  }
  function ensurePeer(remoteUser, asHost) {
    if (pcs[remoteUser]) return pcs[remoteUser];
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }] });
    pcs[remoteUser] = pc;
    pc.onicecandidate = (ev) => {
      if (!ev.candidate || !room?.channel) return;
      room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "ice", from: username(), to: remoteUser, candidate: ev.candidate } });
    };
    pc.ontrack = (ev) => {
      let v = document.getElementById("mnScreenVideo");
      if (!v) { v = document.createElement("video"); v.id = "mnScreenVideo"; v.autoplay = true; v.playsInline = true; document.body.appendChild(v); }
      v.srcObject = ev.streams[0];
      v.classList.add("show");
      toast("Écran du host reçu");
    };
    if (asHost && room?.stream) {
      room.stream.getTracks().forEach((t) => pc.addTrack(t, room.stream));
      pc.createOffer().then((offer) => pc.setLocalDescription(offer)).then(() => {
        room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "offer", from: username(), to: remoteUser, sdp: pc.localDescription } });
      });
    }
    return pc;
  }
  async function onSignal(payload) {
    if (!payload || !room) return;
    const me = username();
    if (payload.to && payload.to !== me && payload.kind !== "share_on" && payload.kind !== "share_off") return;
    if (payload.kind === "share_on" && !room.isHost) {
      toast("Le host partage son écran\u2026");
      room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "need_offer", from: me, to: payload.from } });
      return;
    }
    if (payload.kind === "share_off") {
      const v = document.getElementById("mnScreenVideo");
      if (v) { v.srcObject = null; v.classList.remove("show"); }
      return;
    }
    if (payload.kind === "need_offer" && room.isHost && room.stream) { ensurePeer(payload.from, true); return; }
    if (payload.kind === "offer" && !room.isHost) {
      const pc = ensurePeer(payload.from, false);
      await pc.setRemoteDescription(payload.sdp);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      room.channel.send({ type: "broadcast", event: "signal", payload: { kind: "answer", from: me, to: payload.from, sdp: pc.localDescription } });
      return;
    }
    if (payload.kind === "answer" && room.isHost) {
      const pc = pcs[payload.from];
      if (pc) await pc.setRemoteDescription(payload.sdp);
      return;
    }
    if (payload.kind === "ice") {
      const pc = pcs[payload.from] || ensurePeer(payload.from, room.isHost && !!room.stream);
      try { if (payload.candidate) await pc.addIceCandidate(payload.candidate); } catch (e) {}
    }
  }
  function openMovieNight() {
    hookPlay();
    if (room) { renderLive(); toast("Tu es déjà dans " + room.code); return; }
    showLobby();
  }
  function injectButton() {
    ensureStyles();
    const right = document.querySelector(".nf-right");
    if (!right || document.getElementById("mnBtn")) return;
    const btn = document.createElement("button");
    btn.id = "mnBtn";
    btn.type = "button";
    btn.title = "Movie Night";
    btn.innerHTML = "<span>Movie Night</span>";
    btn.addEventListener("click", openMovieNight);
    right.insertBefore(btn, right.firstChild);
  }
  function boot() {
    injectButton();
    hookPlay();
    setTimeout(injectButton, 800);
    setTimeout(injectButton, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.MovieNight = { open: openMovieNight, leave: leaveRoom };
})();
