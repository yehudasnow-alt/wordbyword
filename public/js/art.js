// איורים קבועים: ביצה, אייקוני שלבים, השַׁכְחָן
import { rng, SKINS } from './monsters.js';
let u = 0;
export function egg(seed, stage = 0) {
  const r = rng('egg' + seed), s = SKINS[Math.floor(r() * 8)], a = SKINS[Math.floor(r() * 8)], id = 'e' + (++u), kind = Math.floor(r() * 3);
  const deco = kind === 0 ? [0, 1, 2, 3, 4, 5, 6].map(() => `<circle cx="${20 + r() * 60}" cy="${24 + r() * 80}" r="${5 + r() * 7}" fill="${a[1]}"/>`).join('')
    : kind === 1 ? `<path d="M0 52l12-10 12 10 12-10 12 10 12-10 12 10 12-10 12 10v16l-12-10-12 10-12-10-12 10-12-10-12 10-12-10-12 10z" fill="${a[1]}"/><path d="M0 88q25-12 50 0t50 0v10q-25 12-50 0t-50 0z" fill="${a[0]}"/>`
      : `<g stroke="${a[1]}" stroke-width="9"><path d="M-10 40L60 -20M-10 75L90 -10M-10 110L110 10M10 130L120 40M50 130L120 75"/></g>`;
  return `<svg viewBox="0 -6 100 136" aria-hidden="true"><defs><radialGradient id="${id}" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${s[0]}"/><stop offset="1" stop-color="${s[1]}"/></radialGradient><clipPath id="${id}c"><path d="M50 2C76 2 94 46 94 76C94 104 74 120 50 120C26 120 6 104 6 76C6 46 24 2 50 2Z"/></clipPath></defs><ellipse cx="50" cy="121" rx="36" ry="6" fill="#06122b" opacity=".3"/><g clip-path="url(#${id}c)"><rect width="100" height="124" fill="url(#${id})"/><g opacity=".75">${deco}</g><path d="M94 60C94 110 60 120 30 116C70 112 84 84 80 40Z" fill="${s[2]}" opacity=".28"/><ellipse cx="34" cy="34" rx="9" ry="17" fill="#fff" opacity=".7" transform="rotate(22 34 34)"/></g>${stage ? '<path d="M50 18l-9 15 13 9-10 14 12 8" stroke="#3a2418" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' : ''}${stage > 1 ? '<path d="M8 72l14-7 10 11 13-9 11 11 13-10 10 9 13-6" stroke="#3a2418" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' : ''}</svg>`;
}
export const ICONS = {
  1: () => egg(4, 2),
  2: () => `<svg viewBox="0 0 100 130"><defs><radialGradient id="ib" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#ffd0c4"/><stop offset=".45" stop-color="#f0563f"/><stop offset="1" stop-color="#97201f"/></radialGradient></defs><path d="M50 100q-8 14 2 28" stroke="#fff" stroke-width="3" fill="none"/><path d="M50 4C80 4 94 26 94 50C94 76 66 98 50 98C34 98 6 76 6 50C6 26 20 4 50 4Z" fill="url(#ib)"/><path d="M43 97h14l4 8H39z" fill="#97201f"/><circle cx="50" cy="52" r="25" fill="none" stroke="#fff" stroke-width="5"/><circle cx="50" cy="52" r="9" fill="#fff"/></svg>`,
  3: () => `<svg viewBox="0 0 110 120"><path d="M40 20H70L108 112H2Z" fill="#8a6bd8"/><path d="M40 20H47L20 112H2ZM63 20H70L108 112H90Z" fill="#ffd24a"/><path d="M53 26h4l1 14h-6zM51 50h8l2 20h-12zM48 80h14l3 30H45z" fill="#fff"/><path d="M24 40V14a31 20 0 0 1 62 0v26" stroke="#1fb98a" stroke-width="11" fill="none" stroke-linecap="round"/></svg>`,
  4: () => `<svg viewBox="0 0 120 110"><path d="M0 70h120v40H0z" fill="#2a8be6" rx="9"/><path d="M0 82q15-9 30 0t30 0 30 0 30 0" stroke="#aee6ff" stroke-width="5" fill="none"/><g font-family="Fredoka" font-weight="700" font-size="24" text-anchor="middle" fill="#5a3210"><rect x="4" y="34" width="34" height="36" rx="7" fill="#ffd28a" stroke="#b06a26" stroke-width="4"/><text x="21" y="60">A</text><rect x="43" y="28" width="34" height="36" rx="7" fill="#ffd28a" stroke="#b06a26" stroke-width="4"/><text x="60" y="54">B</text><rect x="82" y="34" width="34" height="36" rx="7" fill="#ffd28a" stroke="#b06a26" stroke-width="4"/><text x="99" y="60">C</text></g></svg>`,
  5: () => boss(0),
};
export function boss(phase = 0, mood = 'mean') {
  const c = [['#b48cff', '#5b2ca8', '#1f0d45'], ['#ff9a7a', '#b3261e', '#3d0714'], ['#8ff5e0', '#0f7f86', '#06283a'], ['#ffe08a', '#f7a21e', '#b4530a']][phase], id = 'b' + (++u), nice = mood === 'nice';
  const L = 'QWERTYUIOPASDFG', r = rng('boss' + phase);
  return `<svg class="boss-svg" viewBox="-20 -20 340 300" aria-hidden="true"><defs><radialGradient id="${id}" cx=".4" cy=".25" r=".85"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient></defs>
<ellipse cx="150" cy="268" rx="110" ry="11" fill="#000" opacity=".35"/>
<path d="M52 96C30 70 26 30 8 14C50 14 84 34 92 62ZM248 96C270 70 274 30 292 14C250 14 216 34 208 62Z" fill="#fff0cf"/><path d="M8 14C30 22 48 38 60 60M292 14C270 22 252 38 240 60" stroke="#c99a5a" stroke-width="6" fill="none"/>
<path d="M30 170C-10 150 -14 200 4 222M270 170C310 150 314 200 296 222" stroke="${c[2]}" stroke-width="24" fill="none" stroke-linecap="round"/>
<path d="M150 40C206 34 256 66 264 118C290 140 284 182 268 198C276 226 250 260 214 256C200 270 168 268 150 260C132 268 100 270 86 256C50 260 24 226 32 198C16 182 10 140 36 118C44 66 94 34 150 40Z" fill="url(#${id})"/>
<ellipse cx="108" cy="72" rx="42" ry="14" fill="#fff" opacity=".25" transform="rotate(-18 108 72)"/>
<g font-family="Fredoka" font-weight="700" font-size="24" fill="${c[0]}" opacity=".5">${[...Array(10)].map((_, i) => `<text x="${44 + r() * 205}" y="${212 + r() * 40}" transform="rotate(${r() * 40 - 20} 150 220)">${L[Math.floor(r() * 15)]}</text>`).join('')}</g>
<g class="eye"><circle cx="102" cy="122" r="32" fill="#fff"/><circle cx="198" cy="122" r="32" fill="#fff"/><circle cx="110" cy="128" r="15" fill="#1a0a1e"/><circle cx="190" cy="128" r="15" fill="#1a0a1e"/><circle cx="105" cy="121" r="5" fill="#fff"/><circle cx="185" cy="121" r="5" fill="#fff"/></g>
${nice ? '' : `<path d="M60 82L138 112M240 82L162 112" stroke="${c[2]}" stroke-width="17" stroke-linecap="round"/>`}
${nice ? '<path d="M96 172C120 182 180 182 204 172C204 214 176 226 150 226C124 226 96 214 96 172Z" fill="#3a1020"/><path d="M120 212C136 200 164 200 180 212C168 224 132 224 120 212Z" fill="#ff7d8a"/>' : mood === 'hurt' ? '<ellipse cx="150" cy="196" rx="30" ry="24" fill="#2a0614"/>' : '<path d="M76 178C110 164 190 164 224 178C224 222 186 234 150 234C114 234 76 222 76 178Z" fill="#2a0614"/><path d="M86 176l12 22 14-25 14 23 14-24 14 24 14-23 14 25 14-22 12 20 8-19c-40-12-98-12-120-1zM106 226l12-18 14 22 16-21 16 21 14-22 12 17c-26 12-62 12-84 1z" fill="#fff"/>'}</svg>`;
}
