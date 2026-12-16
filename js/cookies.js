const Cookie = {
  set(name, value, days = 365) {
    const maxAge = days * 86400;
    document.cookie =
      `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
  },
  get(name) {
    const key = encodeURIComponent(name) + "=";
    for (const part of document.cookie.split(";")) {
      const p = part.trim();
      if (p.startsWith(key)) return decodeURIComponent(p.slice(key.length));
    }
    return null;
  },
  remove(name) {
    document.cookie = `${encodeURIComponent(name)}=; path=/; max-age=0; SameSite=Lax`;
  },
  consent() {
    return this.get("vx_consent") || localStorage.getItem("vx_consent");
  },
  accept() {
    this.set("vx_consent", "1", 365);
    localStorage.setItem("vx_consent", "1");
  },
  reject() {
    this.set("vx_consent", "0", 365);
    localStorage.setItem("vx_consent", "0");
  },
  remember(key, value) {
    if (this.consent() === "0") return;
    try {
      localStorage.setItem("vx_" + key, JSON.stringify(value));
      this.set("vx_" + key, typeof value === "string" ? value : JSON.stringify(value), 30);
    } catch {}
  },
  recall(key, fallback = null) {
    try {
      const raw = localStorage.getItem("vx_" + key);
      if (raw != null) return JSON.parse(raw);
    } catch {}
    const c = this.get("vx_" + key);
    if (c == null) return fallback;
    try {
      return JSON.parse(c);
    } catch {
      return c;
    }
  },
};
window.Cookie = Cookie;
