export default async function handler(req, res) {
  const cookie = req.headers.cookie || "";
  const m = cookie.match(/(?:^|;\s*)vx_access=([^;]+)/);
  const token = m ? decodeURIComponent(m[1]) : null;
  if (!token) return res.status(401).json({ user: null });

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return res.status(503).json({ error: "SUPABASE env missing on server" });

  try {
    const r = await fetch(`${url}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: key,
      },
    });
    if (!r.ok) return res.status(401).json({ user: null });
    const user = await r.json();
    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.email?.split("@")[0],
      },
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
