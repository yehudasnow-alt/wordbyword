// צלילים (WebAudio) והקראת מילים באנגלית (מנוע הדיבור של המכשיר)
let ac, master, mus, musicTimer, step = 0;
export const prefs = { sound: true, music: true };
try { Object.assign(prefs, JSON.parse(localStorage.getItem('wbw:prefs') || '{}')); } catch {}
export const savePrefs = () => { try { localStorage.setItem('wbw:prefs', JSON.stringify(prefs)); } catch {} if (mus) mus.gain.value = prefs.music && prefs.sound ? .16 : 0; };
export function unlock() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); mus = ac.createGain(); mus.connect(master); savePrefs(); musicTimer = setInterval(music, 210); }
  if (ac.state === 'suspended') ac.resume();
}
addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
function tone(f, t = 0, d = .18, type = 'triangle', v = .3, to, out) {
  if (!ac || (!prefs.sound)) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0008, s + d);
  o.connect(g).connect(out || master); o.start(s); o.stop(s + d + .02);
}
function noise(t = 0, d = .15, f = 1200, v = .3) {
  if (!ac || !prefs.sound) return; const n = ac.sampleRate * d, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(master); s.start(ac.currentTime + t);
}
// רעש קהל: עולה ויורד
function swell(d, f, v) {
  if (!ac || !prefs.sound) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) { const t = i / n; a[i] = (Math.random() * 2 - 1) * Math.min(1, t * 9) * (1 - t) ** 1.4 * (.8 + .2 * Math.sin(i / 900)); }
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .6; g.gain.value = v * 2; s.connect(q).connect(g).connect(master); s.start();
}
export const sfx = {
  tap: () => tone(520, 0, .07, 'sine', .2, 700),
  right: (c = 0) => { const k = 2 ** (Math.min(c, 8) / 12); [523, 659, 784, 1046].forEach((f, i) => tone(f * k, i * .06, .2, 'triangle', .26)); },
  wrong: () => { tone(220, 0, .2, 'sine', .3, 160); tone(165, .12, .22, 'sine', .25, 120); },
  pop: () => { noise(0, .12, 3000, .5); tone(900, 0, .09, 'square', .1, 200); },
  crack: () => { noise(0, .07, 2200, .45); tone(300, 0, .06, 'square', .08, 120); },
  hatch: () => { noise(0, .18, 2600, .5); [392, 523, 659, 880].forEach((f, i) => tone(f, .05 + i * .05, .16, 'triangle', .22)); },
  shoot: () => tone(300, 0, .16, 'square', .12, 900),
  boing: () => tone(160, 0, .3, 'sine', .35, 420),
  jump: () => tone(330, 0, .16, 'triangle', .25, 720),
  coin: () => { tone(988, 0, .07, 'square', .09); tone(1318, .07, .18, 'square', .09); },
  splash: () => noise(0, .35, 900, .4),
  laser: () => { tone(1400, 0, .35, 'sawtooth', .14, 160); noise(.15, .3, 1500, .4); },
  roar: () => { tone(90, 0, .7, 'sawtooth', .28, 45); noise(0, .6, 420, .5); },
  kick: () => { tone(150, 0, .12, 'sine', .7, 50); noise(0, .06, 1800, .4); },
  whistle: (n = 1) => { for (let i = 0; i < n; i++) { tone(2350, i * .28, i === n - 1 ? .5 : .16, 'square', .07, 2420); tone(2480, i * .28, i === n - 1 ? .5 : .16, 'sine', .1, 2390); } },
  crowd: (big = 1) => swell(.9 + big * .7, 900, .34 * big), ooh: () => swell(.8, 420, .3), tick: () => tone(1250, 0, .035, 'square', .06),
  win: () => [523, 523, 523, 698, 880, 784, 698, 880, 1046].forEach((f, i) => tone(f, i * .12, .3, 'triangle', .28)),
};
// לולאת מוזיקה קלילה
const SCALES = { map: [0, 4, 7, 9], run: [0, 3, 7, 10], boss: [0, 3, 6, 8], calm: [0, 4, 7, 11] }; let mood = 'map';
export const setMood = m => { mood = m; };
const ROOTS = { map: [48, 53, 45, 55], run: [45, 41, 48, 43], boss: [40, 41, 40, 43], calm: [48, 45, 53, 50] };
function music() {
  if (!ac || !prefs.music || !prefs.sound || document.hidden || ac.state !== 'running') return;
  if (!ROOTS[mood]) return;
  const root = ROOTS[mood][Math.floor(step / 16) % 4], sc = SCALES[mood], hz = n => 440 * 2 ** ((n - 69) / 12), s = step % 16;
  if (s % 4 === 0) tone(hz(root), 0, .4, 'triangle', .5, 0, mus);
  if ([0, 3, 6, 8, 11, 14].includes(s)) tone(hz(root + 24 + sc[(step * 7 + (step >> 3)) % 4]), 0, .22, 'sine', .34, 0, mus);
  if (mood !== 'calm' && s % 2 === 1) tone(6000, 0, .02, 'square', .04, 0, mus);
  step++;
}
let voice, voices = [];
const load = () => { voices = window.speechSynthesis?.getVoices() || []; const en = voices.filter(v => /^en/i.test(v.lang)); voice = en.find(v => /Google US|Natural|Samantha|Aria|Jenny/i.test(v.name)) || en.find(v => /en[-_]US/i.test(v.lang)) || en[0]; };
if (window.speechSynthesis) { load(); speechSynthesis.addEventListener?.('voiceschanged', load); }
export function say(text, rate = .82) {
  if (!window.speechSynthesis || !prefs.sound) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/\{\}/g, '')); u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = rate;
  if (mus && prefs.music) { mus.gain.value = .05; u.onend = u.onerror = () => savePrefs(); }
  speechSynthesis.speak(u);
}
export const hasVoice = () => !!voice;
