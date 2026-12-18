/**
 * Auth Supabase — nom d'utilisateur (email synthétique en interne)
 * username → username@vx.local
 */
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

  toEmail(username) {
    const u = String(username || "").trim().toLowerCase()
      .replace(/@.*/g, "")
      .replace(/[^a-z0-9._-]/g, "")
      .slice(0, 32);
    if (!u || u.length < 3) return null;
    return u + "@vx.local";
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
        if (this._user) Cookie.set("vx_uid", this._user.id, 30);
        else Cookie.remove("vx_uid");
      });
      if (this._user) Cookie.set("vx_uid", this._user.id, 30);
      else Cookie.remove("vx_uid");
      return this._user;
    })();
    return this._ready;
  },

  _mapUser(user, session) {
    const meta = user.user_metadata || {};
    const email = user.email || "";
    const fromEmail = email.endsWith("@vx.local") ? email.replace(/@vx\.local$/, "") : null;
    return {
      id: user.id,
      email,
      username: meta.username || meta.name || fromEmail || email.split("@")[0],
      name: meta.name || meta.username || fromEmail || email.split("@")[0],
      access_token: session?.access_token || null,
    };
  },

  _friendlyError(msg) {
    const m = String(msg || "").toLowerCase();
    if (/already\s*registered|user\s*already|email\s*already|already\s*been\s*registered/.test(m))
      return "Ce pseudo existe déjà — utilise Connexion (pas Créer un compte).";
    if (/invalid\s*login|invalid\s*credentials|wrong\s*password/.test(m))
      return "Pseudo ou mot de passe incorrect.";
    if (/email\s*not\s*confirmed|confirm/.test(m))
      return "E-mail non confirmé. Dans Supabase : Auth → Providers → Email → désactive Confirm email.";
    if (/rate\s*limit|too\s*many/.test(m))
      return "Trop d'essais — attends une minute.";
    return msg || "Erreur de connexion.";
  },

  async register(username, password, displayName) {
    username = String(username || "").trim();
    displayName = String(displayName || username).trim();
    if (!this.configured()) return { ok: false, error: "Backend non configuré." };
    const email = this.toEmail(username);
    if (!email) return { ok: false, error: "Pseudo : 3–32 caractères (lettres, chiffres, . _ -)." };
    if (!password || password.length < 6) return { ok: false, error: "Mot de passe : 6 caractères minimum." };

    const sb = this.client();
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: email.replace(/@vx\.local$/, ""),
          name: displayName,
        },
      },
    });

    if (error) {
      const m = String(error.message || "").toLowerCase();
      if (/already\s*registered|user\s*already|email\s*already|already\s*been\s*registered/.test(m)) {
        const loginRes = await this.login(username, password);
        if (loginRes.ok) return { ...loginRes, recovered: true };
        return {
          ok: false,
          error: "Ce pseudo existe déjà. Passe en Connexion et entre le bon mot de passe.",
          exists: true,
        };
      }
      return { ok: false, error: this._friendlyError(error.message) };
    }

    if (data.session?.user) {
      this._user = this._mapUser(data.session.user, data.session);
      Cookie.set("vx_uid", this._user.id, 30);
      Cookie.set("vx_user", this._user.username, 30);
      await this._syncServerCookie(data.session.access_token);
      return { ok: true, user: this._user };
    }
    if (data.user && !data.session) {
      const loginRes = await this.login(username, password);
      if (loginRes.ok) return loginRes;
      return {
        ok: true,
        user: null,
        needsConfirm: true,
        message: "Compte créé. Désactive la confirmation e-mail dans Supabase (Auth → Providers → Email).",
      };
    }
    return {
      ok: true,
      user: null,
      needsConfirm: true,
      message: "Compte créé. Si la confirmation e-mail est active sur Supabase, désactive-la (Auth → Providers → Email).",
    };
  },

  async login(username, password) {
    username = String(username || "").trim();
    if (!this.configured()) return { ok: false, error: "Backend non configuré." };
    const email = this.toEmail(username);
    if (!email || !password) return { ok: false, error: "Pseudo et mot de passe requis." };

    const sb = this.client();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: this._friendlyError(error.message) };
    this._user = this._mapUser(data.user, data.session);
    Cookie.set("vx_uid", this._user.id, 30);
    Cookie.set("vx_user", this._user.username, 30);
    await this._syncServerCookie(data.session?.access_token);
    return { ok: true, user: this._user };
  },

  async logout() {
    if (this.configured()) {
      try { await this.client().auth.signOut(); } catch {}
    }
    this._user = null;
    Cookie.remove("vx_uid");
    Cookie.remove("vx_user");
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
