/* The icons page's close-up: point at an icon and it grows out of its tile, several times its size, with its full name.
   Drawn from the pack's largest sheet, fetched the first time you point into that pack. On touch, tap an icon. */
function iconZoom() {
  const box = document.createElement('div'), pic = document.createElement('i'), name = document.createElement('b'), what = document.createElement('span');
  box.className = 'zoom'; box.hidden = true; box.setAttribute('aria-hidden', 'true'); box.append(pic, name, what); document.body.append(box);
  const still = matchMedia('(prefers-reduced-motion: reduce)'), ready = new Set();
  let tile = null, wait = 0, move = null;

  function draw(p, i) {
    if (p.vector) { pic.className = 'line'; pic.style.cssText = `width:192px;height:192px;--svg:url(icons/${p.id}/${p.icons[i].f})`; return; }
    const big = p.big && ready.has(p.id), cell = big ? p.bigCell : p.cell, w = cell * Math.floor(256 / cell);
    pic.className = ''; pic.style.cssText = `width:${w}px;height:${w}px;background-image:url(icons/${big ? p.big : p.img || p.id + '.png'});background-size:${p.cols * w}px auto;background-position:-${(i % p.cols) * w}px -${Math.floor(i / p.cols) * w}px`;
  }
  function show(t) {
    const { p, i, kind } = t.zoom, from = !box.hidden; tile = t;
    if (p.big && !ready.has(p.id)) { const im = new Image(); im.onload = () => { ready.add(p.id); if (tile && tile.zoom.p === p) draw(p, tile.zoom.i); }; im.src = 'icons/' + p.big; }
    draw(p, i); name.textContent = p.icons[i].n; what.textContent = kind; box.hidden = false;
    // Above its tile, or under it where there's no room; never past the window's edges.
    const r = t.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, room = document.documentElement.clientWidth;
    const left = Math.max(8, Math.min(room - w - 8, r.left + r.width / 2 - w / 2)), up = r.top - h - 8 >= 8, top = up ? r.top - h - 8 : Math.min(innerHeight - h - 8, r.bottom + 8);
    box.style.left = left + 'px'; box.style.top = Math.max(8, top) + 'px';
    box.style.transformOrigin = `${r.left + r.width / 2 - left}px ${r.top + r.height / 2 - top}px`;
    if (move) move.cancel();
    if (!still.matches) move = box.animate([{ transform: `scale(${from ? .72 : .2})`, opacity: from ? .6 : 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: from ? 110 : 170, easing: 'cubic-bezier(.2, 1.1, .35, 1)' });
  }
  function hide(now) {
    clearTimeout(wait); if (!tile) return; tile = null;
    if (move) move.cancel();
    if (now === true || still.matches) { box.hidden = true; return; }
    const out = move = box.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.3)', opacity: 0 }], { duration: 90, easing: 'ease-in' });
    out.onfinish = () => { if (!tile) box.hidden = true; };
  }
  const at = e => { const t = e.target.closest && e.target.closest('.tile'); return t && t.zoom ? t : null; };
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const t = at(e); if (t === tile) return;
    clearTimeout(wait);
    if (!t) hide(); else if (tile) show(t); else wait = setTimeout(() => show(t), 40);  // (a quick pass over the page opens nothing)
  });
  document.documentElement.addEventListener('pointerleave', hide);
  document.addEventListener('click', e => { if (e.pointerType !== 'touch') return; const t = at(e); if (t && t !== tile) show(t); else hide(); });
  addEventListener('scroll', () => hide(true), { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
}
