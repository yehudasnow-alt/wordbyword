// שלב 4 - גשר אותיות: איות
import { avatarSVG } from '../monsters.js';
export default function (c) {
  c.setMood('map'); c.backdrop(c.theme('river'), { horizon: .3, seed: 3 });
  const { stage, el, esc } = c;
  const sign = el('<div class="sign"></div>'), riv = el(`<div class="river"><div class="water"><i></i><i></i><i></i></div><div class="bridge"></div><div class="hopper">${avatarSVG(c.P.avatar, c.P.hat)}</div><div class="tiles"></div></div>`); stage.append(riv, sign);
  const br = riv.querySelector('.bridge'), hop = riv.querySelector('.hopper'), tl = riv.querySelector('.tiles');
  let slots = [], at = 0, w, bad = 0, streakBad = 0, busy = true, tiles = [], pos = { x: 0, y: 0 };
  const spot = e => { const r = e.getBoundingClientRect(), b = riv.getBoundingClientRect(); return { x: Math.max(2, Math.min(b.width - hop.offsetWidth - 2, r.x - b.x + r.width / 2 - hop.offsetWidth / 2)), y: r.y - b.y - hop.offsetHeight + 12 }; };
  const put = p => { pos = p; hop.style.transform = `translate(${p.x}px,${p.y}px)`; };
  const jump = p => { const a = pos; c.sfx.jump(); const an = hop.animate([{ transform: `translate(${a.x}px,${a.y}px)` }, { transform: `translate(${(a.x + p.x) / 2}px,${Math.min(a.y, p.y) - 46}px)`, easing: 'ease-in' }, { transform: `translate(${p.x}px,${p.y}px)` }], { duration: 330, easing: 'ease-out' }); put(p); return an.finished.catch(() => {}); };
  const refit = () => { if (!slots.length) return; size(); requestAnimationFrame(() => put(at ? spot(slots[lastSlot()]) : spot(br.firstElementChild))); };
  const lastSlot = () => { let i = at - 1; while (i > 0 && w.parts[i] === ' ') i--; return i; };
  const size = () => { const n = w.parts.filter(p => p !== ' ').length, sp = w.parts.length - n; br.style.setProperty('--s', Math.min(66, (riv.clientWidth - 104 - sp * 16) / n - 4) + 'px'); };
  const ro = new ResizeObserver(refit); ro.observe(riv); c.onExit(() => ro.disconnect());
  async function round() {
    if (!c.alive) return; if (!c.left()) return c.finish();
    w = c.next(); at = bad = streakBad = 0; busy = false;
    sign.innerHTML = `${c.speaker(w.en)}<span class="e">${w.pic}</span><span class="w">${w.he}</span><button class="hb" data-peek>הצצה</button>`; sign.querySelector('[data-peek]').onclick = () => { peek(1500); c.say(w.en, .6); };
    br.innerHTML = '<div class="bank"></div>' + w.parts.map(p => `<div class="slot ${p === ' ' ? 'sp' : ''}"></div>`).join('') + '<div class="bank"><span class="chest">🎁</span></div>'; slots = [...br.querySelectorAll('.slot')]; size();
    requestAnimationFrame(() => { const p = spot(br.firstElementChild); put({ x: -90, y: p.y }); jump(p); });
    const real = w.parts.filter(p => p !== ' '), extra = c.shuffle(['a', 'e', 'i', 'o', 's', 't', 'r', 'n', 'm'].filter(x => !real.includes(x))).slice(0, real.length > 8 ? 0 : real.length > 4 ? 1 : 2);
    tl.innerHTML = ''; tiles = c.shuffle([...real, ...extra]).map(v => { const b = el(`<button class="tile">${esc(v)}</button>`); b.v = v; b.onclick = () => tap(b); tl.append(b); return b; });
    c.say(w.en); peek(2400);
  }
  let pk; function peek(ms) { clearTimeout(pk); slots.forEach((s, i) => { if (i >= at && w.parts[i] !== ' ') { s.textContent = w.parts[i]; s.classList.add('peek'); } }); pk = setTimeout(() => slots.forEach((s, i) => { if (i >= at) { s.textContent = ''; s.classList.remove('peek'); } }), ms); }
  async function tap(b) {
    if (busy || b.classList.contains('used')) return; const need = w.parts[at];
    if (b.v !== need) { bad++; streakBad++; c.sfx.splash(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); const r = slots[at].getBoundingClientRect(); c.burst(r.x + r.width / 2, r.y + 50, { n: 12, colors: ['#bfeaff', '#fff', '#5cc3f0'], speed: 5 }); if (streakBad >= 2) tiles.find(t => t.v === need && !t.classList.contains('used'))?.classList.add('glow'); return; }
    streakBad = 0; tiles.forEach(t => t.classList.remove('glow')); b.classList.add('used'); c.sfx.tap(); const s = slots[at]; s.textContent = need; s.classList.remove('peek'); s.classList.add('fill'); at++; while (w.parts[at] === ' ') at++;
    const last = at >= w.parts.length; if (last) busy = true; await jump(spot(s)); if (!last || !c.alive) return;
    await jump(spot(br.lastElementChild)); if (!c.alive) return; const r = br.lastElementChild.getBoundingClientRect(); br.querySelector('.chest').textContent = '✨'; c.say(w.en);
    if (bad > 3) { c.wrong(w); c.toast('עברת! נחזור על המילה הזאת עוד פעם'); } else c.right(w, r.x + r.width / 2, r.y); setTimeout(round, 1250);
  }
  const key = e => { if (e.ctrlKey || e.metaKey || busy || !/^[a-z'?]$/i.test(e.key)) return; const k = e.key.toLowerCase(), need = w.parts[at]; const t = tiles.filter(x => !x.classList.contains('used')); const m = (need.toLowerCase().startsWith(k) && t.find(x => x.v === need)) || t.find(x => x.v.toLowerCase().startsWith(k)); if (m) tap(m); }; addEventListener('keydown', key); c.onExit(() => removeEventListener('keydown', key));
  round();
}
