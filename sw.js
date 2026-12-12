const VERSION = 'lemari-ajaibku-v1-20261213'
const files = [
  './',
  './index.html',
  './main.css',
  './app.webmanifest',
  './bintang.svg',
  './phaser.min.js',
  './audio/dialog.js',
  './audio/tokoh.mp3',
  './sound.js',
  './main.js',
  './missions.js',
  './studio.js',
  './extra.js',
  './guru.js',
  './magic.js',
  './start.js',
  './fonts/Naskh.ttf',
  './fonts/Nunito.ttf',
  ...Array.from({ length: 10 }, (_, i) => './art/' + (i + 1) + '.png'),
]
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const c = await caches.open(VERSION)
      for (const path of files)
        await c.add(new Request(new URL(path, self.location.href), { cache: 'reload' }))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter(
        (k) => k.startsWith('lemari-ajaibku-') && k !== VERSION,
      )
      await Promise.all(old.map((k) => caches.delete(k)))
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const r = event.request
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope) || r.headers.has('range'))
    return
  event.respondWith(
    (async () => {
      const c = await caches.open(VERSION)
      return (await c.match(r, { ignoreSearch: true })) || fetch(r)
    })(),
  )
})
