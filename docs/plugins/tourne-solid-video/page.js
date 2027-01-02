// Where the video is on this page, told when it changes. Nothing else of the page is read or sent: a place, a size, and the
// page's title, which is how its window is known.
(() => {
  let port = null, last = '', until = 0, asked = 0, watched = null;
  const sizes = new ResizeObserver(() => soon());

  const shown = (r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  // The largest video that has been started and takes a good part of the page (a preview under the pointer doesn't).
  function find() {
    let best = null, most = innerWidth * innerHeight * 0.11;
    for (const v of document.querySelectorAll('video')) {
      if (!v.readyState || (v.paused && !v.played.length)) continue;
      const r = v.getBoundingClientRect(), size = r.width * r.height;
      if (shown(r) && size > most) best = v, most = size;
    }
    return best;
  }
  function place() {
    if (document.visibilityState !== 'visible') return null;
    const v = find();
    if (!v) return null;
    const player = v.closest('.html5-video-player, .watch-video') || v;  // (with the player's own black bars)
    if (player !== watched) sizes.disconnect(), sizes.observe(player), sizes.observe(document.documentElement), watched = player;
    const r = player.getBoundingClientRect();
    let top = Math.max(0, r.top), round = 0;
    for (let e = player, i = 0; e && i < 4; e = e.parentElement, i++) round = Math.max(round, parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0);
    const bar = !document.fullscreenElement && document.querySelector('#masthead-container');  // (YouTube's bar lies over what's scrolled under it)
    if (bar) { const b = bar.getBoundingClientRect(); if (b.height > 0 && b.top <= 0 && b.bottom > top) top = b.bottom; }
    const left = Math.max(0, r.left), right = Math.min(innerWidth, r.right), bottom = Math.min(innerHeight, r.bottom);
    if (right - left < 40 || bottom - top < 40) return null;
    return { x: left, y: top, w: right - left, h: bottom - top, r: top > r.top ? 0 : Math.min(round, 40) };
  }
  function tell() {
    const at = place(), now = JSON.stringify(at && { t: document.title, ...at, vw: innerWidth, vh: innerHeight, d: devicePixelRatio });
    if (now === last || (!at && !last)) return;
    if (!port) {
      try { port = chrome.runtime.connect(); } catch { return; }  // (the extension was taken away or made anew: this page is done)
      port.onDisconnect.addListener(() => { port = null, last = ''; });
    }
    last = now;
    port.postMessage(JSON.parse(now));
    until = Math.max(until, performance.now() + 250);
  }
  // Looked at picture by picture for a moment after anything that could move it, and not at all otherwise.
  function step() {
    asked = 0, tell();
    if (performance.now() < until) asked = requestAnimationFrame(step);
  }
  function soon(ms = 400) {
    until = Math.max(until, performance.now() + ms);
    if (!asked) asked = document.visibilityState === 'visible' ? requestAnimationFrame(step) : setTimeout(step, 0);
  }
  for (const e of ['play', 'playing', 'pause', 'loadedmetadata', 'emptied', 'ended', 'scroll', 'fullscreenchange', 'transitionrun', 'transitionend', 'click'])
    document.addEventListener(e, () => soon(e === 'scroll' ? 150 : 600), { capture: true, passive: true });
  for (const e of ['yt-navigate-finish', 'yt-page-data-updated']) document.addEventListener(e, () => soon(1200));
  document.addEventListener('visibilitychange', () => soon());
  addEventListener('resize', () => soon()), addEventListener('pageshow', () => soon()), addEventListener('popstate', () => soon(1200));
  const title = document.querySelector('title');
  if (title) new MutationObserver(() => soon()).observe(title, { childList: true, characterData: true, subtree: true });
  soon(1500);
})();
