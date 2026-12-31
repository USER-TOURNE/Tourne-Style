/* "Get the pack" on the icons page: tick the groups you want, and your browser joins them into one zip, with a
   pack.tsv that lists only what's in it. Each group is a zip on the icon-downloads branch (icon-packs/make-groups.py
   makes them); they're joined as they are, nothing is unpacked or sent anywhere. */
const PACKS_AT = new URLSearchParams(location.search).has('local') ? 'icons/_groups/' : 'https://raw.githubusercontent.com/USER-TOURNE/Tourne-Style/icon-downloads/';
const packGroups = fetch('icons/groups.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));

const crcTable = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; return n >>> 0; });
const crc32 = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = c >>> 8 ^ crcTable[(c ^ b[i]) & 255]; return ~c >>> 0; };

// A zip's entries: its name, its central record, and its data as packed.
function zipEntries(buf) {
  const v = new DataView(buf), b = new Uint8Array(buf); let end = b.length - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not a zip');
  const list = []; let at = v.getUint32(end + 16, true);
  for (let n = v.getUint16(end + 10, true); n > 0; n--) {
    const size = v.getUint32(at + 20, true), nameLen = v.getUint16(at + 28, true), from = v.getUint32(at + 42, true);
    const data = from + 30 + v.getUint16(from + 26, true) + v.getUint16(from + 28, true);
    list.push({ name: new TextDecoder().decode(b.subarray(at + 46, at + 46 + nameLen)), nameBytes: b.subarray(at + 46, at + 46 + nameLen),
      flags: v.getUint16(at + 8, true) & ~8, how: v.getUint16(at + 10, true), time: v.getUint32(at + 12, true), crc: v.getUint32(at + 16, true),
      full: v.getUint32(at + 24, true), attr: v.getUint32(at + 38, true), data: b.subarray(data, data + size) });
    at += 46 + nameLen + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  return list;
}

function writeZip(entries) {
  const parts = [], central = []; let at = 0, cSize = 0;
  for (const e of entries) {
    const l = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
    l.setUint32(0, 0x04034b50, true); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true);
    for (const [d, o] of [[l, 4], [c, 6]]) {
      d.setUint16(o, 20, true); d.setUint16(o + 2, e.flags, true); d.setUint16(o + 4, e.how, true); d.setUint32(o + 6, e.time, true);
      d.setUint32(o + 10, e.crc, true); d.setUint32(o + 14, e.data.length, true); d.setUint32(o + 18, e.full, true); d.setUint16(o + 22, e.nameBytes.length, true);
    }
    c.setUint32(42, at, true);
    parts.push(l.buffer, e.nameBytes, e.data); central.push(c.buffer, e.nameBytes);
    at += 30 + e.nameBytes.length + e.data.length; cSize += 46 + e.nameBytes.length;
  }
  const z = new DataView(new ArrayBuffer(22));
  z.setUint32(0, 0x06054b50, true); z.setUint16(8, entries.length, true); z.setUint16(10, entries.length, true); z.setUint32(12, cSize, true); z.setUint32(16, at, true);
  return new Blob([...parts, ...central, z.buffer], { type: 'application/zip' });
}

// Several groups' zips as one: each file once, their pack.tsv lists joined.
function joinZips(bufs) {
  const files = new Map(), head = [], rows = new Set(); let list = null;
  for (const buf of bufs) for (const e of zipEntries(buf)) {
    if (!e.name.endsWith('/pack.tsv')) { if (!files.has(e.name)) files.set(e.name, e); continue; }
    list = list || e;
    for (const line of new TextDecoder('utf-16le').decode(e.data).split('\r\n')) if (line.startsWith('#')) { if (!head.includes(line)) head.push(line); } else if (line) rows.add(line);
  }
  if (!list) return writeZip([...files.values()]);
  const text = [...head, ...rows, ''].join('\r\n'), data = new Uint8Array(2 + text.length * 2), v = new DataView(data.buffer);
  v.setUint16(0, 0xFEFF, true); for (let i = 0; i < text.length; i++) v.setUint16(2 + i * 2, text.charCodeAt(i), true);
  return writeZip([{ ...list, how: 0, crc: crc32(data), full: data.length, data }, ...files.values()]);
}

const sizeText = n => n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';

/* Puts the button and its list into a pack's section. */
function getPack(p, actions, after) {
  const make = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const open = make('button', 'btn', 'Get the pack'); open.type = 'button'; open.setAttribute('aria-expanded', 'false'); actions.append(open);
  let box = null;
  open.onclick = async () => {
    if (!box) box = await build();
    box.hidden = !box.hidden; open.setAttribute('aria-expanded', String(!box.hidden));
  };
  async function build() {
    const groups = (await packGroups)[p.id] || [], box = make('div', 'get'); box.hidden = true; after.after(box);
    if (!groups.length) { box.append(make('div', 'say', "The list couldn't be loaded. The pack is on GitHub, with the button beside this one.")); return box; }
    const set = make('fieldset'); set.append(make('legend', null, 'What goes in'));
    const ticks = groups.map(g => {
      const l = make('label'), t = make('input'); t.type = 'checkbox'; t.checked = true; t.onchange = tell;
      l.append(t, make('b', null, g.name), make('span', null, `${g.n.toLocaleString('en')} ${g.n === 1 ? 'file' : 'files'}`), make('span', null, sizeText(g.size))); set.append(l); return t;
    });
    const foot = make('div', 'actions'), all = make('button', 'btn', 'All'), none = make('button', 'btn', 'None'), go = make('button', 'btn go', 'Download'), say = make('span', 'say'); say.setAttribute('role', 'status');
    for (const b of [all, none, go]) b.type = 'button';
    const every = on => () => { ticks.forEach(t => { t.checked = on; }); tell(); };
    all.onclick = every(true); none.onclick = every(false);
    foot.append(all, none, go, say); box.append(set, foot);
    const picked = () => groups.filter((g, i) => ticks[i].checked);
    function tell() {
      const some = picked(); go.disabled = !some.length;
      say.textContent = some.length ? `${some.reduce((a, g) => a + g.n, 0).toLocaleString('en')} files, ${sizeText(some.reduce((a, g) => a + g.size, 0))}` : 'Tick at least one';
    }
    go.onclick = async () => {
      const some = picked(), total = some.reduce((a, g) => a + g.size, 0); let got = 0;
      const lock = on => { for (const e of [...ticks, all, none, go]) e.disabled = on; };
      lock(true);
      try {
        const bufs = await Promise.all(some.map(async g => {
          const r = await fetch(PACKS_AT + g.file + '?v=' + g.v); if (!r.ok) throw new Error(r.status);
          const reader = r.body.getReader(), bits = [];
          for (;;) { const { done, value } = await reader.read(); if (done) break; bits.push(value); got += value.length; say.textContent = `Fetching ${Math.min(99, Math.floor(got / total * 100))}%`; }
          return new Blob(bits).arrayBuffer();
        }));
        say.textContent = 'Packing';
        const a = make('a'); a.href = URL.createObjectURL(joinZips(bufs));
        a.download = p.name.replace(/[^\w]+/g, '-') + (some.length === groups.length ? '' : some.length === 1 ? '-' + some[0].name.replace(/'/g, '').replace(/[^\w]+/g, '-').replace(/-$/, '') : '-picked') + '.zip';
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        lock(false); say.textContent = `Done: ${a.download}`;
      } catch { lock(false); say.textContent = "That didn't come through. Try again in a moment, or take it from GitHub."; }
    };
    tell(); return box;
  }
}
