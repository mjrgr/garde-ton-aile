// Prépare le dossier à publier : node outils/site.mjs [dossier, par défaut _site]
// Copie les fichiers du jeu et colle la même empreinte partout (adresse de la feuille de style et de chaque
// fichier de code dans index.html, nom du cache dans sw.js). Un navigateur ou un relais qui garde d'anciens
// fichiers en mémoire ne peut donc jamais mélanger deux versions du jeu.
// Le dépôt lui-même reste jouable tel quel : il suffit d'ouvrir index.html.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const racine = path.resolve(import.meta.dirname, "..");
const sortie = path.resolve(process.argv[2] || path.join(racine, "_site"));
const lire = (f) => fs.readFileSync(path.join(racine, f));

// les fichiers du site : la page, ce qu'elle charge, et de quoi l'installer comme appli
const page = lire("index.html").toString();
const charges = [...page.matchAll(/(?:src|href)="((?:css|js)\/[^"?]+)"/g)].map((m) => m[1]);
const fichiers = ["index.html", "sw.js", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable.png", ...charges];

const empreinte = crypto.createHash("sha256");
for (const f of fichiers) empreinte.update(f).update(lire(f));
const version = empreinte.digest("hex").slice(0, 10);

fs.rmSync(sortie, { recursive: true, force: true });
for (const f of fichiers) {
  let contenu = lire(f);
  if (f == "index.html") contenu = page.replace(/((?:src|href)="(?:css|js)\/[^"?]+)"/g, `$1?v=${version}"`);
  if (f == "sw.js") {
    const sw = contenu.toString();
    if (!sw.includes('const VERSION = "dev";')) throw new Error("sw.js : ligne VERSION introuvable");
    contenu = sw.replace('const VERSION = "dev";', `const VERSION = "${version}";`);
  }
  fs.mkdirSync(path.dirname(path.join(sortie, f)), { recursive: true });
  fs.writeFileSync(path.join(sortie, f), contenu);
}
console.log(`${fichiers.length} fichiers dans ${path.relative(process.cwd(), sortie) || "."}, version ${version}`);
