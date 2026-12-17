// שמירת התקדמות: תמיד במכשיר, וגם בענן אם מחובר מסד נתונים.
export const DEMO = new URLSearchParams(location.search).has('demo');
const KEY = c => `wbw:player:${c}`;
export let P = null;            // השחקן הנוכחי
export let cloud = 'unknown';   // 'on' | 'off' | 'unknown'
let cls, timer, dirty = false;
const fresh = (name, avatar) => ({ name, avatar, hat: null, hats: [], coins: 0, lv: {}, miss: {}, days: [], t: Date.now() });
async function api(body, url = '/api/player') {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); return { status: r.status, ...j };
}
export function resume(c) {
  cls = c; if (DEMO) { P = fresh('אורח', 1); P.coins = 500; return P; }
  try { const o = JSON.parse(localStorage.getItem(KEY(c)) || 'null'); if (o?.name) { P = o; return P; } } catch {}
  return P = null;
}
// כניסה: אם קיים בענן טוענים, אחרת יוצרים
export async function login(c, name, pin, avatar) {
  cls = c; name = name.trim().replace(/\s+/g, ' ');
  let r; try { r = await api({ op: 'login', cls: c, name, pin }); } catch { r = { status: 0 }; }
  if (r.status === 403) return { error: 'השם הזה כבר תפוס, והקוד לא מתאים. נסה קוד אחר או הוסף אות לשם.' };
  if (r.status === 429) return { error: 'יותר מדי ניסיונות. חכה כמה דקות ונסה שוב.' };
  if (r.status === 200) { cloud = 'on'; P = r.player ? { ...fresh(name, avatar), ...r.player } : fresh(name, avatar); }
  else { cloud = 'off'; P = fresh(name, avatar); }
  P.name = name; P.pin = pin; save(true); return { ok: true, back: !!r.player };
}
export function save(now) {
  if (!P || DEMO) return; P.t = Date.now();
  const d = new Date().toLocaleDateString('en-CA'); if (!P.days.includes(d)) P.days = [...P.days, d].slice(-60);
  try { localStorage.setItem(KEY(cls), JSON.stringify(P)); } catch {}
  dirty = true; clearTimeout(timer); timer = setTimeout(push, now ? 0 : 2500);
}
async function push() {
  if (!dirty || !P) return; dirty = false; const { pin, ...data } = P;
  try { const r = await api({ op: 'save', cls, name: P.name, pin, data }); cloud = r.status === 200 ? 'on' : 'off'; if (r.status >= 500 && !r.nodb) dirty = true; } catch { dirty = true; cloud = 'off'; }
}
addEventListener('visibilitychange', () => { if (document.hidden) push(); }); addEventListener('online', push);
export function logout() { try { localStorage.removeItem(KEY(cls)); } catch {} P = null; }
export async function classStats(c) { if (DEMO) return null; try { const r = await fetch('/api/class?cls=' + c); return r.ok ? await r.json() : null; } catch { return null; } }
export const lv = n => (P.lv[n] ||= { done: [], stars: 0, plays: 0, wrong: 0 });
// כמה שלבים כל מילה עברה (0-5)
export const power = en => [1, 2, 3, 4, 5].filter(n => P.lv[n] && (P.lv[n].stars || P.lv[n].done.includes(en))).length;
export const totalStars = () => [1, 2, 3, 4, 5].reduce((s, n) => s + (P.lv[n]?.stars || 0), 0);
