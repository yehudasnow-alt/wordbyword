// מד כיתתי: סכומים בלבד, בלי שמות.
import { hasDb, validClass, allPlayers } from './_db.js';
export default async function handler(req, res) {
  if (!hasDb()) return res.status(503).json({ nodb: true });
  if (!validClass(req.query.cls)) return res.status(400).json({ error: 'class' });
  try { const a = await allPlayers(req.query.cls); res.setHeader('cache-control', 's-maxage=20'); res.status(200).json({ players: a.length, goals: a.reduce((s, p) => s + (Number(p.goals) || 0), 0) }); }
  catch (e) { console.error(e); res.status(500).json({ error: 'db' }); }
}
