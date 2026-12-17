const Store = {
  _data: {
    watchlist: [],
    progress: {},
    prefs: { autoplay: true, skipIntro: true, mangaMode: "scroll", lang: "fr" },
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
          this._persistLocal();
        } else if (!data) {
          await this._upsert();
        }
      } catch (e) {
        console.warn("Store remote", e);
      }
    }
    this._ready = true;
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
};

window.Store = Store;
