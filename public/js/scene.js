// ציור נופים: שמיים, זוהר באופק, עננים, גבעות, עצים ופרחים. הכול נוצר בקוד.
import { rng } from './monsters.js';
export const THEMES = {
  meadow:  { sky: ['#0b63b8', '#3aa6e8', '#d9f6ff'], sun: '255,252,214', hills: ['#8fd08a', '#5fb54a', '#3f9a2c', '#247a1e'], flowers: ['#ffb400', '#ff5a36', '#fff4d0', '#ff86b4'], cloud: '#ffffff', cloudSh: '#b7dcf5', tree: ['#2c8a3a', '#1b6b33'] },
  dusk:    { sky: ['#1b1250', '#6a3bb0', '#ffb38a'], sun: '255,214,150', hills: ['#8a62c0', '#5f47a8', '#3f3688', '#272264'], flowers: ['#ffd24a', '#5ef0d8', '#ff7fb8', '#b7a2ff'], cloud: '#f6d4ee', cloudSh: '#a87bd0', tree: ['#3a3a94', '#2a2874'], stars: 1 },
  sky:     { sky: ['#0a57c2', '#4db9f5', '#e6fbff'], sun: '255,255,240', hills: null, flowers: [], cloud: '#ffffff', cloudSh: '#a9d6f7' },
  skydusk: { sky: ['#2a1668', '#a14bb5', '#ffc58f'], sun: '255,226,170', hills: null, flowers: [], cloud: '#ffe9f0', cloudSh: '#c88bcb', stars: 1 },
  river:   { sky: ['#0c7a94', '#4fd0cf', '#fff3c4'], sun: '255,246,200', hills: ['#8fd9a4', '#46b487', '#23907a', '#116b63'], flowers: ['#ff7a3d', '#ffd24a', '#ffffff'], cloud: '#ffffff', cloudSh: '#b5e6e0', tree: ['#1d8b63', '#116b55'] },
  riverdusk:{ sky: ['#12184f', '#3f5fc0', '#ffc0a0'], sun: '255,210,170', hills: ['#7f86d0', '#4f64b4', '#324a94', '#1e3272'], flowers: ['#5ef0d8', '#ffd24a', '#ff9ac4'], cloud: '#e6dcff', cloudSh: '#8c8cd0', tree: ['#2d4a9a', '#21387c'], stars: 1 },
  storm:   { sky: ['#12061f', '#4a1550', '#ff6a3a'], sun: '255,150,80', hills: ['#6a2450', '#4a1844', '#300f34', '#1c0824'], flowers: ['#ff8a3a', '#ffd24a'], cloud: '#7a3a6a', cloudSh: '#3a1440', tree: ['#3a1438', '#280c2c'], stars: 1 },
};
export function drawCloud(g, x, y, s, t) {
  const p = [[0, 0, 1], [-.95, .2, .68], [.95, .16, .74], [-.45, -.42, .72], [.48, -.5, .78], [-1.65, .38, .42], [1.7, .36, .44]];
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); for (const [a, b, r] of p) { g.moveTo(a + r, b); g.arc(a, b, r, 0, 7); }
  const gr = g.createLinearGradient(0, -1.2, 0, 1); gr.addColorStop(0, t.cloud); gr.addColorStop(.55, t.cloud); gr.addColorStop(1, t.cloudSh);
  g.fillStyle = gr; g.fill('nonzero'); g.restore();
}
function tree(g, x, y, s, c, r) {
  g.fillStyle = '#5b3a1e'; g.globalAlpha = .9; g.fillRect(x - s * .07, y - s * .5, s * .14, s * .55); g.globalAlpha = 1;
  for (let i = 0; i < 6; i++) { const a = r() * 6.3, d = r() * s * .22, R = s * (.26 + r() * .12), X = x + Math.cos(a) * d, Y = y - s * .8 + Math.sin(a) * d; const gr = g.createRadialGradient(X - R * .4, Y - R * .5, 0, X, Y, R); gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); }
}
function flower(g, x, y, s, col, r) {
  g.strokeStyle = 'rgba(20,90,30,.8)'; g.lineWidth = s * .12; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * .2, y - s * .7, x, y - s * 1.3); g.stroke();
  g.fillStyle = col; const n = 6 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const a = i / n * 6.283; g.beginPath(); g.ellipse(x + Math.cos(a) * s * .36, y - s * 1.3 + Math.sin(a) * s * .36, s * .27, s * .17, a, 0, 7); g.fill(); }
  g.fillStyle = '#6b3410'; g.beginPath(); g.arc(x, y - s * 1.3, s * .23, 0, 7); g.fill();
}
export function paint(cv, themeName, { seed = 1, horizon = .58, clouds = 6, trees = true, w, h } = {}) {
  const t = THEMES[themeName], r = rng(themeName + seed), dpr = w ? 1 : Math.min(devicePixelRatio || 1, 1.75);
  const W = w || cv.clientWidth || innerWidth, H = h || cv.clientHeight || innerHeight; if (!W || !H) return;
  cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const hy = H * horizon, m = Math.min(W, H);
  let gr = g.createLinearGradient(0, 0, 0, t.hills ? hy + H * .1 : H); gr.addColorStop(0, t.sky[0]); gr.addColorStop(.5, t.sky[1]); gr.addColorStop(1, t.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < (t.stars ? 140 : 60); i++) { const y = Math.pow(r(), 1.6) * hy * .8; g.globalAlpha = (1 - y / hy) * (t.stars ? .9 : .4) * r(); g.fillStyle = '#fff'; g.beginPath(); g.arc(r() * W, y, .6 + r() * 1.5, 0, 7); g.fill(); } g.globalAlpha = 1;
  const sy = t.hills ? hy : H * .75; g.save(); g.globalCompositeOperation = 'lighter';
  gr = g.createRadialGradient(W / 2, sy, 0, W / 2, sy, Math.max(W, H) * .62); gr.addColorStop(0, `rgba(${t.sun},${t.hills ? .95 : .6})`); gr.addColorStop(.25, `rgba(${t.sun},${t.hills ? .4 : .28})`); gr.addColorStop(1, `rgba(${t.sun},0)`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.translate(W / 2, sy); const L = Math.max(W, H); for (let i = 0; i < 22; i++) { const a = Math.PI + i / 21 * Math.PI, w = .02 + r() * .035; g.fillStyle = `rgba(${t.sun},${.04 + r() * .06})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); g.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); g.fill(); } g.restore();
  for (let i = 0; i < clouds; i++) { const s = m * (.035 + r() * .05); g.globalAlpha = .92; drawCloud(g, (i + .2 + r() * .6) / clouds * W, (t.hills ? hy : H) * (.1 + r() * .55), s, t); } g.globalAlpha = 1;
  if (!t.hills) return;
  t.hills.forEach((c, i) => {
    const base = hy + (H - hy) * [-.04, .08, .3, .62][i], amp = m * [.05, .05, .045, .035][i], f = [2.2, 1.6, 1.2, .9][i], ph = r() * 9;
    const Y = x => base + Math.sin(x / W * f * 6.28 + ph) * amp + Math.sin(x / W * f * 14 + ph * 2) * amp * .25;
    if (trees && i < 3) for (let k = 0; k < 9; k++) { const x = r() * W; if (i === 2 && x > W * .22 && x < W * .78) continue; tree(g, x, Y(x) + 4, m * [.06, .1, .16][i], t.tree, r); }
    g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, Y(x)); g.lineTo(W, H); g.closePath();
    const nx = t.hills[i + 1] || c; gr = g.createLinearGradient(0, base - amp, 0, base + H * .3); gr.addColorStop(0, c); gr.addColorStop(1, nx); g.fillStyle = gr; g.fill();
    g.save(); g.clip(); gr = g.createRadialGradient(W / 2, base - amp, 0, W / 2, base - amp, W * .5); gr.addColorStop(0, `rgba(${t.sun},${.42 - i * .09})`); gr.addColorStop(1, `rgba(${t.sun},0)`); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
    g.strokeStyle = c; g.lineWidth = 2; g.lineCap = 'round'; if (i > 1) for (let k = 0; k < W / 7; k++) { const x = r() * W, y = Y(x), h = 5 + r() * 9; g.beginPath(); g.moveTo(x, y + 3); g.quadraticCurveTo(x, y - h * .6, x + (r() - .5) * 9, y - h); g.stroke(); }
    const n = [0, 10, 18, 22][i] * Math.min(1.4, W / 900 + .4); for (let k = 0; k < n; k++) { const x = r() * W; if (i === 3 && x > W * .2 && x < W * .8) continue; flower(g, x, Y(x) + 8 + r() * H * .05 * i, m * [0, .012, .022, .045][i] * (.7 + r() * .6), t.flowers[Math.floor(r() * t.flowers.length)], r); }
  });
}
// רקע שמתאים את עצמו לשינוי גודל
export function backdrop(parent, theme, opts) {
  const cv = document.createElement('canvas'); cv.className = 'backdrop'; parent.prepend(cv);
  const draw = () => cv.isConnected && paint(cv, theme, opts); draw();
  let to; const ro = new ResizeObserver(() => { clearTimeout(to); to = setTimeout(draw, 120); }); ro.observe(parent);
  return () => ro.disconnect();
}
// קונפטי וניצוצות
let fx, parts = [], raf;
export function burst(x, y, { n = 26, colors = ['#ffd24a', '#ff5a36', '#3aa6e8', '#5ed06a', '#ff86b4', '#fff'], speed = 9, up = 4, size = 8 } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) n = Math.min(n, 6);
  if (!fx) { fx = document.createElement('canvas'); fx.className = 'fx'; document.body.append(fx); }
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = speed * (.3 + Math.random() * .8); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - up, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: colors[i % colors.length], s: size * (.5 + Math.random()), l: 1 }); }
  if (!raf) { fx.width = innerWidth; fx.height = innerHeight; raf = requestAnimationFrame(tick); }
}
function tick() {
  const g = fx.getContext('2d'); g.clearRect(0, 0, fx.width, fx.height);
  parts = parts.filter(p => p.l > 0 && p.y < fx.height + 20);
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += .32; p.vx *= .985; p.r += p.vr; p.l -= .013; g.save(); g.globalAlpha = Math.min(1, p.l * 2); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); g.restore(); }
  raf = parts.length ? requestAnimationFrame(tick) : (g.clearRect(0, 0, fx.width, fx.height), 0);
}
export const rain = () => { for (let i = 0; i < 7; i++) setTimeout(() => burst(innerWidth * (.1 + Math.random() * .8), innerHeight * (.1 + Math.random() * .35), { n: 34 }), i * 260); };
