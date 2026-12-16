const Auth = {
  _client: null,
  _user: null,
  _ready: null,

  configured() {
    const c = window.VORTEX_CONFIG || {};
    return !!(c.SUPABASE_URL && c.SUPABASE_ANON_KEY && window.supabase);
  },

  client() {
    if (this._client) return this._client;
    if (!this.configured()) return null;
    const { SUPABASE_URL, SUPABASE_ANON_KEY } = window.VORTEX_CONFIG;
    this._client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: window.localStorage,
      },
    });
    return this._client;
  },

  async init() {
    if (this._ready) return this._ready;
    this._ready = (async () => {
      if (!this.configured()) {
        this._user = null;
        return null;
      }
      const sb = this.client();
      const { data } = await sb.auth.getSession();
      this._user = data?.session?.user
        ? this._mapUser(data.session.user, data.session)
        : null;
      sb.auth.onAuthStateChange((_event, session) => {
        this._user = session?.user ? this._mapUser(session.user, session) : null;
      });
      if (this._user) Cookie.set("vx_uid", this._user.id, 30);
      else Cookie.remove("vx_uid");
      return this._user;
    })();
    return this._ready;
  },

  _mapUser(user, session) {
    const meta = user.user_metadata || {};
    return {
      id: user.id,
      email: user.email,
      name: meta.name || meta.full_name || (user.email || "").split("@")[0],
      avatar: (meta.name || user.email || "V").charAt(0).toUpperCase(),
      access_token: session?.access_token || null,
    };
  },

  session() {
    return this._user;
  },

  async register(email, password, name) {
    email = (email || "").trim().toLowerCase();
    name = (name || "").trim();
    if (!this.configured()) {
      return {
        ok: false,
        error:
          "Backend non configuré. Ajoute SUPABASE_URL et SUPABASE_ANON_KEY dans js/config.js.",
      };
    }
    if (!email || !password || !name) return { ok: false, error: "Tous les champs sont requis." };
    if (password.length < 6) return { ok: false, error: "Mot de passe : 6 caractères minimum." };

    const sb = this.client();
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) return { ok: false, error: error.message };

    if (data.session?.user) {
      this._user = this._mapUser(data.session.user, data.session);
      Cookie.set("vx_uid", this._user.id, 30);
      await this._syncServerCookie(data.session.access_token);
      return { ok: true, user: this._user };
    }
    return {
      ok: true,
      user: null,
      needsConfirm: true,
      message: "Compte créé. Vérifie ton e-mail si la confirmation est activée, puis connecte-toi.",
    };
  },

  async login(email, password) {
    email = (email || "").trim().toLowerCase();
    if (!this.configured()) {
      return {
        ok: false,
        error: "Backend non configuré. Ajoute SUPABASE_URL et SUPABASE_ANON_KEY dans js/config.js.",
      };
    }
    if (!email || !password) return { ok: false, error: "E-mail et mot de passe requis." };

    const sb = this.client();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    this._user = this._mapUser(data.user, data.session);
    Cookie.set("vx_uid", this._user.id, 30);
    await this._syncServerCookie(data.session.access_token);
    return { ok: true, user: this._user };
  },

  async logout() {
    if (this.configured()) {
      try {
        await this.client().auth.signOut();
      } catch {}
    }
    this._user = null;
    Cookie.remove("vx_uid");
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {}
  },

  async _syncServerCookie(accessToken) {
    if (!accessToken) return;
    try {
      await fetch("/api/auth/session", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ access_token: accessToken }),
      });
    } catch {}
  },
};

window.Auth = Auth;
