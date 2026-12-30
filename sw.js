// Garde ton aile : jeu jouable hors connexion.
// Réseau d'abord (la dernière version est servie dès qu'il y a du réseau), copie locale sinon.
const C = 'garde-ton-aile-1', FILES = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x != C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method != 'GET' || u.origin != location.origin || u.pathname.startsWith('/cdn-cgi/')) return;
  // la page elle-même : toujours rangée sous « ./ », et redemandée au serveur sans passer par le cache du navigateur
  const page = r.mode == 'navigate', key = page ? './' : r;
  const copy = () => caches.match(key, { ignoreSearch: true });
  const net = fetch(page ? new Request('./', { cache: 'no-cache' }) : r).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(key, y)); } return x; });
  // réseau trop lent (plus de 3 s) : on sert la copie locale si elle existe
  const slow = new Promise(ok => setTimeout(ok, 3000)).then(copy).then(x => x || net);
  e.respondWith(Promise.race([net, slow]).catch(() => copy().then(x => x || Response.error())));
});
