// Голоса берём из памяти устройства, саму игру — свежую из сети, а без интернета последнюю сохранённую.
const K = 'igra-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x === 'igra-1').map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || e.request.url.includes('versiya.json')) return;
  const golos = e.request.url.endsWith('.mp3');
  if (golos) { e.respondWith((async () => {
    const c = await caches.open(K); let r = await c.match(e.request.url);
    if (!r){ r = await fetch(e.request.url); if (r.ok && r.status === 200) await c.put(e.request.url, r.clone()); }
    // Safari просит звук кусками, поэтому отвечаем на такие запросы частью файла.
    const d = e.request.headers.get('range'); if (!d || !r.ok) return r;
    const b = await r.arrayBuffer(), m = /bytes=(\d+)-(\d*)/.exec(d), a = +m[1], z = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1;
    return new Response(b.slice(a, z + 1), {status:206, headers:{'Content-Type':'audio/mpeg','Content-Length':z - a + 1,'Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Accept-Ranges':'bytes'}});
  })()); return; }
  e.respondWith(fetch(e.request).then(r => { if (r.ok){ const k = r.clone(); caches.open(K).then(c => c.put(e.request.url.split('#')[0], k)); } return r; }).catch(() => caches.match(e.request.url.split('#')[0])));
});
