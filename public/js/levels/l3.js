// שלב 3 - ריצה בתלת ממד: אנגלית (קול וכתב) -> עברית
import * as T from '../../vendor/three.js';
import { AVATARS, SKINS, HATS } from '../monsters.js';
import { drawCloud, THEMES } from '../scene.js';
const bend = () => { if (T.ShaderChunk.project_vertex.includes('bendK')) return; T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;', 'float bendK = mvPosition.z * mvPosition.z; mvPosition.y -= bendK * 0.0026; mvPosition.x += bendK * 0.0007; gl_Position = projectionMatrix * mvPosition;'); };
const LX = [-2.5, 0, 2.5];
export default async function (c) {
  c.setMood('run'); bend(); const dusk = c.cls === 9, th = THEMES[dusk ? 'dusk' : 'meadow'];
  const cv = c.el('<canvas class="game" aria-hidden="true"></canvas>'), sign = c.el('<div class="sign" aria-live="polite"></div>'), lanes = c.el('<div class="lanes"><button class="lane"></button><button class="lane"></button><button class="lane"></button></div>'); c.stage.append(cv, sign, lanes);
  let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { R = null; }
  await document.fonts.load('700 60px Fredoka', 'אב');
  const S = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .1, 170); S.fog = new T.Fog(dusk ? '#d99ab0' : '#cdeef8', 42, 118);
  { const k = document.createElement('canvas'); k.width = 1024; k.height = 1024; const g = k.getContext('2d'); let a = g.createLinearGradient(0, 0, 0, 620); th.sky.forEach((x, i) => a.addColorStop(i / 2, x)); g.fillStyle = a; g.fillRect(0, 0, 1024, 1024); a = g.createRadialGradient(512, 560, 0, 512, 560, 560); a.addColorStop(0, `rgba(${th.sun},1)`); a.addColorStop(.3, `rgba(${th.sun},.45)`); a.addColorStop(1, `rgba(${th.sun},0)`); g.fillStyle = a; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 8; i++) drawCloud(g, (i * 173 + 60) % 1024, 90 + (i * 97) % 330, 26 + (i * 13) % 34, th); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; S.background = t; }
  const coverSky = a => { const t = S.background, n = Math.min(1, a); t.repeat.set(n, Math.min(1, 1 / a)); t.offset.set((1 - n) / 2, a > 1 ? (1 - 1 / a) * .55 : 0); };
  S.add(new T.HemisphereLight(dusk ? '#ffd9f0' : '#ffffff', dusk ? '#4a3b98' : '#6aa050', 2.1)); const sun = new T.DirectionalLight(dusk ? '#ffd0a0' : '#fff3d0', 2.2); sun.position.set(4, 9, 6); S.add(sun);
  const lam = (color, o = {}) => new T.MeshLambertMaterial({ color, ...o });
  const tex = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const ground = new T.Mesh(new T.PlaneGeometry(160, 190, 24, 70), lam(dusk ? '#5a45a8' : '#62b944')); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -.06, -75); S.add(ground);
  const roadT = tex(256, 256, (g) => { g.fillStyle = dusk ? '#c7a6f2' : '#f3cd84'; g.fillRect(0, 0, 256, 256); g.fillStyle = dusk ? '#b491e6' : '#e6b766'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse((i * 67) % 256, (i * 43) % 256, 9 + i % 8, 5 + i % 4, i, 0, 7); g.fill(); } g.fillStyle = '#ffffffa0'; g.fillRect(83, 20, 5, 110); g.fillRect(168, 20, 5, 110); }); roadT.wrapT = 1000; roadT.repeat.set(1, 24);
  const road = new T.Mesh(new T.PlaneGeometry(7.8, 190, 4, 70), lam('#fff', { map: roadT })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -75); S.add(road);
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.BoxGeometry(.35, .3, 190, 1, 1, 70), lam(dusk ? '#ffd24a' : '#fff6df')); e.position.set(s * 4.05, .06, -75); S.add(e); }
  // נוף: עצים ופרחים ממוחזרים
  const dum = new T.Object3D(), N = 46, trees = [...Array(N)].map((_, i) => ({ x: (i % 2 ? 1 : -1) * (7 + Math.random() * 24), z: -i / N * 130, s: .8 + Math.random() * 1.2 }));
  const trunk = new T.InstancedMesh(new T.CylinderGeometry(.2, .3, 1.6, 7), lam('#7a4a24'), N), cr = [0, 1, 2].map(k => new T.InstancedMesh(new T.IcosahedronGeometry([1.15, .85, .8][k], 2), lam([...[dusk ? '#7a5fd8' : '#3fa03c', dusk ? '#8f76ea' : '#58b848', dusk ? '#6a4fc4' : '#338f3a']][k]), N));
  const NF = 110, fl = [...Array(NF)].map((_, i) => ({ x: (i % 2 ? 1 : -1) * (4.8 + Math.random() * 7), z: -i / NF * 120, s: .6 + Math.random() * .8 })), flo = new T.InstancedMesh(new T.IcosahedronGeometry(.2, 1), new T.MeshLambertMaterial(), NF), stem = new T.InstancedMesh(new T.CylinderGeometry(.03, .04, .5, 4), lam('#2c7a2c'), NF);
  fl.forEach((f, i) => flo.setColorAt(i, new T.Color(th.flowers[i % th.flowers.length]))); [trunk, ...cr, flo, stem].forEach(m => { m.frustumCulled = false; S.add(m); });
  const set = (m, i, x, y, z, s) => { dum.position.set(x, y, z); dum.scale.setScalar(s); dum.updateMatrix(); m.setMatrixAt(i, dum.matrix); };
  function scenery(d) {
    trees.forEach((t, i) => { t.z += d; if (t.z > 9) t.z -= 130; set(trunk, i, t.x, .8 * t.s, t.z, t.s); set(cr[0], i, t.x, 2.3 * t.s, t.z, t.s); set(cr[1], i, t.x + .7 * t.s, 1.9 * t.s, t.z + .3, t.s); set(cr[2], i, t.x - .65 * t.s, 2 * t.s, t.z + .4, t.s); });
    fl.forEach((t, i) => { t.z += d; if (t.z > 8) t.z -= 120; set(flo, i, t.x, .6 * t.s, t.z, t.s); set(stem, i, t.x, .28 * t.s, t.z, t.s); });
    [trunk, ...cr, flo, stem].forEach(m => m.instanceMatrix.needsUpdate = true); roadT.offset.y += d / 190 * 24;
  }
  // הדמות
  const av = AVATARS[c.P.avatar], sk = SKINS[av.skin], hero = new T.Group(), body = new T.Group(); hero.add(body); S.add(hero);
  const M = new T.MeshStandardMaterial({ color: sk[1], roughness: .45 }), D = lam(sk[2]), ball = new T.Mesh(new T.SphereGeometry(.72, 28, 22), M); ball.scale.set(1, 1.08, .92); ball.position.y = 1; body.add(ball);
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); body.add(m); return m; }, sp = new T.SphereGeometry(1, 14, 12);
  const feet = [-1, 1].map(s => add(sp, D, s * .34, .2, 0, .22, .16, .3)), arms = [-1, 1].map(s => add(sp, D, s * .78, .95, 0, .15, .32, .15)); add(sp, lam(sk[0]), 0, .85, .34, .5, .5, .4);
  for (const s of [-1, 1]) { add(sp, lam('#fff'), s * .27, 1.28, .55, .22, .24, .16); add(sp, lam('#140b22'), s * .25, 1.28, .68, .11, .13, .07); if (!c.P.hat) { const h = add(new T.ConeGeometry(.15, .5, 10), lam('#fff0cf'), s * .4, 1.82, 0); h.rotation.z = -s * .4; } }
  if (c.P.hat) { const h = HATS.find(x => x.id === c.P.hat), im = new Image(); im.onload = () => { const t = tex(256, 160, g => g.drawImage(im, 0, 0, 256, 160)); const p = new T.Mesh(new T.PlaneGeometry(1.9, 1.19), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide })); p.position.set(0, 2, 0); body.add(p); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="320" viewBox="20 -32 160 100">${h.svg}</svg>`); }
  const shadow = new T.Mesh(new T.CircleGeometry(.75, 20), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .25 })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .03; hero.add(shadow);
  // שערים ומטבעות
  const GC = ['#f0563f', '#2a8be6', '#1fb98a'], gates = GC.map((col, i) => { const G = new T.Group(); G.position.x = LX[i]; const arch = new T.Mesh(new T.TorusGeometry(1.08, .17, 10, 22, Math.PI), lam(col)); arch.position.y = 1.5; G.add(arch); for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.17, .22, 1.5, 10), lam(col)); p.position.set(s * 1.08, .75, 0); G.add(p); } const pm = new T.MeshBasicMaterial({ transparent: true }), pl = new T.Mesh(new T.PlaneGeometry(2.45, 1.1), pm); pl.position.set(0, 3.15, .1); G.add(pl); const veil = new T.Mesh(new T.PlaneGeometry(2, 2.3), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .34, side: T.DoubleSide })); veil.position.set(0, 1.2, 0); G.add(veil); S.add(G); return { G, pm, veil, arch, col }; });
  const coins = [...Array(5)].map(() => { const m = new T.Mesh(new T.CylinderGeometry(.34, .34, .1, 18), new T.MeshStandardMaterial({ color: '#ffc928', emissive: '#b36b00', emissiveIntensity: .5, roughness: .3 })); m.rotation.x = Math.PI / 2; S.add(m); m.visible = false; return m; });
  let w, opts, gz = -70, on = false, lane = 1, hx = 0, speed = 12, jump = 0, vy = 0, spin = 0, time = 0, slow = 0, dead = false;
  const lb = [...lanes.children], go = i => { lane = Math.max(0, Math.min(2, i)); lb.forEach((b, k) => b.classList.toggle('on', k === lane)); c.sfx.tap(); };
  lb.forEach((b, i) => b.onclick = () => go(i));
  const key = e => { if (e.key === 'ArrowLeft') go(lane - 1); else if (e.key === 'ArrowRight') go(lane + 1); else if ('123'.includes(e.key)) go(+e.key - 1); else return; e.preventDefault(); }; addEventListener('keydown', key);
  let sx = null; cv.addEventListener('pointerdown', e => { sx = e.clientX; }); cv.addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; if (Math.abs(d) > 24) go(lane + Math.sign(d)); else { const p = (e.clientX - cv.getBoundingClientRect().x) / cv.clientWidth; go(p < .36 ? 0 : p > .64 ? 2 : 1); } sx = null; });
  function round() {
    if (!c.alive) return; if (!c.left()) { on = false; gates.forEach(g => g.G.visible = false); sign.hidden = lanes.hidden = true; spin = 12; return c.finish(); }
    w = c.next(); opts = c.shuffle([w, ...c.others(w, 2)]); sign.innerHTML = `${c.speaker(w.en)}<span><small>לאיזה שער?</small><span class="w" dir="ltr">${c.esc(w.en)}</span></span>`; c.say(w.en);
    opts.forEach((o, i) => { lb[i].textContent = o.he; lb[i].className = 'lane' + (i === lane ? ' on' : ''); const g = gates[i]; g.pm.map?.dispose(); g.pm.map = tex(490, 220, (k, W, H) => { k.fillStyle = '#fff'; k.beginPath(); k.roundRect(6, 6, W - 12, H - 12, 54); k.fill(); k.lineWidth = 12; k.strokeStyle = g.col; k.stroke(); k.fillStyle = '#14204a'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.direction = 'rtl'; let s = 104; do k.font = `700 ${s}px Fredoka`; while (k.measureText(o.he).width > W - 60 && (s -= 4)); k.fillText(o.he, W / 2, H / 2 + 6); }); g.pm.needsUpdate = true; g.veil.material.opacity = .34; g.G.scale.setScalar(1); g.G.visible = true; });
    gz = -Math.min(84, speed * (innerWidth < 600 ? 4.8 : 4.3)); on = true; const cl = Math.floor(Math.random() * 3); coins.forEach((m, i) => { m.visible = true; m.position.set(LX[cl], .9, gz * .3 - i * 2); });
  }
  function pass() {
    on = false; const k = lane, o = opts[k];
    if (o === w) { lb[k].classList.add('good'); gates[k].veil.material.opacity = 0; vy = 9; spin = 6.283; c.sfx.jump(); const r = cv.getBoundingClientRect(); c.right(w, r.width / 2, r.height * .6); speed = Math.min(19, speed + .5); sign.innerHTML = `<span class="e">${w.pic}</span><span><small>${w.he}</small><span class="w" dir="ltr">${c.esc(w.en)}</span></span>`; setTimeout(round, 950); }
    else { const i = opts.indexOf(w); lb[k].classList.add('bad'); lb[i].classList.add('good'); slow = 2; c.wrong(w); speed = Math.max(10, speed - 1.5); sign.innerHTML = `<span class="e">${w.pic}</span><span class="w"><bdi dir="ltr">${c.esc(w.en)}</bdi> = ${w.he}</span>`; setTimeout(() => c.alive && c.say(w.en), 400); setTimeout(round, 2300); }
  }
  function step(dt) {
    time += dt; slow = Math.max(0, slow - dt); const v = speed * (slow > 0 ? .4 : 1), d = v * dt; scenery(d); gz += d; gates.forEach((g, i) => { g.G.position.z = gz; if (on) g.arch.material.emissive?.set(i === lane ? '#553300' : '#000'); });
    if (gz > 9) gates.forEach(g => g.G.visible = false);
    coins.forEach(m => { if (!m.visible) return; m.position.z += d; m.rotation.z = time * 4; if (Math.abs(m.position.z) < .8 && Math.abs(hx - m.position.x) < 1.1) { m.visible = false; c.sfx.coin(); c.coins(1); } else if (m.position.z > 6) m.visible = false; });
    hx += (LX[lane] - hx) * Math.min(1, dt * 11); vy -= 26 * dt; jump = Math.max(0, jump + vy * dt); if (!jump) vy = Math.max(0, vy); hero.position.x = hx; body.position.y = jump + Math.abs(Math.sin(time * 11)) * .13; body.rotation.z = (hx - LX[lane]) * .16; body.rotation.y = Math.PI + (spin > 0 ? spin : 0); spin = Math.max(0, spin - dt * 8);
    const a = Math.sin(time * 11); feet.forEach((f, i) => { f.position.z = (i ? a : -a) * .34; f.position.y = .2 + Math.max(0, i ? -a : a) * .18; }); arms.forEach((f, i) => f.rotation.x = (i ? -a : a) * .9); shadow.scale.setScalar(1 / (1 + jump * .5));
    cam.position.x += (hx * .45 - cam.position.x) * Math.min(1, dt * 5); cam.lookAt(cam.position.x * .6, 1.5, -9); if (on && gz >= -.2) pass();
  }
  const size = () => { const W = cv.clientWidth, H = cv.clientHeight; if (!W) return; R?.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); R?.setSize(W, H, false); cam.aspect = W / H; coverSky(W / H); const p = W < H; cam.fov = p ? 74 : 56; cam.position.set(cam.position.x, p ? 4.6 : 4, p ? 8.4 : 7.2); cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(cv); size(); let raf, last = performance.now();
  const tick = n => { raf = requestAnimationFrame(tick); const dt = Math.min(.05, (n - last) / 1000); last = n; step(dt); R?.render(S, cam); };
  c.onExit(() => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', key); R?.dispose(); R?.forceContextLoss?.(); });
  if (!c.alive) return; round(); step(.001);
  if (window.__wbw?.freeze) { window.__wbw.run = { step, render: () => R.render(S, cam), go, right: () => opts.indexOf(w), gz: () => gz }; return; }
  raf = requestAnimationFrame(tick);
}
