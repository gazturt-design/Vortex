function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}

function cardFor(item, opts = {}) {
  const card = el("div", "card");
  card.dataset.id = item.id;
  card.tabIndex = 0;
  if (item.poster) {
    const img = el("img");
    img.alt = item.title;
    img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    img.src = item.poster;
    img.onerror = function () {
      this.replaceWith(el("div", "ph", item.title));
    };
    card.appendChild(img);
  } else {
    card.appendChild(el("div", "ph", item.title));
  }
  const prog = Store.getProgress?.(item.id);
  if (prog && prog.pct > 0) {
    const bar = el("div", "progress-bar");
    const fill = document.createElement("i");
    fill.style.width = Math.min(100, prog.pct || 5) + "%";
    bar.appendChild(fill);
    card.appendChild(bar);
  }
  card.appendChild(el("div", "card-label", item.title));
  if (opts.showListBtn) {
    const btn = el("button", "card-fav" + (Store.inList?.(item.id) ? " on" : ""));
    btn.type = "button";
    btn.title = "Ma liste";
    btn.textContent = Store.inList?.(item.id) ? "✓" : "+";
    btn.onclick = async (e) => {
      e.stopPropagation();
      const on = await Store.toggleList(item);
      btn.textContent = on ? "✓" : "+";
      btn.classList.toggle("on", on);
      renderMyList();
    };
    card.appendChild(btn);
  }
  card.addEventListener("click", () => {
    card.classList.add("press");
    setTimeout(() => {
      card.classList.remove("press");
      openItem(item);
    }, 160);
  });
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter") openItem(item);
  });
  return card;
}

function mangaCard(m) {
  const card = el("div", "card");
  if (m.poster) {
    const img = el("img");
    img.alt = m.title;
    img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    img.src = m.poster;
    img.onerror = function () {
      this.replaceWith(el("div", "ph", m.title));
    };
    card.appendChild(img);
  } else {
    card.appendChild(el("div", "ph", m.title));
  }
  const saved = Store.getManga?.(m.slug);
  if (saved?.chapter) {
    card.appendChild(el("div", "card-badge", "Ch. " + saved.chapter));
  }
  card.appendChild(el("div", "card-label", m.title));
  card.addEventListener("click", () => {
    card.classList.add("press");
    setTimeout(() => {
      card.classList.remove("press");
      MangaReader.open(m.slug, m.title, 1);
    }, 160);
  });
  return card;
}

function fillTrack(id, items) {
  const track = document.getElementById(id);
  if (!track) return;
  track.innerHTML = "";
  items.forEach((it) => track.appendChild(cardFor(it, { showListBtn: true })));
}

function openItem(item) {
  if (item.type === "manga" || item.type === "manhwa") {
    MangaReader.open(item.slug, item.title, 1);
    return;
  }
  if (item.type === "tv" || item.type === "anime") {
    openSeriesDetail(item);
    return;
  }
  Player.open({
    id: item.id,
    title: item.title,
    type: "movie",
    season: 1,
    episode: 1,
    poster: item.poster,
  });
}

function openSeriesDetail(item) {
  const overlay = document.getElementById("detailOverlay");
  const hero = document.getElementById("detailHero");
  const poster = document.getElementById("detailPoster");
  const title = document.getElementById("detailTitle");
  const meta = document.getElementById("detailMeta");
  const desc = document.getElementById("detailDesc");
  if (!overlay) return;

  title.textContent = item.title;
  const { seasons, episodes } = seriesMeta(item);
  meta.textContent = `${item.year || ""} · ${seasons} saison${seasons > 1 ? "s" : ""} · ${(item.genres || []).slice(0, 3).join(" · ")}`;
  desc.textContent = item.overview || "Choisis une saison et un épisode pour lancer la lecture.";
  if (item.poster) {
    poster.src = item.poster;
    poster.style.display = "";
    hero.style.backgroundImage = `url(${item.poster.replace("/w500/", "/original/")})`;
  } else {
    poster.style.display = "none";
    hero.style.backgroundImage = "";
  }

  const listBtn = document.getElementById("detailListBtn");
  if (listBtn) {
    const sync = () => {
      const on = Store.inList?.(item.id);
      listBtn.textContent = on ? "✓ Dans ma liste" : "+ Ma liste";
      listBtn.classList.toggle("on", !!on);
    };
    sync();
    listBtn.onclick = async () => {
      await Store.toggleList(item);
      sync();
      renderMyList();
    };
  }

  const bar = document.getElementById("seasonBar");
  bar.innerHTML = "";
  const saved = Store.getProgress?.(item.id);
  let startSeason = saved?.season || 1;
  for (let s = 1; s <= seasons; s++) {
    const chip = el("button", "season-chip" + (s === startSeason ? " on" : ""));
    chip.type = "button";
    chip.textContent = `Saison ${s}`;
    chip.onclick = () => {
      bar.querySelectorAll(".season-chip").forEach((c) => c.classList.remove("on"));
      chip.classList.add("on");
      renderEpisodes(item, s, episodes);
    };
    bar.appendChild(chip);
  }
  renderEpisodes(item, startSeason, episodes);
  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function renderEpisodes(item, season, count) {
  const grid = document.getElementById("epGrid");
  grid.innerHTML = "";
  const saved = Store.getProgress?.(item.id);
  for (let e = 1; e <= count; e++) {
    const btn = el("button", "ep-btn");
    btn.type = "button";
    const isCurrent = saved && saved.season === season && saved.episode === e;
    btn.innerHTML = `${e}<span class="ep-label">${isCurrent ? "Reprendre" : "Ép. " + e}</span>`;
    if (isCurrent) btn.classList.add("current");
    btn.style.animation = `posterIn .35s cubic-bezier(.16,1,.3,1) ${Math.min(e * 0.02, 0.35)}s both`;
    btn.onclick = () => {
      btn.style.transform = "scale(.92)";
      setTimeout(() => {
        document.getElementById("detailOverlay").classList.remove("open");
        Player.open({
          id: item.id,
          title: `${item.title} · S${season}E${e}`,
          type: item.type === "anime" ? "anime" : "tv",
          season,
          episode: e,
          anilist: item.anilist,
          poster: item.poster,
        });
      }, 150);
    };
    grid.appendChild(btn);
  }
}

function closeDetail() {
  document.getElementById("detailOverlay")?.classList.remove("open");
  document.body.style.overflow = "";
}

function setHero(item) {
  if (!item) return;
  const bg = document.getElementById("heroBg");
  document.getElementById("heroTitle").textContent = item.title;
  document.getElementById("heroMeta").innerHTML = `<span>${item.year || ""}</span><span>${(item.genres || []).slice(0, 3).join(" · ")}</span>`;
  document.getElementById("heroDesc").textContent = item.overview || "Une sélection Vortex pour une expérience cinéma fluide.";
  if (item.poster) bg.style.backgroundImage = `url(${item.poster.replace("/w500/", "/original/")})`;
  requestAnimationFrame(() => bg.classList.add("on"));
  document.getElementById("heroPlay").onclick = () => openItem(item);
  document.getElementById("heroInfo").onclick = () => openItem(item);
  const hl = document.getElementById("heroList");
  if (hl) {
    const sync = () => { hl.textContent = Store.inList?.(item.id) ? "✓ Liste" : "+ Liste"; };
    sync();
    hl.onclick = async () => { await Store.toggleList(item); sync(); renderMyList(); };
  }
}

function renderContinue() {
  const row = document.getElementById("continueRow");
  const track = document.getElementById("trackContinue");
  if (!row || !track) return;
  const list = Store.continueList?.(12) || [];
  if (!list.length) { row.style.display = "none"; return; }
  row.style.display = "";
  track.innerHTML = "";
  list.forEach((p) => {
    const item = CATALOG.find((c) => String(c.id) === String(p.id)) || { id: p.id, title: p.title, type: p.type, poster: p.poster };
    track.appendChild(cardFor(item, { showListBtn: true }));
  });
}

function renderMyList() {
  const row = document.getElementById("myListRow");
  const track = document.getElementById("trackMyList");
  if (!row || !track) return;
  const list = Store.watchlist?.() || [];
  if (!list.length) { row.style.display = "none"; return; }
  row.style.display = "";
  track.innerHTML = "";
  list.forEach((p) => {
    const item = CATALOG.find((c) => String(c.id) === String(p.id)) || { id: p.id, title: p.title, type: p.type, poster: p.poster };
    track.appendChild(cardFor(item, { showListBtn: true }));
  });
}

function renderTop10() {
  const track = document.getElementById("trackTop10");
  if (!track) return;
  track.innerHTML = "";
  CATALOG.filter((c) => c.type === "tv" || c.type === "movie").slice(0, 10).forEach((item, i) => {
    const wrap = el("div", "top-card");
    wrap.appendChild(el("div", "top-num", String(i + 1)));
    wrap.appendChild(cardFor(item, { showListBtn: true }));
    track.appendChild(wrap);
  });
}

function renderHome(filter = "Tous") {
  const list = byFilter(filter);
  fillTrack("trackSeries", list.filter((c) => c.type === "tv").slice(0, 40));
  fillTrack("trackFilms", list.filter((c) => c.type === "movie").slice(0, 80));
  fillTrack("trackAnime", list.filter((c) => c.type === "anime" || (c.genres || []).includes("Anime")).slice(0, 40));
  fillTrack("trackAction", list.filter((c) => (c.genres || []).includes("Action")).slice(0, 40));
  const mangaTrack = document.getElementById("trackManga");
  if (mangaTrack) {
    mangaTrack.innerHTML = "";
    MANGA.forEach((m) => mangaTrack.appendChild(mangaCard(m)));
  }
  renderContinue();
  renderMyList();
  renderTop10();
}

function runSearch(q) {
  q = (q || "").trim().toLowerCase();
  const panel = document.getElementById("searchPanel");
  const grid = document.getElementById("searchGrid");
  if (!panel || !grid) return;
  if (!q) { panel.classList.add("hidden"); return; }
  panel.classList.remove("hidden");
  const hits = CATALOG.filter((c) => c.title.toLowerCase().includes(q) || (c.genres || []).some((g) => g.toLowerCase().includes(q)) || String(c.year || "").includes(q)).slice(0, 40);
  const mangaHits = MANGA.filter((m) => m.title.toLowerCase().includes(q));
  grid.innerHTML = "";
  hits.forEach((it) => grid.appendChild(cardFor(it, { showListBtn: true })));
  mangaHits.forEach((m) => grid.appendChild(mangaCard(m)));
  if (!hits.length && !mangaHits.length) grid.appendChild(el("p", "empty", "Aucun résultat"));
}

async function wireAuth() {
  const authScreen = document.getElementById("authScreen");
  const app = document.getElementById("app");
  await Auth.init();
  const user = Auth.session();
  if (!Auth.configured()) {
    authScreen.classList.remove("hidden");
    app.classList.add("hidden");
    const sub = authScreen.querySelector(".sub");
    if (sub) sub.innerHTML = "Backend requis : configure <code>js/config.js</code> avec Supabase.";
  } else if (!user) {
    authScreen.classList.remove("hidden");
    app.classList.add("hidden");
  } else {
    authScreen.classList.add("hidden");
    app.classList.remove("hidden");
    await Store.init(user);
    const prof = Store.activeProfile?.();
    document.getElementById("avatarBtn").textContent = (prof?.avatar || user.name || "V").charAt(0).toUpperCase();
    document.getElementById("profileEmail").textContent = user.email;
    bootApp();
  }
  document.getElementById("showRegister").onclick = () => {
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("registerForm").classList.remove("hidden");
  };
  document.getElementById("showLogin").onclick = () => {
    document.getElementById("registerForm").classList.add("hidden");
    document.getElementById("loginForm").classList.remove("hidden");
  };
  document.getElementById("loginForm").onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button.go");
    if (btn) btn.disabled = true;
    const r = await Auth.login(document.getElementById("loginEmail").value, document.getElementById("loginPass").value);
    document.getElementById("loginError").textContent = r.ok ? "" : r.error || "";
    if (btn) btn.disabled = false;
    if (r.ok) location.reload();
  };
  document.getElementById("registerForm").onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button.go");
    if (btn) btn.disabled = true;
    const r = await Auth.register(document.getElementById("regEmail").value, document.getElementById("regPass").value, document.getElementById("regName").value);
    const err = document.getElementById("regError");
    if (r.needsConfirm) { err.textContent = r.message || "Vérifie ton e-mail."; err.style.color = "#7dffa0"; }
    else { err.style.color = ""; err.textContent = r.ok ? "" : r.error || ""; }
    if (btn) btn.disabled = false;
    if (r.ok && r.user) location.reload();
  };
  document.getElementById("logoutBtn").onclick = async () => { await Auth.logout(); location.reload(); };
  document.getElementById("avatarBtn").onclick = () => document.getElementById("profileMenu").classList.toggle("hidden");
}

function bootApp() {
  const hero = CATALOG.find((c) => c.title === "The Boys") || CATALOG.find((c) => c.type === "tv") || CATALOG[0];
  setHero(hero);
  renderHome("Tous");
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.onclick = () => {
      document.querySelectorAll(".chip").forEach((c) => c.classList.remove("on"));
      chip.classList.add("on");
      renderHome(chip.dataset.filter);
    };
  });
  document.querySelectorAll("[data-scroll]").forEach((btn) => {
    btn.onclick = () => {
      const [id, dir] = btn.dataset.scroll.split(":");
      const track = document.getElementById(id);
      if (track) track.scrollBy({ left: Number(dir) * track.clientWidth * 0.8, behavior: "smooth" });
    };
  });
  const search = document.getElementById("searchInput");
  if (search) {
    let t;
    search.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => runSearch(search.value), 180); });
  }
  document.getElementById("searchClose")?.addEventListener("click", () => {
    document.getElementById("searchPanel").classList.add("hidden");
    if (search) search.value = "";
  });
  const prefs = Store.prefs?.() || {};
  const autoplay = document.getElementById("prefAutoplay");
  const skipIntro = document.getElementById("prefSkipIntro");
  const mangaMode = document.getElementById("prefMangaMode");
  if (autoplay) { autoplay.checked = !!prefs.autoplay; autoplay.onchange = () => Store.setPref("autoplay", autoplay.checked); }
  if (skipIntro) { skipIntro.checked = !!prefs.skipIntro; skipIntro.onchange = () => Store.setPref("skipIntro", skipIntro.checked); }
  if (mangaMode) { mangaMode.value = prefs.mangaMode || "scroll"; mangaMode.onchange = () => Store.setPref("mangaMode", mangaMode.value); }
  const profBox = document.getElementById("profilesBox");
  if (profBox) {
    const renderProfs = () => {
      profBox.innerHTML = "";
      (Store.profiles?.() || []).forEach((p) => {
        const b = el("button", "prof-btn" + (Store.activeProfile()?.id === p.id ? " on" : ""));
        b.type = "button"; b.textContent = p.name;
        b.onclick = async () => { await Store.setActiveProfile(p.id); document.getElementById("avatarBtn").textContent = p.avatar; renderProfs(); };
        profBox.appendChild(b);
      });
    };
    renderProfs();
    document.getElementById("addProfileBtn")?.addEventListener("click", async () => {
      const name = prompt("Nom du profil");
      if (!name) return;
      await Store.addProfile(name);
      renderProfs();
    });
  }
  window.addEventListener("scroll", () => document.getElementById("navbar").classList.toggle("scrolled", scrollY > 40));
  document.getElementById("detailClose")?.addEventListener("click", closeDetail);
  document.getElementById("detailOverlay")?.addEventListener("click", (e) => { if (e.target.id === "detailOverlay") closeDetail(); });
  document.getElementById("playerClose").onclick = () => Player.close();
  document.getElementById("playerNext").onclick = () => Player.next();
  document.getElementById("playerReload").onclick = () => Player.reload();
  document.getElementById("playerNextEp")?.addEventListener("click", () => Player.nextEpisode());
  document.getElementById("playerPip")?.addEventListener("click", () => Player.pip());
  document.getElementById("mangaClose").onclick = () => MangaReader.close();
  document.getElementById("mangaNext").onclick = () => MangaReader.next();
  document.getElementById("mangaPrev").onclick = () => MangaReader.prev();
  document.getElementById("playerOverlay").addEventListener("click", (e) => { if (e.target.id === "playerOverlay") Player.close(); });
  document.getElementById("mangaOverlay").addEventListener("click", (e) => { if (e.target.id === "mangaOverlay") MangaReader.close(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeDetail(); Player.close(); MangaReader.close(); }
  });
  document.getElementById("mangaChapterSelect")?.addEventListener("change", async (e) => {
    const idx = Number(e.target.value);
    if (!isNaN(idx)) { MangaReader.chapterIndex = idx; await MangaReader.renderChapter(); }
  });
}

function cookieBanner() {
  if (Cookie.consent() != null || localStorage.getItem("vx_consent") != null) return;
  const bar = document.getElementById("cookieBar");
  bar.classList.remove("hidden");
  document.getElementById("cookieAccept").onclick = () => { Cookie.accept(); bar.classList.add("hidden"); };
  document.getElementById("cookieReject").onclick = () => { Cookie.reject(); bar.classList.add("hidden"); };
}

document.addEventListener("DOMContentLoaded", async () => {
  await wireAuth();
  cookieBanner();
});
