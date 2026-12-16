const Auth = {
  USERS_KEY: "vx_users",
  SESSION_KEY: "vx_session",

  users() {
    try { return JSON.parse(localStorage.getItem(this.USERS_KEY) || "{}"); }
    catch { return {}; }
  },
  saveUsers(u) { localStorage.setItem(this.USERS_KEY, JSON.stringify(u)); },

  session() {
    try {
      const raw = localStorage.getItem(this.SESSION_KEY) || Cookie.get("vx_session");
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },
  setSession(user) {
    const data = { email: user.email, name: user.name, avatar: user.name.charAt(0).toUpperCase() };
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(data));
    if (Cookie.consent() !== "0") Cookie.set("vx_session", JSON.stringify(data), 30);
    return data;
  },
  clearSession() {
    localStorage.removeItem(this.SESSION_KEY);
    Cookie.remove("vx_session");
  },

  register(email, password, name) {
    email = (email || "").trim().toLowerCase();
    name = (name || "").trim();
    if (!email || !password || !name) return { ok: false, error: "Tous les champs sont requis." };
    if (password.length < 4) return { ok: false, error: "Mot de passe trop court." };
    const users = this.users();
    if (users[email]) return { ok: false, error: "Cet e-mail existe déjà." };
    users[email] = { password, name };
    this.saveUsers(users);
    return { ok: true, user: this.setSession({ email, name }) };
  },

  login(email, password) {
    email = (email || "").trim().toLowerCase();
    if (!email || !password) return { ok: false, error: "E-mail et mot de passe requis." };
    const users = this.users();
    if (!users[email] || users[email].password !== password) {
      return { ok: false, error: "Identifiants incorrects." };
    }
    return { ok: true, user: this.setSession({ email, name: users[email].name }) };
  },

  logout() { this.clearSession(); }
};
window.Auth = Auth;
