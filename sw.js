// Garde ton aile : jeu jouable hors connexion.
// Réseau d'abord (la dernière version est servie dès qu'il y a du réseau), copie locale sinon.
// VERSION vaut "dev" dans le dépôt ; outils/site.mjs la remplace par l'empreinte du site au moment de publier,
// ce qui change le nom du cache et l'adresse de chaque fichier : une nouvelle version ne se mélange jamais avec l'ancienne.
const VERSION = "dev";
const C = "garde-ton-aile-" + VERSION;
const v = (f) => (VERSION == "dev" ? f : f + "?v=" + VERSION);
// Tout ce qu'il faut pour jouer sans réseau. tests/site vérifie que cette liste suit index.html.
const FILES = [
  "./",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable.png",
  ...[
    "css/style.css",
    "js/base.js",
    "js/physique.js",
    "js/textes.js",
    "js/reglages.js",
    "js/partie.js",
    "js/commandes.js",
    "js/reflexe.js",
    "js/equilibre.js",
    "js/son.js",
    "js/decor.js",
    "js/canevas.js",
    "js/aile.js",
    "js/pilote.js",
    "js/scene.js",
    "js/tempo.js",
    "js/tempo-dessin.js",
    "js/boucle.js",
  ].map(v),
];
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then((c) => c.addAll(FILES)));
});
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x != C).map((x) => caches.delete(x))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const r = e.request,
    u = new URL(r.url);
  if (r.method != "GET" || u.origin != location.origin || u.pathname.startsWith("/cdn-cgi/")) return;
  // la page elle-même : toujours rangée sous « ./ », et redemandée au serveur sans passer par le cache du navigateur
  const page = r.mode == "navigate",
    key = page ? "./" : r;
  const copy = () => caches.match(key, { ignoreSearch: true });
  const net = fetch(page ? new Request("./", { cache: "no-cache" }) : r).then((x) =>
    x.ok
      ? caches
          .open(C)
          .then((c) => c.put(key, x.clone()))
          .then(
            () => x,
            () => x,
          )
      : x,
  );
  e.waitUntil(net.catch(() => {})); // la copie locale est mise à jour même si la réponse lente a déjà été servie
  // réseau trop lent (plus de 3 s) : on sert la copie locale si elle existe
  const slow = new Promise((ok) => setTimeout(ok, 3000)).then(copy).then((x) => x || net);
  e.respondWith(Promise.race([net, slow]).catch(() => copy().then((x) => x || Response.error())));
});
