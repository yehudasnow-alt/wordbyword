// שלב 2 - רוגטקה ובלונים: עברית -> אנגלית
import { avatarSVG, svgImage } from '../monsters.js';
const COL = [['#ffd0c4', '#f0563f', '#8f1c1a'], ['#c9ecff', '#2a8be6', '#143c90'], ['#fff0b0', '#f7a21e', '#9c4d00'], ['#c6f7dd', '#1fb98a', '#0a5c4c'], ['#e2d6ff', '#7d5cf0', '#37208c'], ['#ffd3e6', '#ee5c9b', '#8a1c52']];
export default async function (c) {
  c.setMood('map'); c.backdrop(c.theme('sky'), { clouds: 9 });
  const cv = c.el('<canvas class="game" aria-label="זירת הבלונים"></canvas>'), sign = c.el('<div class="sign" aria-live="polite"></div>'); c.stage.append(cv, sign);
  const g = cv.getContext('2d'), hero = await svgImage(avatarSVG(c.P.avatar, c.P.hat)); await document.fonts.load('700 24px Fredoka', 'ab');
  let W, H, R, bal = [], shot = null, w = null, missed = false, busy = true, bonus = 0, recoil = 0, aim = -Math.PI / 2, bits = [], sinceBonus = 0;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); R = Math.max(50, Math.min(W < 620 ? W * .205 : W * .105, H * .155, 96)); place(); };
  const place = () => { const n = bal.filter(b => !b.gold).length; bal.filter(b => !b.gold).forEach((b, i) => { const two = W < 620, top = H > 560 ? 150 : 128; if (two) { b.hx = W * (i % 2 ? .74 : .26); b.hy = top + R * 1.15 + Math.floor(i / 2) * R * 2.55 + (i % 2 ? R * .35 : 0); } else { b.hx = W * (i + .5) / n; b.hy = top + R + (i % 2 ? Math.min(H * .13, R) : 8); } }); };
  const ro = new ResizeObserver(size); ro.observe(cv); c.onExit(() => ro.disconnect());
  const font = (t, max, s) => { do g.font = `700 ${s}px Fredoka`; while (g.measureText(t).width > max && --s > 11); return s; };
  function round() {
    if (!c.alive) return; if (!c.left()) return c.finish();
    if (sinceBonus >= 6) { sinceBonus = 0; return party(); }
    w = c.next(); missed = false; busy = false; sign.innerHTML = `<span class="e">${w.pic}</span><span><small>פגע בבלון של:</small><span class="w">${w.he}</span></span>`;
    const cols = c.shuffle(COL); bal = c.shuffle([w, ...c.others(w, 3)]).map((x, i) => ({ x: 0, y: 0, w: x, c: cols[i], t: Math.random() * 9, rise: 1 + i * .12, sq: 0, show: 0 })); place();
  }
  function party() { // סיבוב בונוס
    busy = false; bonus = 6.5; w = null; sign.innerHTML = '<span class="w">בונוס! פוצץ הכול!</span>'; c.sfx.win();
    bal = [...Array(12)].map((_, i) => ({ gold: 1, hx: W * (.1 + Math.random() * .8), hy: H + 60 + i * 55, c: COL[2], t: Math.random() * 9, rise: 0, sq: 0, show: 0 }));
  }
  const origin = () => ({ x: W / 2, y: H - (H < 560 ? 84 : 122) });
  function fire(px, py) {
    if (shot || (busy && !bonus)) return; const o = origin(), hit = bal.filter(b => !b.dead && Math.hypot(b.x - px, b.y - py) < (b.gold ? 46 : R * 1.12)).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
    aim = Math.atan2(py - o.y, px - o.x); recoil = 1; c.sfx.shoot(); shot = { x: o.x, y: o.y, hit, a: aim, v: Math.max(1100, H * 1.7), l: 1.4 };
  }
  function land(b) {
    if (b.gold) { b.dead = 1; pop(b, 40); c.sfx.pop(); c.sfx.coin(); c.coins(2); return; }
    if (b.w === w) { busy = true; b.dead = 1; pop(b, R); c.sfx.pop(); if (missed) c.sfx.hatch(); else { c.right(w, b.x, b.y); sinceBonus++; } c.say(w.en); bal.forEach(x => { if (x !== b) x.leave = 1; }); sign.innerHTML = `<span class="e">${w.pic}</span><span><small>${w.he}</small><span class="w" dir="ltr">${c.esc(w.en)}</span></span>`; setTimeout(round, missed ? 1700 : 1150); }
    else { b.sq = 1; b.show = 1; c.sfx.boing(); if (!missed) { missed = true; c.wrong(w); } }
  }
  const pop = (b, r) => { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; bits.push({ x: b.x + Math.cos(a) * r * .5, y: b.y + Math.sin(a) * r * .5, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320 - 90, c: b.c[1], l: 1 }); } };
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); fire(e.clientX - r.x, e.clientY - r.y); });
  const key = e => { const i = '1234'.indexOf(e.key); if (i >= 0 && bal[i] && !bal[i].dead) fire(bal[i].x, bal[i].y); }; addEventListener('keydown', key); c.onExit(() => removeEventListener('keydown', key));
  function balloon(b, r) {
    g.save(); g.translate(b.x, b.y); const s = Math.sin(b.sq * 18) * b.sq * .16; g.scale(1 + s, 1 - s);
    g.strokeStyle = '#ffffffb0'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, r * 1.12); g.quadraticCurveTo(Math.sin(b.t * 2) * 12, r * 1.4, 0, r * 1.75); g.stroke();
    const gr = g.createRadialGradient(-r * .35, -r * .42, r * .05, 0, 0, r * 1.15); gr.addColorStop(0, b.c[0]); gr.addColorStop(.5, b.c[1]); gr.addColorStop(1, b.c[2]); g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, r * 1.1); g.bezierCurveTo(-r * .5, r * .98, -r * 1.06, r * .45, -r * 1.06, -r * .08); g.bezierCurveTo(-r * 1.06, -r * .72, -r * .58, -r * 1.06, 0, -r * 1.06); g.bezierCurveTo(r * .58, -r * 1.06, r * 1.06, -r * .72, r * 1.06, -r * .08); g.bezierCurveTo(r * 1.06, r * .45, r * .5, r * .98, 0, r * 1.1); g.fill();
    g.beginPath(); g.moveTo(-r * .12, r * 1.2); g.lineTo(0, r * 1.06); g.lineTo(r * .12, r * 1.2); g.fill(); g.fillStyle = '#ffffff8c'; g.beginPath(); g.ellipse(-r * .46, -r * .56, r * .2, r * .11, -.7, 0, 7); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (b.gold) { g.fillStyle = '#6b3500'; g.font = `700 ${r * .9}px Fredoka`; g.fillText('★', 0, 0); }
    else { const t = b.w.en, h = r * .62; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-r * .97, -h / 2, r * 1.94, h, h / 2); g.fill(); g.fillStyle = '#14204a'; g.direction = 'ltr'; font(t, r * 1.72, Math.round(r * .42)); g.fillText(t, 0, 2);
      if (b.show > 0) { g.direction = 'rtl'; font(b.w.he, r * 1.6, Math.round(r * .34)); g.fillStyle = '#fff'; g.strokeStyle = b.c[2]; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeText(b.w.he, 0, r * .62); g.fillText(b.w.he, 0, r * .62); } }
    g.restore();
  }
  let last = performance.now(), raf; c.onExit(() => cancelAnimationFrame(raf));
  function tick(now) {
    raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!W) return; g.clearRect(0, 0, W, H);
    const sway = 5 + Math.min(c.combo, 12) * 1.3;
    for (const b of bal) { b.t += dt; b.sq = Math.max(0, b.sq - dt * 1.5); b.rise = Math.max(0, b.rise - dt * 1.5); if (b.leave) b.up = (b.up || 0) + dt * H * 1.1; if (b.gold) { b.hy -= dt * H * .24; } b.x = b.hx + Math.sin(b.t * 1.1) * sway; b.y = b.hy + Math.cos(b.t * .9) * sway * .7 + b.rise * H * .8 - (b.up || 0); if (!b.dead && b.y > -R * 2) balloon(b, b.gold ? 36 : R); }
    if (bonus > 0) { bonus -= dt; if (bonus <= 0 || bal.every(b => b.dead || b.y < -60)) { bonus = 0; bal = []; round(); } }
    const o = origin(); recoil = Math.max(0, recoil - dt * 5);
    g.save(); g.translate(o.x, o.y + 52); g.drawImage(hero, -58, -72 + recoil * 8, 116, 128 - recoil * 8); g.restore();
    g.save(); g.translate(o.x, o.y + 4); g.strokeStyle = '#6b3a14'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(48, 70); g.lineTo(48, 34); g.lineTo(32, 6); g.moveTo(48, 34); g.lineTo(66, 6); g.stroke(); g.strokeStyle = '#d8402c'; g.lineWidth = 5; g.beginPath(); g.moveTo(32, 8); g.quadraticCurveTo(48 - Math.cos(aim) * 26 * recoil, 14 - Math.sin(aim) * 26 * recoil, 66, 8); g.stroke(); g.restore();
    if (shot) { const s = shot, d = s.v * dt; if (s.hit) { const dx = s.hit.x - s.x, dy = s.hit.y - s.y, q = Math.hypot(dx, dy); if (q <= d + 12) { shot = null; land(s.hit); } else { s.x += dx / q * d; s.y += dy / q * d; } } else { s.x += Math.cos(s.a) * d; s.y += Math.sin(s.a) * d; s.l -= dt * 2; if (s.l < 0 || s.y < 0 || s.y > H) shot = null; }
      if (shot) { g.fillStyle = '#ffe15a66'; g.beginPath(); g.arc(s.x, s.y, 20, 0, 7); g.fill(); g.fillStyle = '#ffce2e'; g.beginPath(); g.arc(s.x, s.y, 11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s.x - 3, s.y - 3, 4, 0, 7); g.fill(); } }
    bits = bits.filter(b => (b.l -= dt * 1.7) > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 700 * dt; g.globalAlpha = b.l; g.fillStyle = b.c; g.beginPath(); g.ellipse(b.x, b.y, 9 * b.l + 2, 5, b.vx, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  size(); round(); raf = requestAnimationFrame(tick);
}
