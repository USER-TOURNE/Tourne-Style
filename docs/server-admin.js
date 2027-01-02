// The robot on the Table styles page: a server admin, standing in for your wallpaper's subject (Depth, and the Wallpaper VFX
// that keep to the subject or behind it). Drawn once, lit from the upper left with the page's green behind it, and kept as a
// picture: the cards lay it over the bars and the effects' shader reads the same one, so its outline is one and the same.
// 760 x 1000 units: its feet are past the bottom edge (y 1000), its middle at x 380.
const ServerAdmin = (() => {
  const W = 760, H = 1000, K = 1.5;
  const INK = { green: '#66ea97', coral: '#e57474', sage: '#b3d2be', gold: '#e5c76b', dark: '#0a1114' };
  let sprite = null;
  const box = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
  const path = d => new Path2D(d);

  function draw() {
    const cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K;
    const c = cv.getContext('2d'); c.scale(K, K); c.lineJoin = c.lineCap = 'round';
    const lin = (x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([at, col]) => g.addColorStop(at, col)); return g; };
    const rad = (x, y, r, ...stops) => { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([at, col]) => g.addColorStop(at, col)); return g; };
    const clip = (p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };
    // A grain over metal, so no large face is one even tone.
    const grain = document.createElement('canvas'); grain.width = grain.height = 64;
    { const g = grain.getContext('2d'), d = g.createImageData(64, 64); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = s * 16807 % 2147483647; const v = s % 256; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 20; } g.putImageData(d, 0, 0); }
    const grains = c.createPattern(grain, 'repeat');
    // A piece of metal: its shadow on what's behind it, its face, grain, the light along its upper left edge, green on its right.
    function metal(p, face, { shadow = 22, rim = 3, back = 0.55, lift = 0.5 } = {}) {
      c.save(); c.shadowColor = 'rgba(0,0,0,0.75)'; c.shadowBlur = shadow * K; c.shadowOffsetY = 8 * K; c.globalCompositeOperation = 'source-over'; c.fillStyle = face; c.fill(p); c.restore();
      clip(p, () => {
        c.fillStyle = grains; c.globalCompositeOperation = 'overlay'; c.fill(p); c.globalCompositeOperation = 'source-over';
        c.save(); c.translate(rim, rim); c.lineWidth = rim * 2.2; c.strokeStyle = `rgba(190,222,205,${lift})`; c.globalCompositeOperation = 'lighter'; c.stroke(p); c.restore();
        c.save(); c.translate(-rim * 1.1, -rim * 0.4); c.lineWidth = rim * 2.4; c.strokeStyle = `rgba(70,190,120,${back})`; c.stroke(p); c.restore();
      });
      c.lineWidth = 2; c.strokeStyle = '#060b0d'; c.stroke(p);
    }
    const steel = (x0, x1, a = '#486069', b = '#26383f', d = '#111c20') => lin(x0, 0, x1, 0, [0, a], [0.35, b], [0.8, d], [1, '#1c3329']);
    const lamp = (x, y, r, col) => { c.fillStyle = rad(x, y, r * 4.5, [0, col + 'aa'], [0.3, col + '44'], [1, col + '00']); c.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); c.fillStyle = rad(x - r * 0.3, y - r * 0.3, r * 1.3, [0, '#e6f5d6'], [0.35, col], [1, col]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const screw = (x, y, r = 6) => { c.fillStyle = rad(x - 2, y - 2, r * 1.4, [0, '#7f9a94'], [1, '#1a282d']); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#0a1114'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - r * 0.6, y - r * 0.5); c.lineTo(x + r * 0.6, y + r * 0.5); c.stroke(); };
    // A cable: a dark edge, its colour, and a light along its top.
    const cable = (d, col, w = 11) => { const p = path(d); c.save(); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 9 * K; c.shadowOffsetY = 6 * K; c.lineWidth = w + 4; c.strokeStyle = '#060b0d'; c.stroke(p); c.restore(); c.lineWidth = w; c.strokeStyle = col; c.stroke(p); c.save(); c.translate(-w * 0.18, -w * 0.2); c.lineWidth = w * 0.28; c.strokeStyle = 'rgba(225,245,220,0.5)'; c.stroke(p); c.restore(); };
    const joint = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, 7); metal(p, rad(x - r * 0.4, y - r * 0.5, r * 1.9, [0, '#5d7a80'], [0.5, '#25373d'], [1, '#0c1518']), { rim: 2.5 }); c.strokeStyle = 'rgba(5,10,12,0.9)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r * 0.56, 0, 7); c.stroke(); screw(x, y, r * 0.3); };
    // A limb from a to b, as a tube with rings.
    function limb(ax, ay, bx, by, wa, wb, rings = 0) {
      const a = Math.atan2(by - ay, bx - ax), l = Math.hypot(bx - ax, by - ay); c.save(); c.translate(ax, ay); c.rotate(a);
      const p = path(`M0 ${-wa} L${l} ${-wb} L${l} ${wb} L0 ${wa} Z`), up = Math.cos(a) < 0 ? 1 : -1;
      metal(p, lin(0, up * wa, 0, -up * wa, [0, '#54707a'], [0.3, '#2b4047'], [0.75, '#101a1e'], [1, '#1d3a2c']), { rim: 2, lift: 0.3 });
      for (let i = 0; i < rings; i++) { const x = l * (0.3 + i * 0.13), w = wa + (wb - wa) * x / l; c.strokeStyle = 'rgba(4,8,10,0.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, -w); c.lineTo(x, w); c.stroke(); c.strokeStyle = 'rgba(150,190,175,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 4, -w); c.lineTo(x + 4, w); c.stroke(); }
      c.restore();
    }

    // The coil of cable over its far shoulder, behind the arm.
    for (const [r, col] of [[92, '#2f7a50'], [78, '#4cb978'], [64, '#2f7a50']]) cable(`M${560 - r * 0.55} 430 a${r * 0.78} ${r * 1.35} 8 1 0 ${r * 1.5} 10 a${r * 0.78} ${r * 1.35} 8 1 0 ${-r * 1.5} -10`, col, 12);

    // Neck: a bellows and two cables.
    metal(box(326, 262, 108, 84, 10), steel(326, 434, '#3b5058', '#1e2d33', '#0b1215'), { rim: 2 });
    for (let y = 276; y < 336; y += 13) { c.fillStyle = 'rgba(4,8,10,0.9)'; c.fillRect(328, y, 104, 5); c.fillStyle = 'rgba(160,200,185,0.22)'; c.fillRect(330, y + 5, 100, 2); }

    // Upper arms go behind the cabinet's shoulders.
    limb(146, 440, 96, 660, 44, 37, 2); limb(614, 440, 664, 668, 44, 37, 2);

    // The body: a server cabinet with shoulders.
    const body = path('M232 322 H528 Q632 328 642 430 L612 560 L592 1010 H168 L148 560 L118 430 Q128 328 232 322 Z');
    metal(body, lin(118, 320, 660, 900, [0, '#4d6670'], [0.3, '#2b3f46'], [0.7, '#131f23'], [1, '#14261e']), { shadow: 30, rim: 4, lift: 0.55 });
    clip(body, () => {  // (the head's shadow over the shoulders, and the floor's dark coming up)
      c.fillStyle = rad(390, 318, 190, [0, 'rgba(0,0,0,0.75)'], [1, 'rgba(0,0,0,0)']); c.fillRect(150, 300, 480, 220);
      c.fillStyle = lin(0, 780, 0, 1000, [0, 'rgba(4,9,11,0)'], [1, 'rgba(4,9,11,0.7)']); c.fillRect(100, 780, 560, 230);
    });
    for (const [x, y] of [[178, 400], [582, 400], [196, 900], [564, 900]]) screw(x, y, 9);

    // The rack in its chest: a dark opening with its rails.
    const rack = box(218, 392, 324, 560, 12);
    c.fillStyle = '#05090b'; c.fill(rack); clip(rack, () => { c.fillStyle = lin(0, 392, 0, 470, [0, 'rgba(0,0,0,0.9)'], [1, 'rgba(0,0,0,0)']); c.fillRect(218, 392, 324, 90); });
    c.strokeStyle = 'rgba(4,8,10,1)'; c.lineWidth = 5; c.stroke(rack); c.save(); c.translate(2, 3); c.strokeStyle = 'rgba(150,195,175,0.4)'; c.lineWidth = 2; c.stroke(rack); c.restore();
    const unit = (y, h) => { metal(box(232, y, 296, h, 6), lin(232, y, 528, y + h, [0, '#3d535b'], [0.5, '#22333a'], [1, '#121d21']), { shadow: 8, rim: 2, lift: 0.45, back: 0.35 }); for (const sx of [243, 517]) for (const sy of [y + 14, y + h - 14]) screw(sx, sy, 4.5); };
    // Drives, eight of them: one's failed, as one always has.
    unit(406, 138);
    for (let i = 0; i < 8; i++) {
      const x = 258 + i * 31, p = box(x, 420, 26, 110, 4); metal(p, lin(x, 420, x + 26, 530, [0, '#2f434a'], [1, '#0d1619']), { shadow: 4, rim: 1.4, back: 0.3 });
      c.fillStyle = '#060b0d'; for (let k = 0; k < 4; k++) c.fillRect(x + 6, 474 + k * 12, 14, 6);
      lamp(x + 13, 440, 5, i === 5 ? INK.coral : INK.green);
    }
    // A screen: what it's running.
    unit(554, 128);
    const scr = box(262, 568, 236, 100, 6); c.fillStyle = lin(262, 568, 262, 668, [0, '#0c1b16'], [1, '#07100d']); c.fill(scr);
    clip(scr, () => {
      c.fillStyle = rad(360, 600, 190, [0, 'rgba(102,234,151,0.2)'], [1, 'rgba(102,234,151,0)']); c.fillRect(262, 568, 236, 100);
      c.font = '24px "Departure Mono", monospace'; c.textBaseline = 'top'; c.shadowColor = INK.green; c.shadowBlur = 10 * K; c.fillStyle = INK.green;
      c.fillText('$ uptime', 312, 578); c.fillText('1337 days', 312, 606); c.fillStyle = INK.gold; c.shadowColor = INK.gold; c.fillText('load 0.42', 312, 634); c.shadowBlur = 0;
      c.fillStyle = 'rgba(0,0,0,0.28)'; for (let y = 568; y < 668; y += 5) c.fillRect(262, y, 236, 2);
      c.fillStyle = lin(262, 568, 420, 668, [0, 'rgba(210,240,220,0.16)'], [0.45, 'rgba(210,240,220,0)']); c.fillRect(262, 568, 236, 100);
    });
    c.strokeStyle = '#05090b'; c.lineWidth = 4; c.stroke(scr);
    // The patch panel, and what's plugged in.
    unit(692, 110);
    for (let i = 0; i < 12; i++) { const x = 262 + (i % 6) * 40, y = 706 + (i > 5 ? 44 : 0); c.fillStyle = '#04080a'; c.fill(box(x, y, 30, 30, 3)); c.fillStyle = '#b59a4c'; for (let k = 0; k < 5; k++) c.fillRect(x + 6 + k * 4, y + 3, 2, 7); c.strokeStyle = 'rgba(150,195,175,0.35)'; c.lineWidth = 1.5; c.stroke(box(x, y, 30, 30, 3)); }
    // A vent.
    unit(812, 126);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 17; i++) { const x = 266 + i * 14.2 + (j % 2) * 7, y = 830 + j * 15; c.fillStyle = '#04080a'; c.beginPath(); c.arc(x, y, 4.6, 0, 7); c.fill(); c.strokeStyle = 'rgba(150,195,175,0.2)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, 4.6, 0.3, 2.2); c.stroke(); }
    const plug = (x, y, col) => { metal(box(x, y, 24, 30, 4), lin(x, y, x + 24, y, [0, '#8ea79c'], [1, '#31454a']), { shadow: 5, rim: 1.2, back: 0 }); c.fillStyle = col; c.fillRect(x + 4, y + 20, 16, 8); };
    cable('M277 736 C270 850 330 880 350 1000', INK.coral); plug(265, 708, INK.coral);
    cable('M357 780 C352 870 300 900 286 1000', '#4cb978'); plug(345, 752, INK.green);
    cable('M477 736 C500 860 420 900 430 1000', INK.gold); plug(465, 708, INK.gold);
    cable('M437 780 C440 840 510 880 500 1000', '#7ea893'); plug(425, 752, INK.sage);

    // The lanyard: a pass that opens every door.
    c.save(); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 8 * K; c.shadowOffsetY = 5 * K; c.lineWidth = 13; c.strokeStyle = '#a34c4c'; c.stroke(path('M330 330 L384 424 L446 330')); c.restore();
    c.lineWidth = 9; c.strokeStyle = INK.coral; c.stroke(path('M330 330 L384 424 L446 330'));
    c.save(); c.translate(384, 424); c.rotate(-0.06); metal(box(-7, -8, 14, 22, 4), lin(-7, 0, 7, 0, [0, '#a9c2b4'], [1, '#3a5056']), { shadow: 4, rim: 1, back: 0 });
    metal(box(-46, 12, 92, 116, 8), lin(-46, 12, 46, 128, [0, '#c4d8c0'], [1, '#7f9f8e']), { shadow: 14, rim: 2, back: 0.2 });
    c.fillStyle = INK.coral; c.fillRect(-46, 26, 92, 24); c.fillStyle = '#1b292e'; c.fill(box(-22, 58, 44, 34, 6)); c.fillStyle = INK.green; c.fillRect(-12, 68, 7, 12); c.fillRect(5, 68, 7, 12);
    c.font = '24px "Departure Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#14201c'; c.fillText('ROOT', 0, 109); c.restore(); c.textAlign = 'left';

    // Shoulders, over the arms.
    joint(146, 428, 56); joint(614, 428, 56);

    // Its arm on the left: bent up, a mug in the hand.
    limb(96, 664, 214, 590, 38, 31, 2); joint(96, 664, 43);
    {
      const mug = path('M196 486 H300 L292 606 Q290 618 276 618 H220 Q206 618 204 606 Z'), ear = path('M200 512 C150 504 150 590 206 584');
      c.save(); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 10 * K; c.lineWidth = 19; c.strokeStyle = '#060b0d'; c.stroke(ear); c.restore(); c.lineWidth = 14; c.strokeStyle = lin(150, 500, 206, 590, [0, '#8fd9ab'], [1, '#2b6b47']); c.stroke(ear);
      metal(mug, lin(196, 0, 300, 0, [0, '#8be3ad'], [0.4, '#4db67a'], [1, '#1d4e35']), { shadow: 18, rim: 2.5, lift: 0.6 });
      c.fillStyle = '#0b1512'; c.beginPath(); c.ellipse(248, 488, 51, 10, 0, 0, 7); c.fill(); c.fillStyle = '#3c2619'; c.beginPath(); c.ellipse(248, 491, 45, 7, 0, 0, 7); c.fill(); c.strokeStyle = '#a5efc0'; c.lineWidth = 3; c.beginPath(); c.ellipse(248, 488, 51, 10, 0, 0, 7); c.stroke();
      c.font = '38px "Departure Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0d1f17'; c.fillText('>_', 254, 526); c.textAlign = 'left';
      metal(box(188, 556, 42, 74, 16), rad(200, 570, 80, [0, '#5d7a80'], [0.6, '#22343a'], [1, '#0e181b']), { rim: 2 });
      for (let i = 0; i < 3; i++) metal(box(216, 560 + i * 23, 50, 20, 9), lin(0, 560 + i * 23, 0, 580 + i * 23, [0, '#5b777e'], [0.5, '#2a3e45'], [1, '#101a1e']), { shadow: 7, rim: 1.6 });
    }
    // Its arm on the right: down, with the end of the cable it's about to plug in.
    limb(664, 668, 640, 858, 38, 31, 2); joint(664, 668, 43);
    cable('M706 452 C752 560 748 800 668 896', '#4cb978', 12);
    metal(box(606, 850, 70, 62, 18), rad(624, 862, 96, [0, '#5d7a80'], [0.6, '#22343a'], [1, '#0e181b']), { rim: 2 });
    for (let i = 0; i < 3; i++) metal(box(596, 862 + i * 21, 52, 19, 9), lin(0, 862 + i * 21, 0, 881 + i * 21, [0, '#5b777e'], [0.5, '#2a3e45'], [1, '#101a1e']), { shadow: 7, rim: 1.6 });
    c.save(); c.translate(636, 918); c.rotate(0.16); metal(box(-17, 0, 34, 42, 4), lin(-17, 0, 17, 0, [0, '#b9d0c0'], [0.5, '#7b988f'], [1, '#364b50']), { shadow: 8, rim: 1.6, back: 0.2 }); c.fillStyle = INK.gold; for (let k = 0; k < 5; k++) c.fillRect(-11 + k * 5, 30, 3, 10); c.restore();

    // The head: an old monitor, with a headset for the night shift.
    metal(box(455, 18, 12, 50, 5), lin(455, 0, 467, 0, [0, '#8aa59b'], [1, '#1e2d33']), { shadow: 4, rim: 1, back: 0.2 });
    const head = path('M252 52 H508 Q532 52 531 78 L522 250 Q520 278 492 278 H268 Q240 278 238 250 L229 78 Q228 52 252 52 Z');
    metal(head, lin(228, 50, 532, 280, [0, '#647f86'], [0.35, '#35494f'], [0.75, '#182429'], [1, '#173226']), { shadow: 26, rim: 4, lift: 0.65, back: 0.7 });
    for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(4,8,10,0.85)'; c.fillRect(340 + i * 12, 60, 6, 11); }
    const bez = box(258, 80, 244, 168, 26), glass = box(270, 91, 220, 146, 20);
    c.fillStyle = lin(258, 80, 502, 248, [0, '#05090b'], [1, '#22343a']); c.fill(bez);
    c.fillStyle = rad(372, 150, 180, [0, '#15392a'], [0.6, '#0b1c17'], [1, '#050c0b']); c.fill(glass);
    clip(glass, () => {
      c.shadowColor = INK.green; c.shadowBlur = 24 * K; c.fillStyle = INK.green;
      c.fill(box(312, 126, 30, 52, 9)); c.fill(box(418, 126, 30, 52, 9)); c.fill(box(352, 200, 56, 9, 4)); c.shadowBlur = 0;
      c.fillStyle = 'rgba(214,250,214,0.75)'; c.fill(box(318, 132, 10, 16, 4)); c.fill(box(424, 132, 10, 16, 4));
      c.fillStyle = 'rgba(0,0,0,0.26)'; for (let y = 91; y < 238; y += 6) c.fillRect(270, y, 220, 2.4);
      c.fillStyle = lin(270, 91, 400, 237, [0, 'rgba(215,245,225,0.28)'], [0.38, 'rgba(215,245,225,0.05)'], [0.4, 'rgba(215,245,225,0)']); c.fillRect(270, 91, 220, 146);
    });
    c.strokeStyle = '#030607'; c.lineWidth = 4; c.stroke(glass); lamp(486, 263, 5, INK.coral); for (const x of [276, 292, 308]) { c.fillStyle = '#05090b'; c.fillRect(x, 259, 9, 7); }
    // The headset: its band, two cups, and the microphone.
    c.save(); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 10 * K; c.lineWidth = 20; c.strokeStyle = '#060b0d'; const band = path('M222 150 C214 8 546 8 538 150'); c.stroke(band); c.lineWidth = 15; c.shadowBlur = 0; c.strokeStyle = lin(214, 0, 546, 0, [0, '#e98b8b'], [0.45, '#b25252'], [1, '#6a2f33']); c.stroke(band); c.restore();
    for (const s of [0, 1]) { const x = s ? 514 : 198, p = box(x, 124, 48, 90, 20); metal(p, lin(x, 124, x + 48, 214, [0, '#4f6870'], [0.5, '#22343a'], [1, '#0d1619']), { shadow: 12, rim: 2.5 }); c.fillStyle = s ? '#8f4246' : INK.coral; c.fill(box(x + 13, 144, 22, 50, 10)); }
    cable('M220 206 C214 262 262 268 318 246', '#22343a', 9); metal(box(306, 231, 42, 24, 11), lin(0, 231, 0, 255, [0, '#4f6870'], [1, '#0d1619']), { shadow: 8, rim: 1.6 });
    lamp(461, 18, 9, INK.coral);

    // The one thing that has to be clean is its outline: nothing half there outside it (shadows and the lamps' glow, which fell
    // on what's behind), and a thin line of the page's green round it all.
    const d = c.getImageData(0, 0, cv.width, cv.height), a = d.data, n = cv.width, m = cv.height, solid = new Uint8Array(n * m);
    for (let i = 0; i < solid.length; i++) solid[i] = a[i * 4 + 3] > 250 ? 1 : 0;
    for (let i = 0; i < solid.length; i++) if (!solid[i]) a[i * 4 + 3] = 0;
    c.putImageData(d, 0, 0);
    const out = document.createElement('canvas'); out.width = n; out.height = m; const o = out.getContext('2d');
    const line = document.createElement('canvas'); line.width = n; line.height = m; const l = line.getContext('2d');
    l.drawImage(cv, 0, 0); l.globalCompositeOperation = 'source-in'; l.fillStyle = '#4a8f6b'; l.fillRect(0, 0, n, m);
    for (let i = 0; i < 16; i++) o.drawImage(line, Math.cos(i * Math.PI / 8) * 3, Math.sin(i * Math.PI / 8) * 3);
    o.drawImage(cv, 0, 0);
    return out;
  }
  // The picture halved as often as it can be and still be as tall as it's drawn (halving is what keeps its fine lines clean).
  function sized(pic, px) {
    const all = pic.halves || (pic.halves = [pic]);
    let i = 0;
    for (; all[i].height / 2 >= px && i < 5; i++) if (!all[i + 1]) {
      const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = Math.round(all[i].width / 2); cv.height = Math.round(all[i].height / 2);
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(all[i], 0, 0, cv.width, cv.height); all.push(cv);
    }
    return all[i];
  }
  return {
    ready: null,  // (called when the picture is made again: what's drawn with it is drawn again)
    // The picture, W x H units at K px each: made on first use, and again once its lettering's typeface is in.
    picture() {
      if (!sprite) { sprite = draw(); sprite.turn = 1; if (document.fonts && !document.fonts.check('24px "Departure Mono"')) document.fonts.load('24px "Departure Mono"').then(() => { const again = draw(); again.turn = 2; sprite = again; if (this.ready) this.ready(); }).catch(() => {}); }
      return sprite;
    },
    W, H,
    // Laid on a 2D canvas, its base at (x, y), h tall.
    draw(ctx, x, y, h) { const w = h * W / H, m = ctx.getTransform(), px = h * Math.hypot(m.c, m.d); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(sized(this.picture(), px), x - w / 2, y - h, w, h); ctx.restore(); },
  };
})();
