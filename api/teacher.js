import { hasDb, redis, key, sha, validClass, allPlayers, tooMany, strike } from './_db.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!hasDb()) return res.status(503).json({ nodb: true });
  const code = process.env.TEACHER_CODE; if (!code) return res.status(501).json({ nocode: true });
  try {
    const lock = 'wbw:try:teacher:' + sha(String(req.headers['x-forwarded-for'] || '').split(',')[0]).slice(0, 16);
    if (await tooMany(lock, 10)) return res.status(429).json({ error: 'slow down' });
    if (sha(String(req.body?.code || '')) !== sha(code)) { await strike(lock, 900); return res.status(403).json({ error: 'code' }); }
    const { cls, remove, reset } = req.body; if (!validClass(cls)) return res.status(400).json({ error: 'class' });
    if (remove) await redis('HDEL', key(cls), String(remove).trim().toLowerCase());
    if (reset) { const id = String(reset).trim().toLowerCase(), raw = await redis('HGET', key(cls), id); if (raw) { await redis('HSET', key(cls), id, JSON.stringify({ ...JSON.parse(raw), hash: sha(`${cls}|${id}|0000`) })); await redis('DEL', `wbw:try:${cls}:${sha(id).slice(0, 16)}`); } }
    res.status(200).json({ players: (await allPlayers(cls)).map(({ hash, ...p }) => p) });
  } catch (e) { console.error(e); res.status(500).json({ error: 'db' }); }
}
