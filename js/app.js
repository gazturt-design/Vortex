function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}

function cardFor(item) {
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
  card.appendChild(el("div", "card-label", item.title));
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
  items.forEach((it) => track.appendChild(cardFor(it)));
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
  });
}

let _detailItem = null;
let _detailSeason = 1;

function openSeriesDetail(item) {
  _detailItem = item;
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

  const bar = document.getElementById("seasonBar");
  bar.innerHTML = "";
  for (let s = 1; s <= seasons; s++) {
    const chip = el("button", "season-chip" + (s === 1 ? " on" : ""));
    chip.type = "button";
    chip.textContent = `Saison ${s}`;
    chip.dataset.season = String(s);
    chip.onclick = () => {
      bar.querySelectorAll(".season-chip").forEach((c) => c.classList.remove("on"));
      chip.classList.add("on");
      _detailSeason = s;
      renderEpisodes(item, s, episodes);
    };
    bar.appendChild(chip);
  }
  _detailSeason = 1;
  renderEpisodes(item, 1, episodes);

  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function renderEpisodes(item, season, count) {
  const grid = document.getElementById("epGrid");
  grid.innerHTML = "";
  for (let e = 1; e <= count; e++) {
    const btn = el("button", "ep-btn");
    btn.type = "button";
    btn.innerHTML = `${e}<span class="ep-label">Ép. ${e}</span>`;
    btn.style.animation = `posterIn .35s cubic-bezier(.16,1,.3,1) ${Math.min(e * 0.02, 0.35)}s both`;
    btn.onclick = () => {
      btn.style.transform = "scale(.92)";
      setTimeout(() => {
        document.getElementById("detailOverlay").classList.remove("open");
        const label = `${item.title} · S${season}E${e}`;
        Player.open({
          id: item.id,
          title: label,
          type: item.type === "anime" ? "anime" : "tv",
          season,
          episode: e,
          anilist: item.anilist,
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

function fillTrack(id, items) {
  const track = document.getElementById(id);
  if (!track) return;
  track.innerHTML = "";
  items.forEach((it) => track.appendChild(cardFor(it)));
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
    if (sub) {
      sub.innerHTML =
        "Backend requis : configure <code>js/config.js</code> avec Supabase (URL + anon key), puis redéploie.";
    }
  } else if (!user) {
    authScreen.classList.remove("hidden");
    app.classList.add("hidden");
  } else {
    authScreen.classList.add("hidden");
    app.classList.remove("hidden");
    document.getElementById("avatarBtn").textContent = (user.name || "V").charAt(0).toUpperCase();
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
    const r = await Auth.login(
      document.getElementById("loginEmail").value,
      document.getElementById("loginPass").value
    );
    document.getElementById("loginError").textContent = r.ok ? "" : r.error || "";
    if (btn) btn.disabled = false;
    if (r.ok) location.reload();
  };
  document.getElementById("registerForm").onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button.go");
    if (btn) btn.disabled = true;
    const r = await Auth.register(
      document.getElementById("regEmail").value,
      document.getElementById("regPass").value,
      document.getElementById("regName").value
    );
    const err = document.getElementById("regError");
    if (r.needsConfirm) {
      err.textContent = r.message || "Vérifie ton e-mail, puis connecte-toi.";
      err.style.color = "#7dffa0";
    } else {
      err.style.color = "";
      err.textContent = r.ok ? "" : r.error || "";
    }
    if (btn) btn.disabled = false;
    if (r.ok && r.user) location.reload();
  };
  document.getElementById("logoutBtn").onclick = async () => {
    await Auth.logout();
    location.reload();
  };
  document.getElementById("avatarBtn").onclick = () => {
    document.getElementById("profileMenu").classList.toggle("hidden");
  };
}

function bootApp() {
  const hero =
    CATALOG.find((c) => c.title === "The Boys") ||
    CATALOG.find((c) => c.type === "tv") ||
    CATALOG[0];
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

  const last = Cookie.recall("last_watch");
  if (last) {
    const row = document.getElementById("continueRow");
    const track = document.getElementById("trackContinue");
    const item = CATALOG.find((c) => String(c.id) === String(last.id));
    if (item && row && track) {
      row.style.display = "";
      track.innerHTML = "";
      track.appendChild(cardFor(item));
    }
  }

  window.addEventListener("scroll", () => {
    document.getElementById("navbar").classList.toggle("scrolled", scrollY > 40);
  });

  document.getElementById("detailClose")?.addEventListener("click", closeDetail);
  document.getElementById("detailOverlay")?.addEventListener("click", (e) => {
    if (e.target.id === "detailOverlay") closeDetail();
  });
  document.getElementById("playerClose").onclick = () => Player.close();
  document.getElementById("playerNext").onclick = () => Player.next();
  document.getElementById("playerReload").onclick = () => Player.reload();
  document.getElementById("mangaClose").onclick = () => MangaReader.close();
  document.getElementById("mangaNext").onclick = () => MangaReader.next();
  document.getElementById("mangaPrev").onclick = () => MangaReader.prev();
  document.getElementById("playerOverlay").addEventListener("click", (e) => {
    if (e.target.id === "playerOverlay") Player.close();
  });
  document.getElementById("mangaOverlay").addEventListener("click", (e) => {
    if (e.target.id === "mangaOverlay") MangaReader.close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDetail();
      Player.close();
      MangaReader.close();
    }
  });
}

function setHero(item) {
  if (!item) return;
  const bg = document.getElementById("heroBg");
  const title = document.getElementById("heroTitle");
  const meta = document.getElementById("heroMeta");
  const desc = document.getElementById("heroDesc");
  title.textContent = item.title;
  meta.innerHTML = `<span>${item.year || ""}</span><span>${(item.genres || []).slice(0, 3).join(" · ")}</span>`;
  desc.textContent = item.overview || "Une sélection Vortex pour une expérience cinéma fluide.";
  if (item.poster) {
    bg.style.backgroundImage = `url(${item.poster.replace("/w500/", "/original/")})`;
  }
  requestAnimationFrame(() => bg.classList.add("on"));
  document.getElementById("heroPlay").onclick = () => openItem(item);
  document.getElementById("heroInfo").onclick = () => openItem(item);
}

function renderHome(filter = "Tous") {
  const list = byFilter(filter);
  fillTrack("trackSeries", list.filter((c) => c.type === "tv").slice(0, 40));
  fillTrack("trackFilms", list.filter((c) => c.type === "movie").slice(0, 80));
  fillTrack(
    "trackAnime",
    list.filter((c) => c.type === "anime" || (c.genres || []).includes("Anime")).slice(0, 40)
  );
  fillTrack("trackAction", list.filter((c) => (c.genres || []).includes("Action")).slice(0, 40));
  const mangaTrack = document.getElementById("trackManga");
  if (mangaTrack) {
    mangaTrack.innerHTML = "";
    MANGA.forEach((m) => mangaTrack.appendChild(mangaCard(m)));
  }
}

function cookieBanner() {
  if (Cookie.consent() != null || localStorage.getItem("vx_consent") != null) return;
  const bar = document.getElementById("cookieBar");
  bar.classList.remove("hidden");
  document.getElementById("cookieAccept").onclick = () => {
    Cookie.accept();
    bar.classList.add("hidden");
  };
  document.getElementById("cookieReject").onclick = () => {
    Cookie.reject();
    bar.classList.add("hidden");
  };
}

document.addEventListener("DOMContentLoaded", async () => {
  await wireAuth();
  cookieBanner();
});
