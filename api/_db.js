// חיבור ל-Upstash Redis דרך REST. המשתנים מוזרקים אוטומטית ע"י Vercel.
import { createHash } from 'node:crypto';
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const hasDb = () => !!(URL_ && TOKEN);
export async function redis(...cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json(); if (!r.ok || j.error) throw new Error(j.error || 'redis ' + r.status); return j.result;
}
export const sha = s => createHash('sha256').update(s).digest('hex');
export const key = c => `wbw:class:${c}`;           // hash: שם -> JSON
export const validClass = c => [8, 9].includes(Number(c));
export const stars = p => Object.values(p.lv || {}).reduce((s, l) => s + (Number(l?.stars) || 0), 0);
// הגבלת ניסיונות: true אם עברו את המכסה
export async function tooMany(k, max) { const n = Number(await redis('GET', k)) || 0; return n >= max; }
export async function strike(k, sec) { const n = await redis('INCR', k); if (n === 1) await redis('EXPIRE', k, sec); }
export async function allPlayers(c) { const a = (await redis('HVALS', key(c))) || []; return a.map(v => { try { return JSON.parse(v); } catch { return null; } }).filter(Boolean); }
