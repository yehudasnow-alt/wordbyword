// מחולל יצורים: לכל מילה יצור משלה, תמיד אותו אחד (לפי זרע).
export function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h += 0x6D2B79F5; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// [בהיר, בסיס, כהה]
export const SKINS = [
  ['#ffd76a', '#f79a1e', '#b4530a'], ['#9ff0c8', '#1fb98a', '#0b6657'], ['#8fdcff', '#2a8be6', '#153f9a'],
  ['#ffb3a0', '#f0563f', '#97201f'], ['#e6f58a', '#93c828', '#4a7a0e'], ['#c9b8ff', '#7d5cf0', '#3d2498'],
  ['#ffc2dd', '#ee5c9b', '#942058'], ['#a8f3f0', '#18b3bd', '#0a5a6e'],
];
export const AVATARS = [
  { id: 0, name: 'זיקי', seed: 'ziki', skin: 0, body: 1, eyes: 2, horns: 1 },
  { id: 1, name: 'בולדר', seed: 'bolder', skin: 2, body: 0, eyes: 1, horns: 2 },
  { id: 2, name: 'קוצי', seed: 'kotzi', skin: 1, body: 2, eyes: 2, horns: 3 },
  { id: 3, name: 'רעם', seed: 'raam', skin: 3, body: 3, eyes: 3, horns: 2 },
  { id: 4, name: 'לילי־בום', seed: 'boom', skin: 5, body: 1, eyes: 1, horns: 4 },
  { id: 5, name: 'גזר', seed: 'gezer', skin: 4, body: 2, eyes: 2, horns: 5 },
];
AVATARS[4].name = 'בום';
const BODIES = [
  'M50 172C22 172 22 142 26 110C30 62 58 34 100 34C142 34 170 62 174 110C178 142 178 172 150 172C128 172 122 166 100 166C78 166 72 172 50 172Z',
  'M100 40C150 40 176 78 176 116C176 156 144 174 100 174C56 174 24 156 24 116C24 78 50 40 100 40Z',
  'M100 26C132 26 146 54 152 88C158 120 170 138 160 160C152 176 126 174 100 174C74 174 48 176 40 160C30 138 42 120 48 88C54 54 68 26 100 26Z',
  'M44 48C64 36 136 36 156 48C174 60 178 140 164 160C152 176 48 176 36 160C22 140 26 60 44 48Z',
];
const TOPY = [38, 43, 30, 42];
export const HATS = [
  { id: 'cap', name: 'כובע מצחייה', cost: 60, svg: '<path d="M58 46C58 14 142 14 142 46Z" fill="#e8402f"/><path d="M100 22V46" stroke="#a81f18" stroke-width="3"/><path d="M52 44H120C150 44 176 48 180 56C150 54 90 54 52 52Z" fill="#b92a1f"/><circle cx="100" cy="20" r="5" fill="#ffd34d"/>' },
  { id: 'crown', name: 'כתר', cost: 200, svg: '<path d="M54 50L46 8L74 28L100 0L126 28L154 8L146 50Z" fill="#ffc928" stroke="#c97a00" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="34" r="7" fill="#e8402f"/><circle cx="72" cy="38" r="5" fill="#2a8be6"/><circle cx="128" cy="38" r="5" fill="#1fb98a"/>' },
  { id: 'helmet', name: 'קסדת חלל', cost: 120, svg: '<path d="M50 52C46 2 154 2 150 52Z" fill="#eef4ff" stroke="#9fb3d6" stroke-width="4"/><path d="M66 48C66 22 134 22 134 48Z" fill="#244a8f"/><path d="M76 40C80 30 92 27 100 27" stroke="#8fdcff" stroke-width="5" fill="none" stroke-linecap="round"/>' },
  { id: 'chef', name: 'כובע שף', cost: 80, svg: '<path d="M64 50V30C40 26 48 -2 74 4C82 -14 118 -14 126 4C152 -2 160 26 136 30V50Z" fill="#fff" stroke="#cfd6e6" stroke-width="4"/>' },
  { id: 'pilot', name: 'טייס', cost: 100, svg: '<path d="M52 52C50 10 150 10 148 52Z" fill="#8a5426"/><rect x="58" y="26" width="38" height="22" rx="11" fill="#8fdcff" stroke="#3b2413" stroke-width="5"/><rect x="104" y="26" width="38" height="22" rx="11" fill="#8fdcff" stroke="#3b2413" stroke-width="5"/>' },
  { id: 'wizard', name: 'קוסם', cost: 150, svg: '<path d="M60 48L108 -26L140 48Z" fill="#4b2bb8"/><ellipse cx="100" cy="49" rx="66" ry="9" fill="#341b8c"/><path d="M98 8l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffd34d"/>' },
];
let uid = 0;
// opts: {skin, body, eyes, horns, hat, mood:'happy'|'sad'|'wow', glow}
export function monster(seed, opts = {}) {
  const r = rng(seed), id = 'm' + (++uid);
  const pick = (k, n) => { const v = Math.floor(r() * n); return opts[k] ?? v; };
  const skin = SKINS[pick('skin', SKINS.length)], body = pick('body', 4), eyes = pick('eyes', 3) + (opts.eyes ? 0 : 1), horns = pick('horns', 6);
  const spots = r(), tooth = r(), arm = r(), belly = r() > .4, ty = TOPY[body], mood = opts.mood || 'happy';
  const [lt, md, dk] = skin, acc = SKINS[Math.floor(r() * 8)];
  const horn = [
    '',
    `<path d="M62 ${ty + 22}C50 ${ty + 4} 48 ${ty - 10} 54 ${ty - 22}C66 ${ty - 12} 80 ${ty} 84 ${ty + 8}Z" fill="#fff3d6"/><path d="M138 ${ty + 22}C150 ${ty + 4} 152 ${ty - 10} 146 ${ty - 22}C134 ${ty - 12} 120 ${ty} 116 ${ty + 8}Z" fill="#fff3d6"/>`,
    `<circle cx="58" cy="${ty + 16}" r="19" fill="${dk}"/><circle cx="142" cy="${ty + 16}" r="19" fill="${dk}"/><circle cx="58" cy="${ty + 18}" r="10" fill="${acc[0]}"/><circle cx="142" cy="${ty + 18}" r="10" fill="${acc[0]}"/>`,
    `<path d="M52 ${ty + 30}L60 ${ty - 6}L76 ${ty + 10}L88 ${ty - 20}L100 ${ty}L114 ${ty - 20}L124 ${ty + 10}L141 ${ty - 6}L148 ${ty + 30}Z" fill="${acc[1]}" stroke="${acc[1]}" stroke-width="6" stroke-linejoin="round"/>`,
    `<path d="M78 ${ty + 8}C74 ${ty - 12} 66 ${ty - 18} 58 ${ty - 20}M122 ${ty + 8}C126 ${ty - 12} 134 ${ty - 18} 142 ${ty - 20}" stroke="${dk}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="57" cy="${ty - 22}" r="9" fill="${acc[1]}"/><circle cx="143" cy="${ty - 22}" r="9" fill="${acc[1]}"/>`,
    `<path d="M100 ${ty + 8}C84 ${ty - 4} 82 ${ty - 22} 92 ${ty - 30}C96 ${ty - 18} 100 ${ty - 14} 104 ${ty - 12}C108 ${ty - 20} 116 ${ty - 24} 122 ${ty - 22}C124 ${ty - 8} 116 ${ty + 4} 108 ${ty + 8}Z" fill="${acc[1]}"/>`,
  ][opts.hat ? (horns === 2 ? 2 : 0) : horns];
  const eye = (x, y, R) => `<g class="eye"><circle cx="${x}" cy="${y}" r="${R}" fill="#fff"/><circle cx="${x + 2}" cy="${y + 2}" r="${R * .56}" fill="${dk}"/><circle cx="${x + 2}" cy="${y + 2}" r="${R * .4}" fill="#140b22"/><circle cx="${x - R * .16}" cy="${y - R * .22}" r="${R * .2}" fill="#fff"/></g>`;
  const E = eyes === 1 ? eye(100, 92, 30) : eyes === 2 ? eye(76, 92, 21) + eye(124, 92, 21) : eye(66, 96, 15) + eye(134, 96, 15) + eye(100, 82, 20);
  const mouth = mood === 'sad' ? `<path d="M78 148C88 136 112 136 122 148" stroke="#3a1020" stroke-width="6" fill="none" stroke-linecap="round"/>`
    : mood === 'wow' ? `<ellipse cx="100" cy="142" rx="14" ry="16" fill="#3a1020"/><ellipse cx="100" cy="150" rx="8" ry="6" fill="#ff7d8a"/>`
    : `<path d="M68 126C80 132 120 132 132 126C132 150 116 160 100 160C84 160 68 150 68 126Z" fill="#3a1020"/><path d="M84 152C92 144 108 144 116 152C110 158 90 158 84 152Z" fill="#ff7d8a"/>${tooth > .5 ? '<path d="M78 129h13v9q-6 5-13 0zM109 130h13v8q-6 5-13 0z" fill="#fff"/>' : '<path d="M92 131h16v10q-8 5-16 0z" fill="#fff"/>'}`;
  const armY = 112 + arm * 12, hat = opts.hat && HATS.find(h => h.id === opts.hat);
  return `<svg class="mon" viewBox="0 -24 200 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<radialGradient id="${id}" cx=".36" cy=".22" r=".95"><stop offset="0" stop-color="${lt}"/><stop offset=".48" stop-color="${md}"/><stop offset="1" stop-color="${dk}"/></radialGradient>
<clipPath id="${id}c"><path d="${BODIES[body]}"/></clipPath></defs>
<ellipse cx="100" cy="186" rx="62" ry="8" fill="#06122b" opacity=".28"/>
<path d="M30 ${armY}C6 ${armY - 8 - arm * 24} 4 ${armY + 18} 14 ${armY + 26}" stroke="${dk}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M170 ${armY}C194 ${armY - 24 + arm * 24} 196 ${armY + 18} 186 ${armY + 26}" stroke="${dk}" stroke-width="13" fill="none" stroke-linecap="round"/>
<ellipse cx="72" cy="178" rx="20" ry="11" fill="${dk}"/><ellipse cx="128" cy="178" rx="20" ry="11" fill="${dk}"/>
${horn}<path d="${BODIES[body]}" fill="url(#${id})"/>
<g clip-path="url(#${id}c)">${belly ? `<ellipse cx="100" cy="172" rx="52" ry="34" fill="${lt}" opacity=".45"/>` : ''}
${spots > .55 ? `<g fill="${dk}" opacity=".35"><circle cx="40" cy="140" r="11"/><circle cx="56" cy="158" r="7"/><circle cx="160" cy="136" r="12"/><circle cx="150" cy="158" r="6"/><circle cx="152" cy="70" r="7"/></g>` : spots > .28 ? `<g stroke="${dk}" stroke-width="7" opacity=".3" stroke-linecap="round"><path d="M22 128h20M24 144h14M178 128h-20M176 144h-14"/></g>` : ''}
<ellipse cx="70" cy="${ty + 16}" rx="34" ry="13" fill="#fff" opacity=".35" transform="rotate(-18 70 ${ty + 16})"/></g>
${E}${mouth}${hat ? `<g transform="translate(0 ${ty - 34})">${hat.svg}</g>` : ''}</svg>`;
}
export const avatarSVG = (a, hat, mood) => { const v = AVATARS[a] || AVATARS[0]; return monster(v.seed, { skin: v.skin, body: v.body, eyes: v.eyes, horns: v.horns, hat, mood }); };
export const wordMonster = (w, mood) => monster('word-' + w.en, { mood });
export function svgImage(svg, size = 320) {
  return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(im); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${size}" height="${size * 1.1}" `)); });
}
