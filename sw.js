// Newest version when online, last saved version when not.
const CACHE = 'mfn-14', FILES = ['./', 'app.css', 'store.js', 'plan.js', 'demo.js', 'app.js', 'voices.js', 'record.js', 'timer.js', 'shell.js', 'manifest.webmanifest', 'icons/icon-192.png', 'audio/lewis.mp3', 'audio/fable.mp3', 'audio/crowd.mp3', 'audio/cheer.mp3', 'icons/icon-512.png', 'fonts/anton-latin-400-normal.woff2', 'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-latin-700-normal.woff2'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('mfn-') && k !== CACHE) await caches.delete(k); await clients.claim(); })()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(registration.scope) || u.pathname.endsWith('/version.json')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), saved = await c.match(e.request, { ignoreSearch: true });
    if (saved && /\/(fonts|icons|audio)\//.test(u.pathname)) return saved;
    const net = fetch(u.href, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!saved) return net;
    net.catch(() => {});
    // On a weak signal, stop waiting after 4 seconds
    return Promise.race([net.then(r => r.ok ? r : saved).catch(() => saved), new Promise(ok => setTimeout(ok, 4000, saved))]);
  })());
});
