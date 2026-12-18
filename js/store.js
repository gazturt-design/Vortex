/**
 * État utilisateur ancré au compte Supabase.
 * Table: user_state — Fallback localStorage.
 */
const Store = {
  _data: {
    watchlist: [],
    progress: {},
    prefs: {
      autoplay: true,
      skipIntro: true,
      mangaMode: "scroll",
      lang: "fr",
    },
    manga: {},
    profiles: [],
    activeProfile: null,
  },
  _userId: null,
  _ready: false,

  async init(user) {
    this._userId = user?.id || null;
    if (!this._userId) {
      this._ready = true;
      return this._data;
    }
    try {
      const raw = localStorage.getItem("vx_state_" + this._userId);
      if (raw) Object.assign(this._data, JSON.parse(raw));
    } catch {}
    if (Auth.configured?.() && Auth.client) {
      try {
        const sb = Auth.client();
        const { data, error } = await sb
          .from("user_state")
          .select("*")
          .eq("user_id", this._userId)
          .maybeSingle();
        if (!error && data) {
          this._data.watchlist = data.watchlist || [];
          this._data.progress = data.progress || {};
          this._data.prefs = { ...this._data.prefs, ...(data.prefs || {}) };
          this._data.manga = data.manga || {};
          this._data.profiles = data.profiles || [];
          this._data.activeProfile = data.active_profile || null;
        } else if (error && String(error.message || "").includes("relation")) {
          console.warn("Table user_state absente — local only.");
        } else if (!data && !error) {
          await this._upsert();
        }
      } catch (e) {
        console.warn("Store remote", e);
      }
    }
    if (!this._data.profiles.length && user) {
      this._data.profiles = [
        {
          id: "main",
          name: user.name || user.email?.split("@")[0] || "Moi",
          avatar: (user.name || "V")[0].toUpperCase(),
          color: "#e50914",
        },
      ];
      this._data.activeProfile = "main";
      await this._upsert();
    }
    this._ready = true;
    this._persistLocal();
    return this._data;
  },

  _persistLocal() {
    if (!this._userId) return;
    try {
      localStorage.setItem("vx_state_" + this._userId, JSON.stringify(this._data));
    } catch {}
  },

  async _upsert() {
    this._persistLocal();
    if (!this._userId || !Auth.configured?.()) return;
    try {
      const sb = Auth.client();
      await sb.from("user_state").upsert({
        user_id: this._userId,
        watchlist: this._data.watchlist,
        progress: this._data.progress,
        prefs: this._data.prefs,
        manga: this._data.manga,
        profiles: this._data.profiles,
        active_profile: this._data.activeProfile,
        updated_at: new Date().toISOString(),
      });
    } catch (e) {
      console.warn("Store upsert", e);
    }
  },

  inList(id) {
    return this._data.watchlist.some((x) => String(x.id) === String(id));
  },
  async toggleList(item) {
    const id = String(item.id);
    if (this.inList(id)) {
      this._data.watchlist = this._data.watchlist.filter((x) => String(x.id) !== id);
    } else {
      this._data.watchlist.unshift({
        id: item.id,
        title: item.title,
        type: item.type,
        poster: item.poster || "",
        t: Date.now(),
      });
    }
    await this._upsert();
    return this.inList(id);
  },
  watchlist() {
    return this._data.watchlist.slice();
  },

  setProgress(payload) {
    const id = String(payload.id);
    this._data.progress[id] = {
      id: payload.id,
      title: payload.title,
      type: payload.type,
      poster: payload.poster || "",
      season: payload.season || 1,
      episode: payload.episode || 1,
      pct: payload.pct || 0,
      sourceIndex: payload.sourceIndex || 0,
      t: Date.now(),
    };
    this._upsert();
  },
  getProgress(id) {
    return this._data.progress[String(id)] || null;
  },
  continueList(limit = 20) {
    return Object.values(this._data.progress)
      .sort((a, b) => (b.t || 0) - (a.t || 0))
      .slice(0, limit);
  },

  prefs() {
    return this._data.prefs;
  },
  async setPref(key, value) {
    this._data.prefs[key] = value;
    await this._upsert();
  },

  setManga(slug, data) {
    this._data.manga[slug] = { ...(this._data.manga[slug] || {}), ...data, t: Date.now() };
    this._upsert();
  },
  getManga(slug) {
    return this._data.manga[slug] || null;
  },

  profiles() {
    return this._data.profiles.slice();
  },
  activeProfile() {
    return (
      this._data.profiles.find((p) => p.id === this._data.activeProfile) ||
      this._data.profiles[0] ||
      null
    );
  },
  async setActiveProfile(id) {
    this._data.activeProfile = id;
    await this._upsert();
  },
  async addProfile(name, color) {
    if (this._data.profiles.length >= 5) return null;
    const id = "p_" + Date.now();
    const COLORS = ["#e50914", "#1a73e8", "#00a86b", "#f5a623", "#9b59b6"];
    this._data.profiles.push({
      id,
      name: name.trim().slice(0, 20),
      avatar: name.trim().charAt(0).toUpperCase() || "P",
      color: color || COLORS[this._data.profiles.length % COLORS.length],
    });
    await this._upsert();
    return id;
  },
  async removeProfile(id) {
    if (this._data.profiles.length <= 1) return false;
    this._data.profiles = this._data.profiles.filter((p) => p.id !== id);
    if (this._data.activeProfile === id) {
      this._data.activeProfile = this._data.profiles[0]?.id || null;
    }
    await this._upsert();
    return true;
  },
};

window.Store = Store;
