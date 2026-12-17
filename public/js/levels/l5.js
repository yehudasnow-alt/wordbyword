// שלב 5 - קרב בוס: השלמת מילה במשפט
import { boss } from '../art.js';
import { avatarSVG, wordMonster } from '../monsters.js';
const TAUNT = ['הַא! את המילה הזאת אכלתי!', 'בטוח ששכחת את זה!', 'המילים שלי!', 'נראה אותך עכשיו!'], OUCH = ['איי! איך זכרת?!', 'לא! המילה ברחה לי!', 'אאוץ׳!', 'מאיפה הזיכרון הזה?!'];
export default function (c) {
  c.setMood('boss'); c.backdrop('storm', { horizon: .46 });
  const { stage, el, esc } = c, total = c.words.length; let left = c.left(), hearts = 5, phase = 0;
  stage.append(el('<div class="hp" aria-label="כוח השכחן"><i></i></div>'), el('<div class="boss"></div>'), el(`<div class="hero">${avatarSVG(c.P.avatar, c.P.hat)}</div>`), el('<div class="hearts"></div>'), el('<section class="quest"></section>'));
  const [hp, bo, he, ht, qu] = ['.hp i', '.boss', '.hero', '.hearts', '.quest'].map(q => stage.querySelector(q));
  const ph = () => left > total * .66 ? 0 : left > total * .33 ? 1 : 2, face = m => bo.innerHTML = boss(phase, m), hud = () => { hp.style.width = left / total * 100 + '%'; ht.innerHTML = [1, 2, 3, 4, 5].map(i => `<span class="${i > hearts ? 'x' : ''}">❤️</span>`).join(''); ht.setAttribute('aria-label', `${hearts} לבבות`); };
  phase = ph(); face(); hud(); const ro = new ResizeObserver(() => stage.style.setProperty('--qh', qu.offsetHeight + 'px')); ro.observe(qu); c.onExit(() => ro.disconnect());
  const cls = (e, k, ms) => { e.classList.remove(k); void e.offsetWidth; e.classList.add(k); setTimeout(() => e.classList.remove(k), ms); };
  const mid = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  function beam() { const [x, y] = mid(he), [X, Y] = mid(bo), b = el('<div class="beam"></div>'); b.style.cssText = `left:${x}px;top:${y - 10}px;width:${Math.hypot(X - x, Y - y)}px;rotate:${Math.atan2(Y - y, X - x)}rad`; stage.append(b); setTimeout(() => b.remove(), 440); }
  function fly(t) { const [x, y] = mid(bo), f = el(`<div class="fly">${esc(t)}</div>`); f.style.cssText = `left:${x}px;top:${y}px`; stage.append(f); f.animate([{ transform: 'translate(-50%,-50%) scale(.4)' }, { transform: 'translate(-50%,-140px) scale(1.5)', opacity: 1, offset: .5 }, { transform: 'translate(-50%,-190px) scale(1.1)', opacity: 0 }], 1300).onfinish = () => f.remove(); }
  function round() {
    if (!c.alive) return; if (!c.left()) return win();
    const w = c.next(); let miss = false, busy = false; const opts = c.shuffle([w, ...w.x.map(x => c.words.find(y => y.en === x)).filter(Boolean)]); for (const o of c.others(w, 9)) if (opts.length < 4 && !opts.includes(o) && c.words.length < 10) opts.push(o);
    qu.innerHTML = `<div class="qs"><p>${esc(w.gap).replace('{}', '<span class="blank">?</span>')}</p><button class="hb">רמז</button></div><div class="trans" hidden></div><div class="answers">${opts.map(o => `<button class="ans" dir="ltr">${esc(o.en)}</button>`).join('')}</div>`;
    const tr = qu.querySelector('.trans'), hint = () => { tr.innerHTML = w.heGap; tr.hidden = false; }; qu.querySelector('.hb').onclick = () => { c.sfx.tap(); hint(); };
    const bl = qu.querySelector('.blank'), B = [...qu.querySelectorAll('.ans')];
    B.forEach((b, i) => b.onclick = () => {
      if (busy || b.classList.contains('bad')) return;
      if (opts[i] === w) {
        busy = true; b.classList.add('good'); bl.textContent = w.en; bl.classList.add('f'); hint(); cls(he, 'atk', 460); c.sfx.laser(); setTimeout(() => c.alive && c.say(w.gap.replace('{}', w.en), .88), 500); beam();
        setTimeout(() => { if (!c.alive) return; cls(bo, 'hurt', 420); face('hurt'); fly(w.en); if (!miss) { left--; c.right(w, ...mid(bo)); } hud(); if (Math.random() < .35) c.toast(OUCH[Math.floor(Math.random() * 4)], 'hot'); setTimeout(() => { if (!c.alive) return; const p = ph(); if (p !== phase && left) { phase = p; c.sfx.roar(); cls(bo, 'mad', 620); c.toast('השכחן מתעצבן ומחליף צבע!', 'hot'); } face(); }, 480); }, 230);
        setTimeout(round, 2900);
      } else {
        b.classList.add('bad'); hint(); c.sfx.roar(); cls(bo, 'mad', 620); setTimeout(() => cls(he, 'ouch', 420), 250); if (!miss) { c.wrong(w); hearts--; } miss = true; hud();
        if (!hearts) { hearts = 5; setTimeout(() => { if (!c.alive) return; hud(); c.sfx.win(); const r = c.words[Math.floor(Math.random() * c.words.length)], v = el(`<div class="veil"><section class="panel intro" role="dialog"><div class="intro-art">${wordMonster(r, 'happy')}</div><h2>הגיעה עזרה!</h2><p>היצור של <b dir="ltr">${esc(r.en)}</b> (${r.he}) קפץ מהאלבום ומילא לך את כל הלבבות.</p><div class="row"><button class="btn big">חוזרים לקרב</button></div></section></div>`); stage.append(v); v.querySelector('button').onclick = () => { c.sfx.tap(); v.remove(); }; v.querySelector('button').focus(); }, 900); }
        else if (Math.random() < .3) c.toast(TAUNT[Math.floor(Math.random() * 4)]);
      }
    });
  }
  async function win() {
    qu.innerHTML = '<h2 style="text-align:center">השכחן נכנע!</h2><p style="text-align:center;font-size:20px">כל המילים חזרו אליך. עכשיו הוא רוצה להיות חבר.</p>'; c.sfx.roar(); for (let i = 0; i < 6; i++) { setTimeout(() => { if (c.alive) { c.burst(...mid(bo), { n: 30, speed: 13 }); c.sfx.pop(); } }, i * 220); }
    await c.wait(1400); if (!c.alive) return; phase = 3; face('nice'); bo.animate([{ scale: 1.2 }, { scale: .55 }], { duration: 700, fill: 'forwards', easing: 'cubic-bezier(.2,.9,.3,1.3)' }); c.sfx.hatch(); await c.wait(2100); c.finish();
  }
  round();
}
