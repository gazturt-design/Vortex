export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ error: "method" });
  }
  res.setHeader(
    "Set-Cookie",
    "vx_access=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
  );
  return res.status(200).json({ ok: true });
}
