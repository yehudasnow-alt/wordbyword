// חמשת המשחקים. כל אחד מקבל ctx (ראו app.js) וסבב קצר של מילים.
import { ball, keeper } from './stadium.js';
import { ALT } from '../words.js';
const $ = (r, q) => r.querySelector(q), all = (r, q) => [...r.querySelectorAll(q)];

// 1. חימום - כרטיסיות שמחליקים לצדדים
export function cards(c) {
  const deck = c.words.map(w => ({ w, tries: 0 })), total = deck.length; let known = 0, cur, card, flipped, busy;
  c.stage.innerHTML = `<div class="deck"></div><div class="row act"><button class="b ghost no">עוד לא</button><button class="b yes">ידעתי</button></div><p class="tip">הקש על הכרטיס כדי להפוך. אפשר גם להחליק: ימינה ידעתי, שמאלה עוד לא.</p>`;
  const box = $(c.stage, '.deck'); $(c.stage, '.no').onclick = () => go(false); $(c.stage, '.yes').onclick = () => go(true);
  function next() {
    if (!c.alive) return; if (!deck.length) return c.finish(); cur = deck.shift(); flipped = busy = false; const w = cur.w, f = c.dir === 'he';
    box.innerHTML = `${deck.slice(0, 2).map((_, i) => `<div class="pc under u${i}"></div>`).join('')}<div class="pc top"><div class="flip"><div class="face front">${f ? `<b class="he">${w.he}</b>` : `<b class="en">${c.esc(w.en)}</b>`}${f ? '' : c.spk(w.en)}<span class="turn">הקש להפוך</span></div><div class="face back"><span class="pic">${w.pic}</span><b class="en sm">${c.esc(w.en)}</b><b class="he">${w.he}</b><p class="ex" dir="ltr">${c.esc(w.gap).replace('{}', `<mark>${c.esc(w.en)}</mark>`)}</p>${c.spk(w.en)}</div></div></div>`;
    card = $(box, '.top'); if (!f) c.say(w.en); drag();
  }
  const flip = () => { flipped = !flipped; card.classList.toggle('on', flipped); c.sfx.tap(); if (flipped) c.say(cur.w.en); };
  function drag() {
    let x0, dx = 0; const el = card; el.onpointerdown = e => { if (e.target.closest('.spk') || busy) return; x0 = e.clientX; dx = 0; el.setPointerCapture(e.pointerId); };
    el.onpointermove = e => { if (x0 === undefined) return; dx = e.clientX - x0; el.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; el.dataset.s = dx > 50 ? 'y' : dx < -50 ? 'n' : ''; };
    el.onpointerup = el.onpointercancel = e => { if (x0 === undefined) return; x0 = undefined; if (Math.abs(dx) > 90) go(dx > 0); else { el.style.transform = ''; el.dataset.s = ''; if (Math.abs(dx) < 8 && e.type === 'pointerup') flip(); } };
  }
  function go(ok) {
    if (busy) return; busy = true; c.sfx.kick(); const t = card; t.animate([{ transform: t.style.transform || 'none' }, { transform: `translateX(${ok ? 130 : -130}%) rotate(${ok ? 18 : -18}deg)`, opacity: 0 }], { duration: 230, easing: 'ease-in', fill: 'forwards' });
    if (ok) { known++; c.ok(cur.w, { gain: 1, cap: 3, quiet: cur.tries > 0 }); } else { if (!cur.tries) c.miss(cur.w); cur.tries++; if (cur.tries < 3) deck.splice(Math.min(deck.length, 3), 0, cur); else known++; }
    c.prog(known / total); setTimeout(next, 210);
  }
  c.key(e => { if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest?.('button')) return; e.preventDefault(); flip(); } else if (e.key === 'ArrowRight') go(true); else if (e.key === 'ArrowLeft') go(false); }); next();
}

// 2. פנדלים - אמריקאית: כל פינה בשער היא תשובה
export function penalties(c) {
  const q = [...c.words], total = q.length; let i = 0, busy = false;
  c.stage.innerHTML = `<div class="ask"></div><div class="goalbox"><div class="net"></div><div class="zones"></div><div class="keeper">${keeper(c.cls === 9 ? '#3bc9ff' : '#ff5a36')}</div></div><div class="kball">${ball()}</div><div class="shots">${q.map(() => '<i></i>').join('')}</div>`;
  const ask = $(c.stage, '.ask'), zones = $(c.stage, '.zones'), kp = $(c.stage, '.keeper'), bl = $(c.stage, '.kball'), dots = all(c.stage, '.shots i'), net = $(c.stage, '.net');
  function next() {
    if (!c.alive) return; if (!q.length) return c.finish(); const w = q.shift(), en = c.dir !== 'he'; busy = false; bl.getAnimations().forEach(a => a.cancel()); kp.getAnimations().forEach(a => a.cancel());
    ask.innerHTML = en ? `${c.spk(w.en)}<b class="en">${c.esc(w.en)}</b>` : `<b class="he">${w.he}</b>`; if (en) c.say(w.en);
    const o = c.shuffle([w, ...c.others(w, 3)]); zones.innerHTML = o.map((x, k) => `<button class="zone z${k}" ${en ? '' : 'dir="ltr"'}>${en ? x.he : c.esc(x.en)}</button>`).join(''); const z = all(zones, '.zone');
    z.forEach((b, k) => b.onclick = () => shoot(b, k, o[k] === w, w, z[o.indexOf(w)])); c.keys = k => z[k]?.click();
  }
  function shoot(b, k, good, w, right) {
    if (busy) return; busy = true; c.sfx.kick(); const a = b.getBoundingClientRect(), s = bl.getBoundingClientRect(), dx = a.x + a.width / 2 - s.x - s.width / 2, dy = a.y + a.height / 2 - s.y - s.height / 2, side = k % 2 ? 1 : -1, up = k < 2;
    bl.animate([{ transform: 'none' }, { transform: `translate(${dx * .55 + side * 26}px,${dy * .7 - 26}px) scale(.7) rotate(320deg)`, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(.45) rotate(620deg)` }], { duration: 430, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
    const go = good ? -side : side, r = kp.getBoundingClientRect(); kp.animate([{ transform: 'none' }, { transform: `translateY(10px) scale(1,.94)`, offset: .25 }, { transform: `translate(${go * r.width * (good ? 1.1 : 1.25)}px,${up ? -r.height * .12 : r.height * .16}px) rotate(${go * (up ? 52 : 76)}deg)` }], { duration: 440, easing: 'ease-out', fill: 'forwards' });
    setTimeout(() => {
      if (!c.alive) return; dots[i++].className = good ? 'g' : 'x'; c.prog(i / total);
      if (good) { b.classList.add('good'); net.animate([{ transform: 'none' }, { transform: 'scale(1.035,1.05)' }, { transform: 'none' }], 380); const R = b.getBoundingClientRect(); c.ok(w, { gain: 1, cap: 4, x: R.x + R.width / 2, y: R.y + R.height / 2 }); if (c.dir === 'he') c.say(w.en); }
      else { b.classList.add('bad'); right.classList.add('good'); c.miss(w); c.say(w.en); ask.innerHTML = `<b class="en">${c.esc(w.en)}</b><span class="eq">=</span><b class="he">${w.he}</b>`; bl.animate([{ transform: `translate(${dx}px,${dy}px) scale(.45)` }, { transform: `translate(${dx * .3}px,${-10}px) scale(.8) rotate(-200deg)` }], { duration: 420, fill: 'forwards', easing: 'ease-out' }); }
      setTimeout(next, good ? 780 : 1900);
    }, 420);
  }
  c.key(e => '1234'.includes(e.key) && c.keys?.(+e.key - 1)); next();
}

// 3. מסירות - התאמה: קו בין מילה לפירוש, מול השעון
export function passes(c) {
  const per = innerHeight < 560 ? 4 : 5, rounds = []; for (let i = 0; i < c.words.length; i += per) rounds.push(c.words.slice(i, i + per)); if (rounds.length > 1 && rounds.at(-1).length < 3) { const l = rounds.pop(); rounds.at(-1).push(...l); }
  let left = c.words.length, pen = 0, t0 = performance.now(), off = 0; const total = left;
  c.stage.innerHTML = '<div class="clock" dir="ltr">0.0</div><div class="field"><svg class="lines"></svg><div class="col l"></div><div class="col r"></div></div>'; const clk = $(c.stage, '.clock'), f = $(c.stage, '.field'), sv = $(f, '.lines'), L = $(f, '.l'), R = $(f, '.r');
  const now = () => (performance.now() - t0 - off) / 1000 + pen; const iv = setInterval(() => { clk.textContent = now().toFixed(1); }, 100); c.onExit(() => clearInterval(iv));
  function round() {
    const ws = rounds.shift(); if (!ws) { clearInterval(iv); c.time = Math.round(now() * 10); return c.finish(); } sv.innerHTML = ''; let n = ws.length, from = null, live = null; const hit = new Set();
    const mk = (w, en) => c.el(`<button class="pl ${en ? 'en' : 'he'}" ${en ? 'dir="ltr"' : ''}><span>${en ? c.esc(w.en) : w.he}</span></button>`); L.innerHTML = R.innerHTML = ''; const map = new Map();
    for (const w of c.shuffle(ws)) { const b = mk(w, 1); map.set(b, w); L.append(b); } for (const w of c.shuffle(ws)) { const b = mk(w, 0); map.set(b, w); R.append(b); }
    const pt = b => { const r = b.getBoundingClientRect(), o = f.getBoundingClientRect(), e = b.parentNode === L; return [(e ? r.right : r.left) - o.x, r.y + r.height / 2 - o.y]; };
    const line = cls => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('class', cls); sv.append(l); return l; }, set = (l, a, b) => { l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); };
    const clear = () => { from?.classList.remove('sel'); from = null; live?.remove(); live = null; };
    function join(a, b) {
      if (a.parentNode === b.parentNode) { clear(); sel(b); return; } const w = map.get(a), v = map.get(b), en = a.parentNode === L ? a : b, he = en === a ? b : a; clear();
      if (w === v) { const l = line('ok'), p = pt(en), q = pt(he); set(l, p, q); [a, b].forEach(x => { x.classList.add('done'); x.disabled = true; }); const d = c.el(`<div class="pball">${ball()}</div>`); f.append(d); d.animate([{ transform: `translate(${p[0] - 14}px,${p[1] - 14}px)` }, { transform: `translate(${q[0] - 14}px,${q[1] - 14}px) rotate(500deg)` }], { duration: 330, easing: 'ease-out' }).onfinish = () => d.remove(); c.sfx.kick(); c.say(w.en); left--; c.prog(1 - left / total); const r = he.getBoundingClientRect(); c.ok(w, { gain: 1, cap: 4, x: r.x + r.width / 2, y: r.y + r.height / 2, quiet: hit.has(w) }); if (!--n) setTimeout(() => c.alive && round(), 620); }
      else { const l = line('no'); set(l, pt(a), pt(b)); setTimeout(() => l.remove(), 420); [a, b].forEach(x => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 420); }); const bad = map.get(en); if (!hit.has(bad)) { hit.add(bad); c.miss(bad); } else c.sfx.ooh(); pen += 2; clk.classList.remove('pen'); void clk.offsetWidth; clk.classList.add('pen'); }
    }
    const sel = b => { from = b; b.classList.add('sel'); live = line('live'); const p = pt(b); set(live, p, p); if (b.parentNode === L) c.say(map.get(b).en); };
    let down = false; f.onpointerdown = e => { const b = e.target.closest('.pl'); if (!b || b.disabled) return clear(); e.target.releasePointerCapture?.(e.pointerId); down = true; if (from && from !== b) { join(from, b); down = !!from; } else if (!from) sel(b); };
    f.onpointermove = e => { if (!from || !down || !live) return; const o = f.getBoundingClientRect(); live.setAttribute('x2', e.clientX - o.x); live.setAttribute('y2', e.clientY - o.y); };
    f.onpointerup = e => { down = false; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.pl'); if (from && b && b !== from && !b.disabled && b.parentNode !== from.parentNode) join(from, b); else if (live && from) { const p = pt(from); set(live, p, p); } };
    f.onclick = e => { const b = e.target.closest('.pl'); if (e.detail === 0 && b && !b.disabled) { if (from && from !== b) join(from, b); else sel(b); } };
  }
  round();
}

// 4. לוח טקטי - השלמת משפטים עם בנק מילים
export function tactics(c) {
  const N = innerHeight < 620 || innerWidth < 560 ? 4 : 5, sets = []; for (let i = 0; i < c.words.length; i += N) sets.push(c.words.slice(i, i + N)); let done = 0; const total = c.words.length;
  c.stage.innerHTML = '<div class="tb"><div class="bank"></div><div class="sents"></div><div class="row end"><button class="b chk" disabled>בדיקה</button><span class="rest"></span></div></div>'; const bank = $(c.stage, '.bank'), se = $(c.stage, '.sents'), chk = $(c.stage, '.chk'), rest = $(c.stage, '.rest');
  function round() {
    const ws = sets.shift(); if (!ws) return c.finish(); const extra = c.level === 1 ? 0 : c.level === 2 ? 2 : 4, spare = c.shuffle(c.all.filter(w => !ws.includes(w) && ws.every(x => !c.clash(x, w)))).slice(0, extra), missed = new Set(), locked = new Set(); let pick = null; const put = new Map();
    bank.innerHTML = ''; const chips = c.shuffle([...ws, ...spare]).map(w => { const b = c.el(`<button class="chipw" dir="ltr">${c.esc(w.en)}</button>`); b.w = w; bank.append(b); return b; });
    se.innerHTML = ws.map(w => `<div class="sent"><p dir="ltr">${c.esc(w.gap).replace('{}', '<button class="slot" aria-label="מקום ריק"></button>')}</p>${c.level === 1 ? `<small>${w.heGap}</small>` : `<button class="hintb">תרגום</button>`}</div>`).join(''); const slots = all(se, '.slot');
    all(se, '.hintb').forEach((b, i) => { const k = c.level === 1 ? i : i; b.onclick = () => { b.replaceWith(c.el(`<small>${ws[k].heGap}</small>`)); }; });
    const upd = () => { const l = slots.filter(s => !put.get(s)).length; chk.disabled = l > 0; rest.textContent = l ? (l === 1 ? 'נשאר מקום ריק אחד' : `נשארו ${l} מקומות ריקים`) : 'הכול מלא, אפשר לבדוק'; };
    const take = s => { const b = put.get(s); if (b) { b.classList.remove('used'); put.delete(s); s.textContent = ''; s.className = 'slot'; } }, unpick = () => { pick?.classList.remove('sel'); pick = null; se.classList.remove('aim'); };
    const place = (b, s) => { if (locked.has(s)) return; take(s); for (const [k, v] of put) if (v === b) take(k); put.set(s, b); s.textContent = b.w.en; s.className = 'slot full'; b.classList.add('used'); c.sfx.tap(); unpick(); upd(); };
    const choose = b => { const same = pick === b; unpick(); if (!same) { pick = b; b.classList.add('sel'); se.classList.add('aim'); c.say(b.w.en); } };
    slots.forEach(s => s.onclick = () => { if (locked.has(s)) return; if (pick) place(pick, s); else { take(s); upd(); } });
    chips.forEach(b => { let g, sx, sy, mv; b.onpointerdown = e => { sx = e.clientX; sy = e.clientY; mv = false; g = null; b.setPointerCapture(e.pointerId); };
      b.onpointermove = e => { if (sx === undefined) return; if (!mv && Math.hypot(e.clientX - sx, e.clientY - sy) > 7) { mv = true; unpick(); g = b.cloneNode(true); g.classList.add('ghosty'); document.body.append(g); b.classList.add('lift'); } if (g) { g.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-70%)`; const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.sent'); all(se, '.sent').forEach(x => x.classList.toggle('over', x === t)); } };
      b.onpointerup = b.onpointercancel = e => { if (sx === undefined) return; sx = undefined; b.classList.remove('lift'); all(se, '.over').forEach(x => x.classList.remove('over')); if (g) { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.sent'); g.remove(); if (t && e.type === 'pointerup') place(b, $(t, '.slot')); } else if (e.type === 'pointerup') choose(b); }; b.onclick = e => e.detail === 0 && choose(b); });
    c.onExit(() => all(document, '.ghosty').forEach(x => x.remove()));
    chk.textContent = 'בדיקה'; chk.onclick = () => { let bad = 0; unpick(); slots.forEach((s, i) => { if (locked.has(s)) return; const w = ws[i], b = put.get(s); if (b.w === w) { locked.add(s); s.className = 'slot full good'; done++; const r = s.getBoundingClientRect(); c.ok(w, { gain: 2, cap: 5, quiet: missed.has(w), x: r.x + r.width / 2, y: r.y }); } else { bad++; s.className = 'slot full bad'; if (!missed.has(w)) { missed.add(w); c.miss(w); } setTimeout(() => { take(s); upd(); }, 900); } }); c.prog(done / total); chk.disabled = true; if (!bad) { rest.textContent = 'כל המשפטים נכונים!'; setTimeout(() => c.alive && round(), 1100); } else rest.textContent = `${bad === 1 ? 'מילה אחת' : bad + ' מילים'} לא במקום. נסה שוב`; }; upd();
  }
  round();
}

// 5. הגמר - 10 מילים בכתיבה, כל תשובה נכונה היא שער
const norm = s => s.toLowerCase().replace(/[\u0591-\u05C7]/g, '').replace(/[.,!?;:"'`´’׳״()\-]/g, ' ').replace(/\s+/g, ' ').trim(), bare = s => s.replace(/^[להב](?=..)/, '');
function dist(a, b) { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = t; } } return d[b.length]; }
// 2 = מדויק, 1 = כמעט (שגיאת כתיב קטנה), 0 = לא
export function judge(w, v, toHe) {
  v = norm(v); if (!v) return 0; const ok = toHe ? [w.he, ...w.he.split(/[,(]/), ...(ALT[w.en] || '').split(',')].map(norm).filter(Boolean) : [norm(w.en)];
  if (ok.some(o => o === v || (toHe && bare(o) === bare(v)))) return 2; return ok.some(o => o.length >= (toHe ? 4 : 5) && dist(o, v) === 1) ? 1 : 0;
}
export function final(c) {
  const q = [...c.words], total = q.length; let us = 0, them = 0, i = 0, w, state = 'ask';
  c.stage.innerHTML = `<div class="led"><span class="tm us">${c.esc(c.P.name)}</span><b class="sc" dir="rtl"><i>0</i>:<i>0</i></b><span class="tm">שכחה</span><small class="min">דקה 1</small></div><form class="typ" autocomplete="off"><div class="ask"></div><input name="a" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="התשובה שלך"><div class="verd" aria-live="polite"></div><div class="row"><button class="b">בעיטה</button><button type="button" class="b ghost sk">לא יודע</button></div></form><div class="track"><div class="tball">${ball()}</div></div>`;
  const fm = $(c.stage, 'form'), inp = $(fm, 'input'), ask = $(fm, '.ask'), vd = $(fm, '.verd'), sub = $(fm, '.b'), sk = $(fm, '.sk'), sc = all(c.stage, '.sc i'), mn = $(c.stage, '.min'), tb = $(c.stage, '.tball'), toHe = c.dir !== 'he';
  c.sfx.whistle(); const show = () => { sc[0].textContent = us; sc[1].textContent = them; };
  function next() {
    if (!c.alive) return; if (!q.length) { c.sfx.whistle(3); c.score = [us, them]; return c.finish(); } w = q.shift(); state = 'ask'; mn.textContent = `דקה ${Math.max(1, Math.round(i / total * 90))}`; tb.style.insetInlineStart = '46%';
    ask.innerHTML = toHe ? `${c.spk(w.en)}<b class="en">${c.esc(w.en)}</b>` : `<b class="he">${w.he}</b><small class="en ltrs" dir="ltr">${w.en.replace(/[a-z]/gi, (m, k) => k ? '_ ' : m + ' ').replace(/ {2,}/g, '\u2003')}</small>`; inp.value = ''; inp.dir = toHe ? 'rtl' : 'ltr'; inp.placeholder = toHe ? 'הפירוש בעברית' : 'in English'; inp.className = ''; inp.readOnly = false; vd.innerHTML = ''; sub.textContent = 'בעיטה'; sk.hidden = false; sk.textContent = 'לא יודע'; if (toHe) c.say(w.en); inp.focus({ preventScroll: true });
  }
  const goal = (gain, t) => { us++; show(); inp.className = 'good'; tb.style.insetInlineStart = '93%'; c.sfx.kick(); const r = ask.getBoundingClientRect(); c.ok(w, { gain, cap: 5, x: r.x + r.width / 2, y: r.y + 60 }); vd.innerHTML = t; };
  function answer(v) {
    i++; c.prog(i / total); inp.readOnly = true; const j = judge(w, v, toHe); if (!toHe) c.say(w.en);
    if (j) { state = 'wait'; sk.hidden = true; goal(j === 2 ? 2 : 1, j === 2 ? '<b>גול!</b>' : `<b>גול!</b> שים לב לכתיב: <bdi>${c.esc(toHe ? w.he : w.en)}</bdi>`); setTimeout(next, j === 2 ? 1000 : 2000); return; }
    state = 'bad'; them++; show(); inp.className = 'bad'; tb.style.insetInlineStart = '1%'; vd.innerHTML = `התשובה: <b><bdi>${c.esc(w.en)}</bdi> = ${w.he}</b>`; sub.textContent = 'הבא'; sk.textContent = 'צדקתי'; sk.hidden = !toHe || !v.trim(); c.miss(w);
  }
  fm.onsubmit = e => { e.preventDefault(); if (state === 'bad') return next(); if (state === 'ask' && inp.value.trim()) answer(inp.value); }; sk.onclick = () => { if (state === 'ask') answer(''); else if (state === 'bad') { state = 'wait'; them--; c.undo(w); sk.hidden = true; goal(1, '<b>שער אושר!</b>'); setTimeout(next, 900); } }; next();
}
