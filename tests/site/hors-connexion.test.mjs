// Le mode hors connexion (sw.js), joué avec un faux réseau et un faux cache
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const source = fs.readFileSync(path.resolve(import.meta.dirname, "../../sw.js"), "utf8");
const base = "https://jeu.test/";
const chemin = (u) => new URL(typeof u == "string" ? u : u.url, base).pathname;
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

// un faux site : la page répond sa version, les fichiers connus répondent 200, le reste 404
function monde() {
  const m = { enLigne: true, lenteur: 0, version: "v1", demandes: [], garde: new Map(), h: {} };
  let connus = [];
  const reseau = async (q) => {
    const p = chemin(q);
    m.demandes.push(p + (q.cache ? " [" + q.cache + "]" : ""));
    if (m.lenteur) await attendre(m.lenteur);
    if (!m.enLigne) throw new TypeError("hors ligne");
    return new Response(p == "/" ? m.version : "fichier " + p, { status: connus.includes(p) ? 200 : 404 });
  };
  const cache = {
    addAll: async (l) => {
      connus = l.map(chemin);
      for (const f of l) {
        const x = await reseau(f);
        if (!x.ok) throw new Error("addAll " + f);
        m.garde.set(chemin(f), x);
      }
    },
    put: async (k, x) => void m.garde.set(chemin(k), x),
    match: async (k) => m.garde.get(chemin(k))?.clone(),
  };
  const caches = {
    open: async () => cache,
    match: (k) => cache.match(k),
    keys: async () => ["garde-ton-aile-dev", "vieux"],
    delete: async (k) => (m.efface = k),
  };
  class Demande {
    constructor(u, o = {}) {
      Object.assign(this, { url: new URL(u, base).href, method: "GET" }, o);
    }
  }
  const self = { addEventListener: (n, f) => (m.h[n] = f), skipWaiting() {}, clients: { claim: async () => {} } };
  new Function("self", "caches", "fetch", "location", "Request", source)(self, caches, reseau, new URL(base), Demande);
  m.demander = async (u, o) => {
    let reponse;
    const debut = Date.now();
    m.h.fetch({ request: new Demande(u, o), waitUntil() {}, respondWith: (x) => (reponse = x) });
    if (!reponse) return "laissé au navigateur";
    const x = await reponse;
    await attendre(5);
    return x.type == "error" ? "erreur réseau" : `${x.status} ${await x.text()} (${Math.round((Date.now() - debut) / 1000)} s)`;
  };
  m.installer = async () => {
    let fini;
    m.h.install({ waitUntil: (p) => (fini = p) });
    await fini;
    m.h.activate({ waitUntil: (p) => (fini = p) });
    await fini;
  };
  return m;
}
const page = { mode: "navigate" };

test("à l'installation, la page, le style, le code et les icônes sont gardés, et l'ancien cache est effacé", async () => {
  const m = monde();
  await m.installer();
  for (const f of ["/", "/css/style.css", "/js/physique.js", "/js/boucle.js", "/manifest.json", "/icon-192.png"])
    assert.ok(m.garde.has(f), f);
  assert.equal(m.efface, "vieux");
});

test("en ligne, la page vient du réseau, sans passer par le cache du navigateur", async () => {
  const m = monde();
  await m.installer();
  m.version = "v2";
  m.demandes.length = 0;
  assert.equal(await m.demander("/?retour=1", page), "200 v2 (0 s)");
  assert.deepEqual(m.demandes, ["/ [no-cache]"]);
});

test("hors ligne, on rejoue avec la dernière version vue", async () => {
  const m = monde();
  await m.installer();
  m.version = "v2";
  await m.demander("/", page);
  m.enLigne = false;
  assert.equal(await m.demander("/?x=2", page), "200 v2 (0 s)");
  assert.equal(await m.demander("/js/physique.js?v=abc"), "200 fichier /js/physique.js (0 s)");
  assert.equal(await m.demander("/icon-192.png"), "200 fichier /icon-192.png (0 s)");
  assert.equal(await m.demander("/absent.js"), "erreur réseau");
});

test("ce qui ne regarde pas le jeu est laissé au navigateur", async () => {
  const m = monde();
  await m.installer();
  assert.equal(await m.demander("/cdn-cgi/x.js"), "laissé au navigateur");
  assert.equal(await m.demander("https://fonts.googleapis.com/css2"), "laissé au navigateur");
  assert.equal(await m.demander("/", { method: "POST" }), "laissé au navigateur");
});

test("un fichier absent du serveur n'est pas gardé", async () => {
  const m = monde();
  await m.installer();
  assert.equal(await m.demander("/absent.js"), "404 fichier /absent.js (0 s)");
  assert.equal(m.garde.has("/absent.js"), false);
});

test("réseau très lent : la copie locale est servie au bout de 3 s, puis rafraîchie", async () => {
  const m = monde();
  await m.installer();
  m.lenteur = 3600;
  m.version = "v3";
  assert.equal(await m.demander("/", page), "200 v1 (3 s)");
  await attendre(900);
  assert.equal(await (await m.garde.get("/").clone()).text(), "v3");
});
