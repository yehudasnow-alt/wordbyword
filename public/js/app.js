import { CLASSES } from './words.js';
import { AVATARS, HATS, avatarSVG, wordMonster } from './monsters.js';
import { ICONS, boss } from './art.js';
import { backdrop, burst, rain, paint } from './scene.js';
import { sfx, say, prefs, savePrefs, setMood, hasVoice } from './audio.js';
import * as S from './store.js';

const app = document.getElementById('app'), live = document.getElementById('live');
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const wait = ms => new Promise(r => setTimeout(r, ms));
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
const COIN = '<i class="coin" aria-hidden="true"></i>';
const star = on => `<svg class="star ${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z"/></svg>`;
export const speaker = (w, label = 'השמע') => `<button class="spk" data-say="${esc(w)}" aria-label="${label}">${SPK}</button>`;

const LEVELS = {
  1: { name: 'עמק הביצים', verb: 'להכיר', how: 'הקש על ביצה והיא נבקעת מיד. בפנים מחכה יצור שמלמד אותך מילה. אחר כך תגלה מי מהם הוא מי.', file: 'l1' },
  2: { name: 'קרב הבלונים', verb: 'לזהות', how: 'למעלה כתובה מילה בעברית. כוון וירה על הבלון עם המילה הנכונה באנגלית.', file: 'l2' },
  3: { name: 'המרוץ הגדול', verb: 'להגיב מהר', how: 'מופיעה מילה באנגלית. בחר מסלול ועבור בשער עם התרגום הנכון. אפשר בחצים, בהחלקה או בהקשה.', file: 'l3' },
  4: { name: 'גשר האותיות', verb: 'לאיית', how: 'הקש על האותיות לפי הסדר. כל אות היא קרש בגשר, עד שעוברים לצד השני.', file: 'l4' },
  5: { name: 'הקרב בשכחן', verb: 'להשתמש', how: 'השכחן גנב מילים ממשפטים. השלם כל משפט ותחזיר לו מכה!', file: 'l5' },
};
let C = null, cleanup = [], W = [];
const DEMO_N = 6;
function screen(cls, html) { cleanup.forEach(f => f()); cleanup = []; app.className = cls; app.innerHTML = html; scrollTo(0, 0); return app; }
const on = (q, fn, root = app) => root.querySelectorAll(q).forEach(b => b.addEventListener('click', e => { sfx.tap(); fn(b, e); }));
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) { e.stopPropagation(); say(b.dataset.say); b.classList.remove('ping'); void b.offsetWidth; b.classList.add('ping'); } });
const theme = k => C.id === 9 ? ({ map: 'dusk', sky: 'skydusk', river: 'riverdusk' })[k] : ({ map: 'meadow', sky: 'sky', river: 'river' })[k];

// ---------- כניסה ----------
function portal() {
  screen('portal', `<h1>Word by Word</h1><p class="lead">לאיזו כיתה נכנסים?</p><div class="gates">${[8, 9].map(c => `<a class="gate g${c}" href="/${c}${location.search}"><span class="gate-art">${avatarSVG(c === 8 ? 1 : 4, null, 'happy')}</span><b>${CLASSES[c].name}</b><small>${CLASSES[c].words.length} מילים</small></a>`).join('')}</div>`);
  cleanup.push(backdrop(app, 'meadow', { horizon: .62 }));
}
function login() {
  let av = Math.floor(Math.random() * 6);
  screen('login', `<form class="panel login-form" autocomplete="off"><h1>${C.name}</h1><p>בחר דמות, והיא תצא איתך להרפתקה.</p>
  <div class="avatars" role="radiogroup" aria-label="דמות">${AVATARS.map(a => `<button type="button" role="radio" aria-checked="${a.id === av}" class="av" data-a="${a.id}" aria-label="${a.name}">${avatarSVG(a.id)}<span>${a.name}</span></button>`).join('')}</div>
  <div class="fields"><label>איך קוראים לך?<input name="name" maxlength="20" required placeholder="שם פרטי או כינוי"></label>
  <label>קוד סודי, 4 ספרות<input name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required placeholder="1234" dir="ltr"></label></div>
  <p class="hint">עם השם והקוד אפשר להמשיך מכל טלפון או מחשב. כבר שיחקת? כתוב את אותם פרטים.</p><p class="err" role="alert"></p><button class="btn big">יוצאים לדרך</button></form>`);
  cleanup.push(backdrop(app, theme('map')));
  on('.av', b => { av = +b.dataset.a; app.querySelectorAll('.av').forEach(x => x.setAttribute('aria-checked', x === b)); });
  app.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, btn = f.querySelector('.btn.big'), err = f.querySelector('.err'); if (!/^\d{4}$/.test(f.elements.pin.value)) { err.textContent = 'הקוד צריך להיות בדיוק 4 ספרות.'; return; }
    btn.disabled = true; btn.textContent = 'רגע...'; const r = await S.login(C.id, f.elements.name.value, f.elements.pin.value, av);
    if (r.error) { err.textContent = r.error; btn.disabled = false; btn.textContent = 'יוצאים לדרך'; return; } sfx.win(); map();
  });
}

// ---------- מפה ----------
const unlocked = n => S.DEMO || n === 1 || S.P.lv[n - 1]?.stars > 0;
const bar = () => `<header class="top"><div class="me"><span class="me-av">${avatarSVG(S.P.avatar, S.P.hat)}</span><b>${esc(S.P.name)}</b></div><div class="stats"><span class="chip" aria-label="כוכבים">${star(1)}<b>${S.totalStars()}/15</b></span><span class="chip" aria-label="מטבעות">${COIN}<b>${S.P.coins}</b></span></div></header>`;
function map() {
  setMood('map'); const P = S.P, tall = innerHeight > innerWidth * 1.05;
  const pos = tall ? [[74, 76], [27, 64], [72, 51], [28, 39], [66, 26]] : innerHeight < 560 ? [[87, 60], [69, 38], [50, 58], [31, 36], [12, 56]] : [[87, 72], [69, 47], [50, 70], [31, 45], [12, 66]];
  const cur = [1, 2, 3, 4, 5].find(n => unlocked(n) && !P.lv[n]?.stars) || 5;
  const road = pos.map((p, i) => i ? `C${(pos[i - 1][0] + p[0]) / 2} ${pos[i - 1][1]} ${(pos[i - 1][0] + p[0]) / 2} ${p[1]} ${p[0]} ${p[1]}` : `M${p}`).join(' ');
  const done = P.lv[5]?.stars > 0;
  screen('map', `${bar()}<svg class="road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${road}" class="r1"/><path d="${road}" class="r2"/></svg>
  <nav class="nodes" aria-label="שלבים">${[1, 2, 3, 4, 5].map((n, i) => { const L = P.lv[n], open = unlocked(n), part = L && !L.stars && L.done.length; return `<button class="node ${open ? '' : 'locked'} ${n === cur && !done ? 'cur' : ''}" data-n="${n}" style="left:${pos[i][0]}%;top:${pos[i][1]}%" aria-label="שלב ${n}: ${LEVELS[n].name}${open ? '' : ', נעול'}"><span class="isle"><span class="art">${ICONS[n]()}</span></span><span class="plate"><small>שלב ${n}</small><b>${LEVELS[n].name}</b><span class="st">${L?.stars ? [1, 2, 3].map(s => star(s <= L.stars)).join('') : part ? `<i class="mini"><i style="width:${L.done.length / W.length * 100}%"></i></i>` : open ? 'מתחילים!' : 'נעול'}</span></span>${n === cur ? `<span class="here">${avatarSVG(P.avatar, P.hat)}</span>` : ''}</button>`; }).join('')}</nav>
  <footer class="dock"><a class="btn gold" href="/${C.id}${location.search}">לליגה</a><button class="btn" data-go="album">אלבום היצורים</button><button class="btn" data-go="shop">חנות הכובעים</button><button class="btn" data-go="settings">הגדרות</button>${done ? '<button class="btn gold" data-go="cert">התעודה שלי</button>' : ''}</footer><p class="classbar" hidden></p>`);
  cleanup.push(backdrop(app, theme('map'), { horizon: tall ? .3 : .42, clouds: tall ? 5 : 8, trees: true }));
  on('.node', b => { const n = +b.dataset.n; if (unlocked(n)) intro(n); else { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); toast(`קודם מסיימים את שלב ${n - 1}`); } });
  on('[data-go]', b => ({ album, shop, settings, cert })[b.dataset.go]());
  const rs = () => { if ((innerHeight > innerWidth * 1.05) !== tall) map(); }; addEventListener('resize', rs); cleanup.push(() => removeEventListener('resize', rs));
  const cb = app.querySelector('.classbar'); S.classStats(C.id).then(s => { if (!s || s.goals < 1 || !cb.isConnected) return; const goal = Math.ceil((s.goals + 1) / 250) * 250; cb.hidden = false; cb.innerHTML = `<span>${C.name} אספה ביחד <b>${s.goals}</b> שערים. היעד הבא: ${goal}</span><i class="mini"><i style="width:${s.goals / goal * 100}%"></i></i>`; });
}
export function toast(t, cls = '') { document.querySelector('.toast')?.remove(); const e = el(`<div class="toast ${cls}">${t}</div>`); document.body.append(e); live.textContent = e.textContent; setTimeout(() => e.remove(), 1700); }
function modal(html, cls = '') {
  const prev = document.activeElement, m = el(`<div class="veil"><section class="panel ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}</section></div>`); app.append(m); m.firstElementChild.focus();
  const close = () => { m.remove(); removeEventListener('keydown', k); prev?.focus?.(); }, k = e => e.key === 'Escape' && m.querySelector('[data-x]')?.click(); addEventListener('keydown', k); cleanup.push(() => removeEventListener('keydown', k));
  m.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { sfx.tap(); close(); }); m.close = close; return m;
}
function album() {
  const m = modal(`<div class="ph"><h2>אלבום היצורים</h2><button class="btn small" data-x>סגור</button></div><p class="hint">כל יצור שומר על מילה אחת, ומתחזק בכל שלב שהיא עוברת. הקש עליו כדי לשמוע.</p><div class="album">${W.map(w => { const p = S.power(w.en); return `<button class="mcard ${p ? '' : 'off'} ${p === 5 ? 'max' : ''}" ${p ? `data-say="${esc(w.en)}"` : 'disabled'}><span class="mpic">${wordMonster(w)}</span>${p ? `<b dir="ltr">${esc(w.en)}</b><span>${w.he} ${w.pic}</span>` : '<b>עוד לא בקע</b><span>&nbsp;</span>'}<i class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= p ? 'on' : ''}"></i>`).join('')}</i></button>`; }).join('')}</div>`, 'wide');
  return m;
}
function shop() {
  const draw = () => `<div class="ph"><h2>חנות הכובעים</h2><span class="chip">${COIN}<b>${S.P.coins}</b></span><button class="btn small" data-x>סגור</button></div><div class="shop">${HATS.map(h => { const own = S.P.hats.includes(h.id), worn = S.P.hat === h.id; return `<button class="hat ${worn ? 'worn' : ''}" data-h="${h.id}"><span class="mpic">${avatarSVG(S.P.avatar, h.id)}</span><b>${h.name}</b><span>${worn ? 'עליך עכשיו' : own ? 'לחבוש' : COIN + h.cost}</span></button>`; }).join('')}</div>`;
  const m = modal(draw(), 'wide'), box = m.firstElementChild;
  const bind = () => { box.querySelector('[data-x]').onclick = () => { m.close(); map(); }; on('.hat', b => { const h = HATS.find(x => x.id === b.dataset.h), P = S.P; if (P.hats.includes(h.id)) P.hat = P.hat === h.id ? null : h.id; else if (P.coins >= h.cost) { P.coins -= h.cost; P.hats.push(h.id); P.hat = h.id; sfx.win(); const r = b.getBoundingClientRect(); burst(r.x + r.width / 2, r.y + 60); } else return toast(`חסרים לך עוד ${h.cost - P.coins} מטבעות`); S.save(); box.innerHTML = draw(); bind(); }, box); }; bind();
}
function settings() {
  const m = modal(`<div class="ph"><h2>הגדרות</h2><button class="btn small" data-x>סגור</button></div>
  <label class="sw"><input type="checkbox" data-p="sound" ${prefs.sound ? 'checked' : ''}><span>צלילים והקראה</span></label><label class="sw"><input type="checkbox" data-p="music" ${prefs.music ? 'checked' : ''}><span>מוזיקת רקע</span></label>
  <p class="hint">${S.cloud === 'on' ? 'ההתקדמות נשמרת בענן. אפשר להמשיך מכל מכשיר עם השם והקוד.' : 'ההתקדמות נשמרת במכשיר הזה.'}${hasVoice() ? '' : ' במכשיר הזה לא נמצאה הקראה באנגלית, אז המילים יופיעו בכתב בלבד.'}</p><button class="btn" data-out>החלפת שחקן</button>`);
  m.querySelectorAll('[data-p]').forEach(i => i.onchange = () => { prefs[i.dataset.p] = i.checked; savePrefs(); });
  m.querySelector('[data-out]').onclick = () => { if (S.cloud === 'on' || confirm('ההתקדמות נשמרה רק במכשיר הזה ותימחק. להחליף שחקן?')) { S.logout(); location.href = '/' + C.id; } };
}
// ---------- שלב ----------
function intro(n) {
  const L = LEVELS[n], st = S.lv(n), left = !st.stars && st.done.length;
  const m = modal(`<div class="intro-art">${ICONS[n]()}</div><small class="kick">שלב ${n} מתוך 5</small><h2>${L.name}</h2><p>${L.how}</p>${left ? `<p class="hint">כבר עברת ${st.done.length} מילים. ממשיכים מאותו מקום.</p>` : ''}<div class="row"><button class="btn big" data-start>${left ? 'ממשיכים' : st.stars ? 'עוד סיבוב' : 'יאללה'}</button><button class="btn small ghost" data-x>חזרה</button></div>`, 'intro');
  const b = m.querySelector('[data-start]'); b.focus(); b.onclick = () => { sfx.hatch(); play(n); };
}
const PRAISE = ['מעולה!', 'בול!', 'איזה תותח!', 'יפה מאוד!', 'מדויק!', 'אש!', 'כל הכבוד!', 'וואו!'];
const CHEER = ['כמעט! המילה תחזור עוד מעט', 'לא נורא, ככה לומדים', 'קרוב! תהיה עוד הזדמנות', 'ממשיכים, אתה בדרך הנכונה'];
const CLASH = [['land', 'landing'], ['check', 'make sure'], ['amazing', 'exciting'], ['half', 'piece'], ['in half', 'part of'], ['flight', 'landing'], ['place', 'country']];
async function play(n) {
  const L = LEVELS[n], st = S.lv(n); if (!st.done.length) st.wrong = 0;
  if (st.done.length >= W.length) { st.done = []; st.wrong = 0; }
  const rest = W.filter(w => !st.done.includes(w.en)), missed = new Set(); let combo = 0, earned = 0, over = false, gone = false;
  screen('level l' + n, `<header class="hud"><button class="btn small" data-quit aria-label="חזרה למפה">✕</button><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${W.length}"><i></i><b dir="ltr"></b></div><span class="combo" hidden></span><span class="chip">${COIN}<b class="cn">${S.P.coins}</b></span></header><div class="stage"></div>`);
  const stage = app.querySelector('.stage'), bar = app.querySelector('.prog'), cb = app.querySelector('.combo');
  const hud = () => { bar.firstElementChild.style.width = st.done.length / W.length * 100 + '%'; bar.lastElementChild.textContent = `${st.done.length} / ${W.length}`; bar.setAttribute('aria-valuenow', st.done.length); cb.hidden = combo < 2; cb.textContent = `רצף ${combo}`; app.querySelector('.cn').textContent = S.P.coins; };
  hud(); on('[data-quit]', () => { S.save(true); map(); });
  let q = n === 1 ? [...rest] : shuffle(rest);
  const ctx = {
    stage, words: W, P: S.P, el, esc, shuffle, wait, say, sfx, speaker, burst, toast, theme, setMood, cls: C.id,
    get combo() { return combo; }, get alive() { return !gone; },
    backdrop: (t, o) => cleanup.push(backdrop(stage, t, o)), onExit: f => cleanup.push(f),
    queue: q, next: () => q.shift(), left: () => q.length,
    others(w, k) { const bad = new Set([w.en]); for (const p of CLASH) if (p.includes(w.en)) p.forEach(x => bad.add(x)); return shuffle(W.filter(x => !bad.has(x.en))).slice(0, k); },
    coins(k) { S.P.coins += k; earned += k; hud(); },
    right(w, x = innerWidth / 2, y = innerHeight / 2) { combo++; if (!st.done.includes(w.en)) st.done.push(w.en); S.mark(w.en, true, 1, 4); const c = 2 + Math.min(combo, 5); S.P.coins += c; earned += c; sfx.right(combo); burst(x, y); if (combo % 5 === 0) { toast(`רצף של ${combo}! בונוס 10 מטבעות`, 'hot'); this.coins(10); } else if (Math.random() < .45) toast(PRAISE[Math.floor(Math.random() * PRAISE.length)]); hud(); S.save(); },
    wrong(w, requeue = true) { combo = 0; st.wrong++; missed.add(w.en); S.mark(w.en, false); sfx.wrong(); if (requeue) q.splice(Math.min(q.length, 3), 0, w); if (Math.random() < .5) toast(CHEER[Math.floor(Math.random() * CHEER.length)]); hud(); S.save(); },
    finish() { if (over || gone) return; over = true; st.plays++; const acc = W.length / (W.length + st.wrong), s = acc >= .85 ? 3 : acc >= .62 ? 2 : 1; const first = !st.stars; st.stars = Math.max(st.stars, s); st.done = []; st.wrong = 0; const bonus = 20 + s * 10; S.P.coins += bonus; earned += bonus; S.save(true); setTimeout(() => gone || end(n, s, earned, missed, first), 700); },
  };
  cleanup.push(() => { gone = true; speechSynthesis?.cancel?.(); });
  try { const mod = await import(`./levels/${L.file}.js`); if (!gone) mod.default(ctx); }
  catch (e) { console.error(e); if (!gone) { modal(`<h2>השלב לא נטען</h2><p>בדוק את החיבור לאינטרנט ונסה שוב. ההתקדמות שלך שמורה.</p><button class="btn" data-b>חזרה למפה</button>`).querySelector('[data-b]').onclick = map; } }
}
function end(n, s, earned, missed, first) {
  sfx.win(); rain(); setMood('map');
  const list = W.filter(w => missed.has(w.en)).slice(0, 8);
  const m = modal(`<div class="stars3">${[1, 2, 3].map(i => `<span style="--d:${i * .25}s">${star(i <= s)}</span>`).join('')}</div><h2>${s === 3 ? 'ניצחון מושלם!' : s === 2 ? 'עבודה חזקה!' : 'סיימת את השלב!'}</h2><p>עברת על כל ${W.length} המילים והרווחת ${COIN} <b>${earned}</b></p>${list.length ? `<p class="hint">כדאי להקשיב לאלה עוד פעם:</p><div class="again">${list.map(w => `<button class="pill" data-say="${esc(w.en)}"><b dir="ltr">${esc(w.en)}</b> ${w.he}</button>`).join('')}</div>` : ''}${s < 3 ? '<p class="hint">רוצה עוד כוכב? אפשר לשחק שוב מתי שתרצה.</p>' : ''}<div class="row"><button class="btn big" data-nx>${n < 5 ? 'לשלב הבא' : 'לתעודה שלי'}</button><button class="btn small ghost" data-mp>למפה</button></div>`, 'intro');
  m.querySelector('[data-mp]').onclick = map; m.querySelector('[data-nx]').onclick = () => { map(); n < 5 ? intro(n + 1) : cert(); };
}
async function cert() {
  const c = document.createElement('canvas'), w = 1200, h = 850; paint(c, theme('map'), { w, h, horizon: .6, clouds: 7, seed: S.P.name }); const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
  const { svgImage } = await import('./monsters.js'); await document.fonts.load('700 60px Fredoka', 'אבAB');
  g.fillStyle = 'rgba(255,255,255,.93)'; g.beginPath(); g.roundRect(170, 70, 860, 560, 44); g.fill(); g.strokeStyle = '#f7a21e'; g.lineWidth = 8; g.beginPath(); g.roundRect(188, 88, 824, 524, 32); g.stroke();
  g.direction = 'rtl'; g.textAlign = 'center'; const T = (t, y, sz, col = '#1b1640', wt = 600) => { g.font = `${wt} ${sz}px Fredoka`; g.fillStyle = col; g.fillText(t, 600, y, 760); };
  T('תעודת אלוף המילים', 178, 62, '#b4530a', 700); T('התעודה מוענקת ל', 246, 32); T(S.P.name, 336, 84, '#1a4fb0', 700); T(`${C.name} · ניצח את השכחן`, 402, 34); T(`ולמד ${W.length} מילים חדשות באנגלית`, 452, 34); T('★'.repeat(S.totalStars()), 520, 40, '#f7a21e'); T(new Date().toLocaleDateString('he-IL'), 576, 26, '#57527a');
  const ims = await Promise.all([svgImage(avatarSVG(S.P.avatar, S.P.hat)), ...shuffle(W).slice(0, 6).map(x => svgImage(wordMonster(x)))]);
  ims.slice(1).forEach((im, i) => g.drawImage(im, [20, 150, 290, 760, 890, 1020][i], [650, 600, 660, 660, 600, 650][i], 160, 176)); g.drawImage(ims[0], 480, 560, 240, 264);
  const url = c.toDataURL('image/png'), m = modal(`<div class="ph"><h2>התעודה שלך</h2><button class="btn small" data-x>סגור</button></div><img class="cert" src="${url}" alt="תעודת אלוף המילים של ${esc(S.P.name)}"><a class="btn big" download="word-by-word.png" href="${url}">הורדת התעודה</a>`, 'wide'); rain(); return m;
}
// ---------- התחלה ----------
const id = location.pathname.match(/[89]/)?.[0] || new URLSearchParams(location.search).get('class');
if (CLASSES[id]) { C = CLASSES[id]; W = S.DEMO ? C.words.slice(0, DEMO_N) : C.words; document.body.dataset.cls = id; document.title = `Word by Word - ${C.name}`; if (S.resume(C.id)) { map(); S.save(true); } else location.replace('/' + C.id); } else location.replace('/');
if (S.DEMO) window.__wbw = { play, map, end, cert, S };
