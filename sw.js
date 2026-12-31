// Primero intenta traer la última versión; sin conexión usa la copia guardada.
const CACHE = 'bjj-3d-v14';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'js/three.min.js', 'js/OrbitControls.js', 'js/GLTFLoader.js', 'js/SkeletonUtils.js', 'modelos/xbot.js', 'modelos/mujoco-wasm.js', 'js/mujoco.js', 'js/simulador.js', 'js/iconos.js', 'js/datos.js', 'js/tecnicas2.js', 'js/es.js', 'js/mapa.js', 'js/gestos.js', 'js/acciones.js', 'js/reglas.js', 'js/cinturones.js', 'js/idioma.js', 'js/cuerpo.js', 'js/fisica.js', 'js/poses.js', 'js/subs.js', 'js/poses2.js', 'js/posiciones.js', 'js/enlaces.js', 'js/posturas.js', 'js/agarres.js', 'js/guia.js', 'js/rutas.js', 'js/rutas_datos.js', 'js/video.js', 'js/juego.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
