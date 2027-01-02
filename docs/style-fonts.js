// The fonts the shared styles name, for the previews (the Styles and Lyrics pages). A style only carries a font's name, so a
// phone, or a PC without it, drew its own font in its place. The ones whose licence lets this site carry them are in
// fonts/list.js (the bot takes more in from shares once their licence checks out) and come in when a card needs one. One it
// can't carry is drawn with the nearest that's here, and the card says so.
const StyleFonts = (() => {
  // (one file for every name it goes by: Departure Mono's letters are the same in each of its builds)
  const HERE = {}, LIST = typeof FONTS_HERE === 'undefined' ? [] : FONTS_HERE;
  for (const f of LIST) for (const n of [f.family, ...f.also]) HERE[n.toLowerCase()] = f.file;
  const NEAR = { delicatus: [HERE.scientifica, 'scientifica'], scientificacaps: [HERE.scientifica, 'scientifica'] };  // (free for personal use, or no licence given)
  const WINDOWS = /^(segoe ui|consolas|cascadia|bahnschrift|calibri|cambria|candara|constantia|corbel|ebrima|gabriola|ink free|leelawadee|malgun gothic|microsoft |ms |nirmala|sitka|yu gothic|lucida console)/i;
  const asked = new Map(), dir = new URL('fonts/', document.baseURI).href;
  const pen = document.createElement('canvas').getContext('2d'), SAMPLE = 'mmWWiill 0123 Qgj&@';
  // Whether this device has it: a text set in it is then not as wide as both of the browser's own in its place.
  const installed = name => ['monospace', 'serif'].some(other => {
    pen.font = `40px ${other}`; const w = pen.measureText(SAMPLE).width;
    pen.font = `40px "${name}", ${other}`; return Math.abs(pen.measureText(SAMPLE).width - w) > 0.01;
  });
  const self = {
    ready: null,  // (called as each comes in: what was drawn without it is drawn again)
    // Has a style's font come in if it can be had. What's shown for it: { own: true } the font itself, else { as: the
    // nearest's name, or '' for this device's own font }.
    want(name) {
      name = String(name || '').replace(/["\\]/g, '').trim(); const key = name.toLowerCase();
      if (!key) return { own: true };
      if (asked.has(key)) return asked.get(key);
      const near = NEAR[key], has = !HERE[key] && installed(name), file = HERE[key] || (!has && near && near[0]);
      const got = { name, own: !!HERE[key] || has, as: !HERE[key] && !has && near ? near[1] : '', file: file || '' };
      asked.set(key, got);
      if (file && window.FontFace && document.fonts) {  // (under the name the style has for it, so nothing else needs to know)
        const face = new FontFace(name, `url("${dir}${file}")`); document.fonts.add(face);
        face.load().then(() => { if (self.ready) self.ready(); }, () => { got.own = has; got.as = ''; });
      }
      return got;
    },
    // The same for a page of its own (the web engine's frame): its @font-face, and where that may load from.
    css(name) { const g = self.want(name); return g.file ? `@font-face{font-family:"${g.name}";src:url("${dir}${g.file}");font-display:block}` : ''; },
    origin: new URL(dir).origin,
    // The fonts here, for the page's foot: each with who made it and its licence.
    credits(el) {
      LIST.filter(f => f.family !== 'Departure Mono').forEach((f, i) => {
        const a = document.createElement('a'); a.href = 'fonts/' + f.licenceFile; a.textContent = f.family;
        el.append(i ? ', ' : ' For the styles that use them: ', a, `${f.by ? ' by ' + f.by : ''} (${f.licence})`);
      });
      if (LIST.length > 1) el.append('.');
    },
    // Said on a card when its font isn't what's shown ('' when it is).
    note(name, what) {
      const g = self.want(name); if (g.own) return '';
      return g.as ? `${what} in ${g.as}: its font, ${g.name}, isn't on this device, and its licence doesn't let this page bring it`
        : WINDOWS.test(g.name) ? `${what} in this device's own font: ${g.name} comes with Windows` : `${what} in this device's own font: ${g.name} isn't on it, and this page doesn't have it`;
    },
  };
  return self;
})();
