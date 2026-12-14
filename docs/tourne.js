// Pixel wordmarks: 5x7 letters drawn like the blocks in Tourne'Table's header (13 px blocks on a 16 px pitch).
const PIXEL_FONT = {
  A: ['01110','10001','10001','11111','10001','10001','10001'], C: ['01111','10000','10000','10000','10000','10000','01111'],
  E: ['11111','10000','10000','11110','10000','10000','11111'], I: ['11111','00100','00100','00100','00100','00100','11111'],
  K: ['10001','10010','10100','11000','10100','10010','10001'], L: ['10000','10000','10000','10000','10000','10000','11111'],
  N: ['10001','11001','10101','10011','10001','10001','10001'], O: ['01110','10001','10001','10001','10001','10001','01110'],
  P: ['11110','10001','10001','11110','10000','10000','10000'], R: ['11110','10001','10001','11110','10100','10010','10001'],
  S: ['01111','10000','10000','01110','00001','00001','11110'],
  X: ['10001','10001','01010','00100','01010','10001','10001'], M: ['10001','11011','10101','10101','10001','10001','10001'],
  D: ['11110','10001','10001','10001','10001','10001','11110'], G: ['01111','10000','10000','10011','10001','10001','01111'],
  T: ['11111','00100','00100','00100','00100','00100','00100'], U: ['10001','10001','10001','10001','10001','10001','01110'], Y: ['10001','10001','01010','00100','00100','00100','00100'],
};
function pixelWord(svg, word) {
  const P = 16, Q = 13, W = word.length * 6 * P - P;
  let r = '';
  [...word].forEach((ch, n) => (PIXEL_FONT[ch] || []).forEach((row, y) => [...row].forEach((bit, x) => {
    if (bit === '1') r += `<rect x="${n * 6 * P + x * P}" y="${y * P}" width="${Q}" height="${Q}" fill="#15ffa2"/>`;
  })));
  svg.setAttribute('viewBox', `0 0 ${W} ${7 * P + 6}`);
  svg.innerHTML = r + `<rect x="0" y="${7 * P + 2}" width="${W - (P - Q)}" height="4" fill="#a95d5d"/>`;
}

// Tourne's mark (the Bonsai living wallpaper's TOURNE logo, its letters' outline), once, in the header's top right
// corner beside the menu (no preview, button or box is ever there): drawn by the scanlines themselves, green where
// they cross the letters and a row thicker. Made once; nothing runs after.
const BONSAI_MARK = { w: 119, rows: ['7fffc07fe0380383ffc01c00707fff','7fffe07fe0380387ffc01c0070dfff','7fffe1fff8380387fff01f0070ffff','3fffe1fffc380387fff01f0070fffc','00f001c03c38038700701f0070f000','00f001c01c38038700701fe070f000','00f001c01c38038700701fe070f000','00f001c01c38038700701de070f000','00f001c01c38038700701de070ffe0','00f001c01c38038700701de070ffe0','00f001c01c380387fff01df870ffe0','00f001c01c380387ffe01df870ff80','00f001c01c380387ffc01c3870f000','00f001c01c380387fff01c3870f000','00f001c01c38038700701c3870f000','00f001c01c38038700701c3e70f000','00f001c01c38038700701c3f70f000','00f001c01c38038700701c0f70f000','00f001c01c38038700701c0f70f000','00f001c01c38038700701c0f70f000','00f001c03c38038700701c0ff0f000','00f000fffc1fff8700701c0ff0ffff','00f0007ff00ffc0700701c03f0ffff','00f0007ff007fc0700701c03f0fffe'] };
function weaveMark() {
  if (document.querySelector('.weave')) return;
  const header = document.querySelector('header');
  if (!header) return;
  // Whole pixels: 2 to a mark pixel where there's room right of the menu, 1 where there's less; with none (a very
  // narrow window), the footer's bottom right instead.
  const nav = header.querySelector('nav'), hr = header.getBoundingClientRect();
  const navRight = nav ? Math.max(...[...nav.children].map(a => a.getBoundingClientRect().right)) - hr.left : 0;
  const free = header.clientWidth - 16 - navRight - 24;
  const S = free >= BONSAI_MARK.w * 2 ? 2 : free >= BONSAI_MARK.w ? 1 : 0, P = 3;
  const host = S ? header : document.querySelector('footer');
  if (!host) return;
  const s = S || 1;
  const W = BONSAI_MARK.w * s, H = BONSAI_MARK.rows.length * s;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), img = x.createImageData(W, H), d = img.data;
  const bits = BONSAI_MARK.rows.map(hex => BigInt('0x' + hex).toString(2).padStart(BONSAI_MARK.w, '0'));
  for (let y = 0; y < H; y++) {
    const line = y % P === 0, thick = y % P === 1;  // (the scanlines: green where they cross the letters, a row thicker)
    if (!line && !thick) continue;
    const row = bits[Math.min(bits.length - 1, Math.floor(y / s))];
    for (let px = 0; px < W; px++) {
      if (row[Math.floor(px / s)] !== '1') continue;
      const i = (y * W + px) * 4;
      d[i] = 21; d[i + 1] = 255; d[i + 2] = 162; d[i + 3] = line ? 120 : 55;
    }
  }
  x.putImageData(img, 0, 0);
  c.className = 'weave'; c.setAttribute('aria-hidden', 'true'); c.style.width = W + 'px'; c.style.height = H + 'px';
  if (!S) c.classList.add('foot');
  host.appendChild(c);
}
// (after the type has loaded: the menu's width decides the mark's size and place)
const weaveWhenReady = () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(weaveMark);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', weaveWhenReady); else weaveWhenReady();

// Tooltips in our look: anything with data-tip shows it on hover or keyboard focus, after a short wait, beside the
// pointer, never off screen. One floating box for the whole page.
(function () {
  let box = null, timer = 0, on = null;
  const place = (x, y) => {
    const r = box.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    let l = x + 14, t = y + 18;
    if (l + r.width > W - 8) l = Math.max(8, W - r.width - 8);
    if (t + r.height > H - 8) t = Math.max(8, y - r.height - 10);
    box.style.left = l + 'px'; box.style.top = t + 'px';
  };
  const show = (el, x, y) => {
    if (!box) { box = document.createElement('div'); box.className = 'tip'; box.setAttribute('role', 'tooltip'); document.body.appendChild(box); }
    box.textContent = el.dataset.tip; box.classList.add('on'); place(x, y);
  };
  const hide = () => { clearTimeout(timer); on = null; if (box) box.classList.remove('on'); };
  document.addEventListener('pointerover', e => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (el === on) return;
    hide();
    if (!el || !el.dataset.tip) return;
    on = el; const x = e.clientX, y = e.clientY;
    timer = setTimeout(() => show(el, x, y), 350);
  });
  document.addEventListener('pointermove', e => { if (on && box && box.classList.contains('on')) place(e.clientX, e.clientY); });
  document.addEventListener('focusin', e => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) return;
    const r = el.getBoundingClientRect(); on = el; show(el, r.left, r.bottom - 10);
  });
  ['focusout', 'scroll', 'pointerdown'].forEach(n => document.addEventListener(n, hide, true));
})();

// Tourne'Table on this PC: when its "Styles page can send me styles" row is on, it answers on 127.0.0.1 only, and
// only to this site. Nothing is ever applied from here: the Table asks first, takes a full backup, then opens its
// own "Set up this style for your screen" placer. Off (the default) or not running: nothing answers.
// Inside Tourne Desktop's Studio (?embed=studio, its WebView2 pane): no header or footer, and the buttons talk to
// Studio through WebView2's own message channel, never a port. Studio asks before anything changes, as always.
const STUDIO_EMBED = /[?&]embed=studio\b/.test(location.search);
const STUDIO_HOST = STUDIO_EMBED && window.chrome && window.chrome.webview ? window.chrome.webview : null;
if (STUDIO_EMBED) document.documentElement.classList.add('studio');
function studioSend(...lines) {  // (Studio takes messages under 256 KB; a longer one isn't sent)
  if (!STUDIO_HOST) return false;
  const m = lines.join('\n');
  if (new Blob([m]).size >= 256 * 1024) return false;
  STUDIO_HOST.postMessage(m); return true;
}
if (STUDIO_HOST) document.addEventListener('click', e => {  // (links off this site open in the default browser)
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || a.target === '_self') return;
  const u = new URL(a.href, location.href);
  if (u.protocol === 'https:' && u.host !== location.host) { e.preventDefault(); studioSend('open', u.href); }
}, true);
const TABLE_PORT = 47613, TABLE_URL = `http://127.0.0.1:${TABLE_PORT}/tourne-table/`;
let tableHello = null;
function tableAsk() {
  // (inside the Table's own Style Editor there's nothing to ask: it hosts the page)
  if (/[?&]embed=table\b/.test(location.search)) return Promise.resolve(null);
  if (STUDIO_HOST) return Promise.resolve({ app: 'desktop', via: 'studio' });
  if (!tableHello) tableHello = (async () => {
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 10000);
      const r = await fetch(TABLE_URL + 'hello', { signal: ctl.signal, cache: 'no-store' });
      const j = r.ok ? await r.json() : null;
      return j && j.app ? j : null;
    } catch { return null; }
  })();
  const asked = tableHello;
  asked.then(j => { if (!j && tableHello === asked) tableHello = null; });  // (no answer is asked again next time)
  return asked;
}
async function tableSend(what, text) {
  if (STUDIO_HOST) return studioSend(what, text);
  try {
    const r = await fetch(TABLE_URL + what, { method: 'POST', body: text, headers: { 'Content-Type': 'text/plain' }, cache: 'no-store' });
    return r.ok;
  } catch { return false; }
}

// How the gallery's previews move (the Styles and Lyrics pages, one choice for both, remembered on this browser).
// Still until you point at one (on a touch screen, tap it), unless a box is ticked: "Animate all at once" moves every
// preview, "Animate cards on the row" moves the row of cards nearest the middle of the view as you scroll. Tourne,
// 2026-12-14: all at once is never the default. `forced` (the Style Editor's own rule) shows no boxes. Returns the
// test of whether a card moves now.
function animateChoice(cards, grid, forced) {
  const KEY = 'tt-animate-v2';
  let mode = 'hover', row = null, queued = false;
  try { const m = localStorage.getItem(KEY); if (m === 'all' || m === 'row') mode = m; } catch {}
  if (forced) mode = forced;
  // (the row looked at: of the cards on screen, the one whose middle is nearest the view's middle, and every card level with it)
  const findRow = () => {
    queued = false; row = null;
    if (mode !== 'row') return;
    let best = Infinity;
    cards.forEach(c => {
      if (c.el.style.display === 'none') return;
      const r = c.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || !r.height) return;
      const d = Math.abs((r.top + r.bottom) / 2 - innerHeight / 2);
      if (d < best) { best = d; row = c.el.offsetTop; }
    });
  };
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(findRow); } };
  addEventListener('scroll', later, { passive: true }); addEventListener('resize', later);
  const q = document.getElementById('q'); if (q) q.addEventListener('input', later);
  if (!forced && grid) {
    const bar = document.createElement('div'); bar.className = 'animate';
    const box = (value, text, tip) => {
      const l = document.createElement('label'), i = document.createElement('input');
      i.type = 'checkbox'; i.checked = mode === value; l.dataset.tip = tip;
      i.addEventListener('change', () => {
        mode = i.checked ? value : 'hover';
        bar.querySelectorAll('input').forEach(o => { if (o !== i) o.checked = false; });
        try { mode === 'hover' ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, mode); } catch {}
        later();
      });
      l.append(i, document.createTextNode(text)); bar.appendChild(l);
    };
    box('all', 'Animate all at once', 'Every preview moves at once. Off: a preview moves only while you point at it (on a touch screen, tap it). Remembered on this browser.');
    box('row', 'Animate cards on the row', 'Only the row of cards in the middle of the view moves, and the next one as you scroll. Off: a preview moves only while you point at it. Remembered on this browser.');
    grid.parentNode.insertBefore(bar, grid);
  }
  findRow();
  return c => mode === 'all' || !!c.over || (mode === 'row' && row !== null && c.el.offsetTop === row);
}
