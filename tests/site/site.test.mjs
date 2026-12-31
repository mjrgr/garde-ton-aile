// Le site publié : fichiers présents, liste du mode hors connexion à jour, empreinte de version posée partout
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const racine = path.resolve(import.meta.dirname, "../..");
const lire = (f) => fs.readFileSync(path.join(racine, f), "utf8");
const page = lire("index.html");
const charges = [...page.matchAll(/(?:src|href)="((?:css|js)\/[^"?]+)"/g)].map((m) => m[1]);
// la liste FILES de sw.js, lue en exécutant le fichier avec un faux navigateur
const listeHorsConnexion = (source) => {
  let liste;
  const faux = { addEventListener() {} };
  new Function("self", "caches", "location", source + "\nself.FILES = FILES;")(faux, {}, {});
  return faux.FILES;
};

test("tous les fichiers chargés par la page existent", () => {
  assert.ok(charges.length >= 10, "la page ne charge presque rien : découpage cassé ?");
  for (const f of charges) assert.ok(fs.existsSync(path.join(racine, f)), f + " est absent");
});

test("tous les fichiers de js/ sont chargés par la page", () => {
  for (const f of fs.readdirSync(path.join(racine, "js")))
    assert.ok(charges.includes("js/" + f), `js/${f} n'est pas chargé par index.html`);
});

test("la physique est chargée avant les exercices qui s'en servent", () => {
  const rang = (f) => charges.indexOf("js/" + f);
  for (const f of ["reflexe.js", "equilibre.js", "tempo.js", "canevas.js"]) assert.ok(rang("physique.js") < rang(f), f);
});

test("le mode hors connexion garde tout ce que la page charge, et rien d'absent", () => {
  const liste = listeHorsConnexion(lire("sw.js"));
  for (const f of charges) assert.ok(liste.includes(f), f + " manque dans la liste FILES de sw.js");
  for (const f of liste.filter((f) => f != "./"))
    assert.ok(fs.existsSync(path.join(racine, f)), f + " est dans sw.js mais absent du dépôt");
});

test("le dossier publié porte la même version partout", () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), "aile-site-"));
  try {
    execFileSync(process.execPath, [path.join(racine, "outils/site.mjs"), dossier]);
    const publie = fs.readFileSync(path.join(dossier, "index.html"), "utf8");
    const adresses = [...publie.matchAll(/(?:src|href)="((?:css|js)\/[^"]+)"/g)].map((m) => m[1]);
    assert.equal(adresses.length, charges.length);
    const version = adresses[0].split("?v=")[1];
    assert.match(version, /^[0-9a-f]{10}$/);
    for (const a of adresses) {
      assert.ok(a.endsWith("?v=" + version), a);
      assert.ok(fs.existsSync(path.join(dossier, a.split("?")[0])), a);
    }
    const sw = fs.readFileSync(path.join(dossier, "sw.js"), "utf8");
    assert.ok(sw.includes(`const VERSION = "${version}";`));
    assert.deepEqual(
      listeHorsConnexion(sw)
        .filter((f) => f.includes("?"))
        .sort(),
      adresses.slice().sort(),
    );
    // rien d'autre que le jeu n'est publié
    assert.deepEqual(fs.readdirSync(dossier).sort(), [
      "css",
      "icon-192.png",
      "icon-512.png",
      "icon-maskable.png",
      "index.html",
      "js",
      "manifest.json",
      "sw.js",
    ]);
  } finally {
    fs.rmSync(dossier, { recursive: true, force: true });
  }
});
