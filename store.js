// Saves progress on this phone, and syncs it to the owner's Google Sheet if one is connected.
// The page talks to it through window.claude.use('db'), the same small interface as the first version.
{
const KEY = 'mfn-docs', URLKEY = 'mfn-sync-url';
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
let docs = read(KEY, {});              // path -> { t: ms of the last change, data }
const listeners = [], settingListeners = [], statusListeners = [];
let timer = 0, running = false, again = false, status = { text: '', at: read('mfn-sync-at', 0) };

const persist = () => localStorage.setItem(KEY, JSON.stringify(docs));
const snap = name => ({ metadata: { fromCache: false }, docs: Object.entries(docs).filter(([p]) => p.startsWith(name + '/')).map(([p, d]) => ({ id: p.split('/')[1], exists: true, data: () => d.data, metadata: {} })) });
const tell = () => { listeners.forEach(([n, f]) => f(snap(n))); settingListeners.forEach(f => f()); };
const say = text => { status.text = text; statusListeners.forEach(f => f(status)); };

const put = (path, data) => {
  const before = docs[path];
  docs[path] = { t: Math.max(Date.now(), (before?.t || 0) + 1), data: JSON.parse(JSON.stringify(data)) };
  try { persist(); } catch (e) { if (before) docs[path] = before; else delete docs[path]; throw e; }
  clearTimeout(timer); timer = setTimeout(sync, 1500);
};
const valid = (p, d) => /^(weeks\/w([1-9]|1\d)|camp\/(checks|settings))$/.test(p) && d && typeof d.t === 'number' && d.data && typeof d.data === 'object' && !Array.isArray(d.data);
// The newest change of each item wins.
const merge = other => { let n = 0; for (const [p, d] of Object.entries(other || {})) if (valid(p, d) && d.t > (docs[p]?.t || 0)) { docs[p] = { t: d.t, data: d.data }; n++; } if (n) { persist(); tell(); } return n; };

async function sync() {
  const url = read(URLKEY, '');
  if (!url) return say('Saved on this phone only.');
  if (running) { again = true; return; }
  if (!navigator.onLine) return say('Offline. Saved on this phone, and it will sync later.');
  running = true; say('Syncing…');
  try {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 30000);
    // text/plain keeps this a simple request, which Apps Script can answer
    const r = await fetch(url, { method: 'POST', body: JSON.stringify({ app: 'mfn', docs }), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', signal: stop.signal });
    clearTimeout(t);
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'refused');
    merge(j.docs); status.at = Date.now(); localStorage.setItem('mfn-sync-at', status.at);
    say('Synced to your Google Sheet.');
  } catch (e) { say('Couldn’t reach your Google Sheet. Everything is saved on this phone.'); }
  running = false;
  if (again) { again = false; sync(); }
}
addEventListener('online', sync);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });

window.claude = { use: async name => name !== 'db' ? null : {
  doc: path => ({ set: async data => put(path, data) }),
  collection: name => ({ onSnapshot: f => { listeners.push([name, f]); queueMicrotask(() => f(snap(name))); } }),
} };
window.mfn = {
  settings: () => docs['camp/settings']?.data || {},
  setSettings: s => { put('camp/settings', { ...window.mfn.settings(), ...s }); settingListeners.forEach(f => f()); },
  onSettings: f => settingListeners.push(f),
  url: () => read(URLKEY, ''), setUrl: u => u ? localStorage.setItem(URLKEY, JSON.stringify(u)) : localStorage.removeItem(URLKEY),
  sync, status: () => status, onStatus: f => { statusListeners.push(f); f(status); },
  backup: () => JSON.stringify({ app: 'mfn', saved: new Date().toISOString(), docs }, null, 1),
  restore: text => { const j = JSON.parse(text); if (j.app !== 'mfn') throw new Error('not a backup'); const n = merge(j.docs); sync(); return n; },
};
if (read('mfn-lock', null)) document.documentElement.classList.add('locked');
}
