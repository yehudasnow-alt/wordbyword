// שלב 1 - ביצים: חשיפה למילה (תמונה, צליל, תרגום, משפט) ואז זיהוי בקבוצות של 4
import { egg } from '../art.js';
import { wordMonster } from '../monsters.js';
export default async function (c) {
  c.setMood('calm'); c.backdrop(c.theme('map'), { horizon: .34, seed: 7 });
  const { stage, el, esc } = c;
  while (c.left() && c.alive) {
    const group = c.queue.splice(0, 4);
    stage.querySelectorAll('.eggs,.sign').forEach(x => x.remove());
    const sign = el(`<div class="sign"><span class="w">הקש על ביצה</span></div>`), box = el('<div class="eggs"></div>'); stage.append(sign, box);
    let opened = 0, all; const allOpen = new Promise(r => all = r);
    const cards = new Map();
    for (const w of group) {
      const b = el(`<button class="egg" aria-label="ביצה">${egg(w.en)}</button>`); let n = 0; box.append(b);
      b.onclick = async () => {
        if (n > 2) return; n++; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 260);
        if (n < 3) { c.sfx.crack(); b.innerHTML = egg(w.en, n); return; }
        const r = b.getBoundingClientRect(); c.sfx.hatch(); c.burst(r.x + r.width / 2, r.y + r.height / 2, { n: 34 });
        b.classList.add('out'); b.innerHTML = wordMonster(w); b.setAttribute('aria-label', w.he);
        await learn(c, w); if (!c.alive) return; if (++opened === group.length) all();
      };
      cards.set(w, b);
    }
    await allOpen; if (!c.alive) return;
    // חלק ב: מי זה?
    const opts = [...group]; for (const x of c.shuffle(c.words)) { if (opts.length >= Math.min(4, c.words.length)) break; if (!opts.includes(x)) opts.push(x); }
    box.innerHTML = ''; const btn = new Map();
    for (const w of c.shuffle(opts)) { const b = el(`<button class="egg out">${wordMonster(w)}<span class="tagw"><em>${w.pic}</em>${w.he}</span></button>`); btn.set(w, b); box.append(b); }
    const todo = c.shuffle(group);
    while (todo.length && c.alive) {
      const w = todo.shift(); sign.innerHTML = `${c.speaker(w.en)}<span><small>מי זה?</small><span class="w" dir="ltr">${esc(w.en)}</span></span>`; c.say(w.en);
      await new Promise(done => {
        let missed = false;
        for (const [x, b] of btn) b.onclick = () => {
          const tag = b.querySelector('.tagw');
          if (x === w) {
            for (const o of btn.values()) o.onclick = null; b.classList.add('ok'); const r = b.getBoundingClientRect();
            if (!missed) c.right(w, r.x + r.width / 2, r.y + r.height / 2); else { c.sfx.hatch(); todo.push(w); }
            c.say(w.en); setTimeout(() => { b.classList.remove('ok'); done(); }, 950);
          } else if (!tag.classList.contains('no')) {
            if (!missed) c.wrong(w, false); else c.sfx.wrong(); missed = true; tag.classList.add('no'); b.classList.add('shake');
            const old = tag.innerHTML; tag.innerHTML = `<em dir="ltr">${esc(x.en)}</em>${x.he}`; setTimeout(() => { tag.classList.remove('no'); b.classList.remove('shake'); tag.innerHTML = old; }, 1300);
          }
        };
      });
    }
  }
  if (c.alive) c.finish();
}
function learn(c, w) {
  return new Promise(res => {
    const mark = w.gap.replace('{}', `<b>${c.esc(w.en)}</b>`);
    const v = c.el(`<div class="veil"><section class="panel learn" role="dialog" aria-label="מילה חדשה"><div class="big-m">${wordMonster(w, 'wow')}</div><div class="en" dir="ltr">${c.speaker(w.en)}<span>${c.esc(w.en)}</span></div><div class="he">${w.pic} ${w.he}</div><div class="snt"><div dir="ltr">${mark}</div><span>${w.heGap}</span></div><div class="row" style="margin-top:8px"><button class="btn small ghost" data-say="${c.esc(w.gap.replace('{}', w.en))}">השמע משפט</button><button class="btn big" data-ok>הבנתי</button></div></section></div>`);
    c.stage.append(v); setTimeout(() => c.say(w.en), 250); const ok = v.querySelector('[data-ok]'); ok.focus({ preventScroll: true });
    ok.onclick = () => { c.sfx.tap(); v.remove(); res(); };
  });
}
