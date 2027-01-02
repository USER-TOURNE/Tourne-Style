// Passes on what the pages say to Tourne Desktop (tournectl, started by the browser for this extension alone).
let desk = null, failed = 0;
const tabs = new Map();  // (each tab's window and last word, said again when Tourne Desktop comes back)

function open() {
  if (desk) return desk;
  if (Date.now() - failed < 5000) return null;  // (not there, or switched off in Studio)
  desk = chrome.runtime.connectNative('com.tourne.solidvideo');
  desk.onDisconnect.addListener(() => { void chrome.runtime.lastError; desk = null, failed = Date.now(); });
  for (const one of tabs.values()) desk.postMessage(one);
  return desk;
}
function say(tab, window_, at) {
  const one = { tab, window: window_, ...(at || { none: true }) };
  if (at) tabs.set(tab, one); else tabs.delete(tab);
  if (!at && !desk) return;  // (nobody to tell that it's gone)
  const had = desk, to = open();
  if (to && had) to.postMessage(one);  // (a fresh link has just been told of every tab)
}
chrome.runtime.onConnect.addListener((port) => {
  const tab = port.sender?.tab;
  if (!tab) return port.disconnect();
  port.onMessage.addListener(async (at) => {
    let window_ = tab.windowId;
    try { window_ = (await chrome.tabs.get(tab.id)).windowId; } catch {}  // (it may have been dragged to another)
    say(tab.id, window_, at);
  });
  port.onDisconnect.addListener(() => { void chrome.runtime.lastError; say(tab.id, tab.windowId, null); });
});
