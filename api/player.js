import { hasDb, redis, sha, key, validClass, tooMany, strike } from './_db.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!hasDb()) return res.status(503).json({ nodb: true });
  try {
    const { op, cls, pin, data } = req.body || {}; const name = String(req.body?.name || '').trim().slice(0, 24);
    if (!validClass(cls) || !name || !/^\d{4}$/.test(String(pin))) return res.status(400).json({ error: 'bad input' });
    const id = name.toLowerCase(), lock = `wbw:try:${cls}:${sha(id).slice(0, 16)}`, hash = sha(`${cls}|${id}|${pin}`);
    if (await tooMany(lock, 8)) return res.status(429).json({ error: 'slow down' });
    const raw = await redis('HGET', key(cls), id), cur = raw ? JSON.parse(raw) : null;
    if (cur && cur.hash !== hash) { await strike(lock, 600); return res.status(403).json({ error: 'pin' }); }
    if (op === 'login') { if (!cur) return res.status(200).json({ player: null }); const { hash: _, ...player } = cur; return res.status(200).json({ player }); }
    if (op === 'save') {
      const n = (v, max) => Math.max(0, Math.min(max, Number(v) || 0)), words = a => (Array.isArray(a) ? a : []).slice(0, 80).map(w => String(w).slice(0, 30));
      const clean = { name, hash, avatar: n(data?.avatar, 5), hat: data?.hat ? String(data.hat).slice(0, 12) : null, hats: words(data?.hats), coins: n(data?.coins, 99999), lv: {}, miss: {}, days: words(data?.days), t: Date.now() };
      for (const i of [1, 2, 3, 4, 5]) { const l = data?.lv?.[i]; if (l) clean.lv[i] = { done: words(l.done), stars: n(l.stars, 3), plays: n(l.plays, 999), wrong: n(l.wrong, 9999) }; }
      for (const [w, c] of Object.entries(data?.miss || {}).slice(0, 80)) clean.miss[String(w).slice(0, 30)] = n(c, 999);
      Object.assign(clean, { w: {}, cov: {}, best: {}, xp: n(data?.xp, 999999), goals: n(data?.goals, 999999), num: n(data?.num, 99), cup: n(data?.cup, 1) });
      for (const [w, m] of Object.entries(data?.w || {}).slice(0, 80)) clean.w[String(w).slice(0, 30)] = { s: n(m?.s, 5), n: n(m?.n, 9999), x: n(m?.x, 9999), h: n(m?.h, 2) };
      for (const i of [1, 2, 3, 4, 5]) { if (data?.cov?.[i]) clean.cov[i] = words(data.cov[i]); if (data?.best?.[i]) clean.best[i] = n(data.best[i], 99999); }
      await redis('HSET', key(cls), id, JSON.stringify(clean)); return res.status(200).json({ ok: true });
    }
    res.status(400).json({ error: 'op' });
  } catch (e) { console.error(e); res.status(500).json({ error: 'db' }); }
}
