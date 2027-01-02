// The app around the plan: lock, settings, backup, install and offline use.
{
const $ = i => document.getElementById(i), LOCK = 'mfn-lock', AWAY = 60000;
const lockData = () => { try { return JSON.parse(localStorage.getItem(LOCK)); } catch { return null; } };
const b64 = a => btoa(String.fromCharCode(...new Uint8Array(a))), un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const random = n => crypto.getRandomValues(new Uint8Array(n));
const hash = async (pin, salt) => b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 200000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']), 256));

// LOCK. It keeps people who pick up this phone out of the app. It does not encrypt what is saved.
const open = () => { document.documentElement.classList.remove('locked'); $('lock').hidden = true; $('pin').value = ''; $('lockMsg').textContent = ''; dispatchEvent(new Event('resize')); };
const shut = () => { if (!lockData()) return; document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.documentElement.classList.add('locked'); $('lock').hidden = false; $('unlock').hidden = !lockData().id; };
let asking = false;
const scan = async quiet => {
  const l = lockData(); if (!l?.id || asking) return; asking = true;
  try {
    await navigator.credentials.get({ publicKey: { challenge: random(32), allowCredentials: [{ type: 'public-key', id: un64(l.id), transports: ['internal'] }], userVerification: 'required', timeout: 60000 } });
    open();
  } catch { if (!quiet) $('lockMsg').textContent = 'No match. Try again or use your PIN.'; }
  asking = false;
};
$('unlock').onclick = () => scan(false);
let wrong = 0, waitUntil = 0;
$('pinForm').onsubmit = async e => {
  e.preventDefault(); const l = lockData();
  if (Date.now() < waitUntil) return void ($('lockMsg').textContent = 'Too many tries. Wait 30 seconds.');
  if (await hash($('pin').value, un64(l.salt)) === l.pin) { wrong = 0; open(); }
  else { $('pin').value = ''; $('lockMsg').textContent = 'Wrong PIN.'; if (++wrong % 5 === 0) waitUntil = Date.now() + 30000; }
};
let left = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (left && Date.now() - left > AWAY && !asking) { shut(); scan(true); } });

const drawLock = msg => { const l = lockData(); $('lockState').textContent = l ? (l.id ? 'On. MFN asks for your fingerprint when it opens.' : 'On, with your PIN only.') : 'Off.'; $('lockForm').hidden = !!l; $('lockOff').hidden = !l; $('lockSetMsg').textContent = msg || ''; };
$('lockForm').onsubmit = async e => {
  e.preventDefault(); const pin = $('newPin').value;
  if (!/^\d{4,12}$/.test(pin)) return drawLock('Use 4 or more digits.');
  const salt = random(16); let id = '';
  try {
    const c = await navigator.credentials.create({ publicKey: { challenge: random(32), rp: { name: 'MFN Fight Camp' }, user: { id: random(16), name: 'MFN Fight Camp', displayName: 'MFN Fight Camp' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 } });
    id = b64(c.rawId);
  } catch {}
  localStorage.setItem(LOCK, JSON.stringify({ id, salt: b64(salt), pin: await hash(pin, salt) })); $('newPin').value = '';
  drawLock(id ? '' : 'Your fingerprint wasn’t set up, so MFN will ask for your PIN. Turn it off and on to try again.');
};
$('lockOff').onclick = () => { localStorage.removeItem(LOCK); drawLock(); };

// SETTINGS
const fill = () => { const s = window.mfn.settings(); for (const k of ['p1', 'p2', 'where']) if (document.activeElement !== $('s-' + k)) $('s-' + k).value = s[k] || ''; };
$('openSet').onclick = () => { fill(); $('s-url').value = window.mfn.url(); drawLock(); $('backMsg').textContent = ''; $('set').showModal(); };
$('closeSet').onclick = () => $('set').close();
for (const k of ['p1', 'p2', 'where']) $('s-' + k).onchange = e => window.mfn.setSettings({ [k]: e.target.value.trim() });
window.mfn.onStatus(s => { const when = s.at ? ' Last sync: ' + new Date(s.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '.' : ''; $('syncState').textContent = $('syncLine').textContent = s.text + when; });
$('saveUrl').onclick = () => {
  const u = $('s-url').value.trim();
  if (u && !/^https:\/\/script\.google\.com\/(a\/)?macros\/.+\/exec$/.test(u)) return void ($('syncState').textContent = 'That address should start with https://script.google.com and end with /exec.');
  window.mfn.setUrl(u); window.mfn.sync();
};
$('syncNow').onclick = () => window.mfn.sync();
$('save').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([window.mfn.backup()], { type: 'application/json' })); a.download = 'mfn-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('backMsg').textContent = 'Saved to your downloads.'; };
$('load').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { window.mfn.restore(await f.text()); fill(); $('backMsg').textContent = 'Backup restored. Newer entries on this phone were kept.'; } catch { $('backMsg').textContent = 'That isn’t an MFN backup.'; } e.target.value = ''; };

// TITLE FONT. The person's own font file, kept in this phone's storage and never uploaded.
const fonts = (mode, run) => new Promise((ok, no) => { const o = indexedDB.open('mfn-font', 1); o.onupgradeneeded = () => o.result.createObjectStore('f'); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction('f', mode), q = run(t.objectStore('f')); t.oncomplete = () => { ok(q.result); o.result.close(); }; t.onerror = t.onabort = () => no(t.error); }; });
let face = null;
const wear = async f => { const n = new FontFace('MyFont', f.data); await n.load(); if (face) document.fonts.delete(face); document.fonts.add(face = n); $('fontState').textContent = 'Using ' + f.name + '. It stays on this phone.'; $('fontOff').hidden = false; };
// The main font inside a zip: the one with the shortest name, as the others add Bold, Italic and so on
const unzip = async buf => {
  const v = new DataView(buf), text = new TextDecoder(), found = []; let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('not a zip');
  for (let i = 0, p = v.getUint32(e + 16, true), n = v.getUint16(e + 10, true); i < n; i++) {
    const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), len = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true), name = text.decode(new Uint8Array(buf, p + 46, len));
    if (/\.(otf|ttf)$/i.test(name) && !/__MACOSX/.test(name)) {
      found.push({ name: name.split('/').pop(), at, how, size });
    }
    p += 46 + len + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  const f = found.sort((a, b) => a.name.length - b.name.length)[0];
  if (!f) throw new Error('no font');
  const from = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), raw = buf.slice(from, from + f.size);
  return { name: f.name, data: f.how ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() : raw };
};
$('fontFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    if (f.size > 1e7) throw new Error('too large');
    const buf = await f.arrayBuffer(), zip = new DataView(buf).getUint16(0) === 0x504b, got = zip ? await unzip(buf) : { name: f.name, data: buf };
    got.name = got.name.replace(/\.\w+$/, ''); await wear(got); await fonts('readwrite', s => s.put(got, 'title'));
  } catch { $('fontState').textContent = 'That didn’t work. Choose an .otf or .ttf file, or the zip it came in.'; }
};
$('fontOff').onclick = async () => { await fonts('readwrite', s => s.delete('title')); if (face) document.fonts.delete(face); face = null; $('fontOff').hidden = true; $('fontState').textContent = 'Using the original font.'; };
fonts('readonly', s => s.get('title')).then(f => f && wear(f)).catch(() => {});

// UPDATES. A phone keeps an open app for days, so look for a new version each time it comes back.
const VERSION = 10;
const check = async tapped => {
  const say = t => { if (tapped) $('verMsg').textContent = t; };
  try {
    const v = (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).version;
    if (v <= VERSION) return say('You have the newest version.');
    if (!tapped && (document.querySelector('dialog[open]') || window.mfnTimer.busy() || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))) return;
    // Once for each version, so a slow server can't send it round in circles
    if (!tapped && sessionStorage.getItem('mfn-tried') == v) return;
    sessionStorage.setItem('mfn-tried', v); say('Updating…');
    for (const k of await caches.keys()) if (k.startsWith('mfn-')) await caches.delete(k);
    location.reload();
  } catch { say('Can’t check right now. Try again when you’re online.'); }
};
$('ver').textContent = 'Version ' + VERSION; $('update').onclick = () => check(true);
document.addEventListener('visibilitychange', () => { if (!document.hidden) check(false); });
check(false);

// INSTALL AND OFFLINE
let prompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; $('instBox').hidden = false; });
$('install').onclick = async () => { if (!prompt) return; prompt.prompt(); await prompt.userChoice; prompt = null; $('instBox').hidden = true; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();

if (lockData()) { shut(); scan(true); }
window.mfn.sync();
}
