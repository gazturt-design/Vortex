function $(sel, root = document) { return root.querySelector(sel); }
function $all(sel, root = document) { return [...root.querySelectorAll(sel)]; }

function placeholder(title) {
  const t = encodeURIComponent((title || "?").slice(0, 28));
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='450'%3E%3Crect width='300' height='450' fill='%23121218'/%3E%3Ctext x='150' y='225' fill='%23666' font-family='sans-serif' font-size='18' text-anchor='middle'%3E${t}%3C/text%3E%3C/svg%3E`;
}

function cardEl(item) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "card";
  el.innerHTML = `<img alt="${item.title}" loading="lazy" src="${item.poster || placeholder(item.title)}"><span class="card-label">${item.title}</span>`;
  const img = el.querySelector("img");
  img.onerror = () => { img.onerror = null; img.src = placeholder(item.title); };
  el.addEventListener("click", () => openItem(item));
  return el;
}

function mangaCard(m) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "card";
  el.innerHTML = `<img alt="${m.title}" src="${placeholder(m.title)}"><span class="card-label">${m.title}</span>`;
  el.addEventListener("click", () => MangaReader.open(m.slug, m.title, 1));
  return el;
}

function fillTrack(id, items, mapper = cardEl) {
  const track = document.getElementById(id);
  if (!track) return;
  track.innerHTML = "";
  items.forEach((item) => track.appendChild(mapper(item)));
}

function openItem(item) {
  if (item.type === "anime") {
    Player.open({ id: item.id, title: item.title, type: "anime", episode: 1, anilist: item.anilist });
  } else if (item.type === "tv") {
    Player.open({ id: item.id, title: item.title, type: "tv", season: 1, episode: 1 });
  } else {
    Player.open({ id: item.id, title: item.title, type: "movie" });
  }
}

function scrollTrack(id, dir) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
}

function setHero(item) {
  const bg = $("#heroBg");
  const title = $("#heroTitle");
  const desc = $("#heroDesc");
  const meta = $("#heroMeta");
  if (!item) return;
  const url = item.backdrop || item.poster;
  bg.style.backgroundImage = `url(${url})`;
  requestAnimationFrame(() => bg.classList.add("ready"));
  title.textContent = item.title;
  desc.textContent = item.overview || "";
  meta.innerHTML = `<span class="match">97% match</span><span>${item.year || ""}</span><span>${item.type === "movie" ? "Film" : item.type === "anime" ? "Anime" : "Série"}</span>`;
  $("#heroPlay").onclick = () => openItem(item);
  $("#heroInfo").onclick = () => openItem(item);
}

function renderHome(filter = "Tous") {
  const list = byType(filter);
  const hero = list[0] || CATALOG[0];
  setHero(hero);
  fillTrack("trackContinue", list.slice(0, 8));
  fillTrack("trackSeries", list.filter((x) => x.type === "tv" || filter === "Séries"));
  fillTrack("trackFilms", list.filter((x) => x.type === "movie" || filter === "Films"));
  fillTrack("trackAnime", list.filter((x) => x.type === "anime" || filter === "Anime"));
  fillTrack("trackAction", byGenre("Action").length ? byGenre("Action") : list.slice(0, 10));
  fillTrack("trackManga", MANGA, mangaCard);
}

function bindNav() {
  window.addEventListener("scroll", () => {
    $("#navbar")?.classList.toggle("scrolled", window.scrollY > 40);
  });
  $all(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $all(".chip").forEach((c) => c.classList.remove("on"));
      chip.classList.add("on");
      renderHome(chip.dataset.filter || "Tous");
    });
  });
  $all("[data-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [id, dir] = btn.dataset.scroll.split(":");
      scrollTrack(id, Number(dir));
    });
  });
}

function bindAuthUI() {
  const session = Auth.session();
  const app = $("#app");
  const auth = $("#authScreen");
  if (!session) {
    app?.classList.add("hidden");
    auth?.classList.remove("hidden");
  } else {
    auth?.classList.add("hidden");
    app?.classList.remove("hidden");
    const av = $("#avatarBtn");
    if (av) av.textContent = session.avatar || "V";
  }

  $("#loginForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#loginEmail").value;
    const pass = $("#loginPass").value;
    const res = Auth.login(email, pass);
    const err = $("#authError");
    if (!res.ok) { err.textContent = res.error; return; }
    err.textContent = "";
    location.reload();
  });
  $("#registerForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#regName").value;
    const email = $("#regEmail").value;
    const pass = $("#regPass").value;
    const res = Auth.register(email, pass, name);
    const err = $("#authError");
    if (!res.ok) { err.textContent = res.error; return; }
    err.textContent = "";
    location.reload();
  });
  $("#showRegister")?.addEventListener("click", () => {
    $("#loginForm").classList.add("hidden");
    $("#registerForm").classList.remove("hidden");
    $("#authError").textContent = "";
  });
  $("#showLogin")?.addEventListener("click", () => {
    $("#registerForm").classList.add("hidden");
    $("#loginForm").classList.remove("hidden");
    $("#authError").textContent = "";
  });

  $("#avatarBtn")?.addEventListener("click", () => {
    $("#profileMenu")?.classList.toggle("hidden");
  });
  $("#logoutBtn")?.addEventListener("click", () => {
    Auth.logout();
    location.reload();
  });
}

function bindCookies() {
  const bar = $("#cookieBar");
  if (!bar) return;
  if (Cookie.consent() != null || localStorage.getItem("vx_consent") != null) {
    bar.classList.add("hidden");
    return;
  }
  $("#cookieAccept")?.addEventListener("click", () => {
    Cookie.accept();
    bar.classList.add("hidden");
  });
  $("#cookieReject")?.addEventListener("click", () => {
    Cookie.reject();
    bar.classList.add("hidden");
  });
}

function bindPlayer() {
  $("#playerClose")?.addEventListener("click", () => Player.close());
  $("#playerNext")?.addEventListener("click", () => Player.nextSource());
  $("#playerReload")?.addEventListener("click", () => Player.reload());
  $("#playerOverlay")?.addEventListener("click", (e) => {
    if (e.target.id === "playerOverlay") Player.close();
  });
  $("#mangaClose")?.addEventListener("click", () => MangaReader.close());
  $("#mangaNext")?.addEventListener("click", () => MangaReader.next());
  $("#mangaPrev")?.addEventListener("click", () => MangaReader.prev());
  $("#mangaOverlay")?.addEventListener("click", (e) => {
    if (e.target.id === "mangaOverlay") MangaReader.close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { Player.close(); MangaReader.close(); }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindAuthUI();
  bindCookies();
  if (!Auth.session()) return;
  bindNav();
  bindPlayer();
  renderHome("Tous");
});
