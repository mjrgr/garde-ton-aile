// Petit pilote de navigateur sans écran, commun aux tests : il lance Chrome, ouvre le jeu
// (le fichier index.html du dépôt, comme quand on double-clique dessus) et permet d'y exécuter du code.
// Aucune dépendance : Node parle directement à Chrome par son port de débogage.
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const racine = path.resolve(import.meta.dirname, "../..");
export const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

// Chrome : variable CHROME, sinon celui de la machine, sinon celui que Playwright a déjà téléchargé
function chrome() {
  if (process.env.CHROME) return process.env.CHROME;
  for (const nom of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"])
    try {
      return execFileSync("which", [nom], { encoding: "utf8" }).trim();
    } catch {}
  const cache = path.join(os.homedir(), ".cache/ms-playwright");
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache).sort().reverse() : [])
    for (const f of ["chrome-headless-shell-linux64/chrome-headless-shell", "chrome-linux64/chrome", "chrome-linux/chrome"])
      if (fs.existsSync(path.join(cache, d, f))) return path.join(cache, d, f);
  throw new Error("Chrome introuvable : installe-le ou donne son chemin dans la variable CHROME");
}

// Ouvre le jeu. Rend : E(code) pour exécuter du code dans la page, C pour une commande du navigateur,
// capture(nom) pour une image dans tests/captures, erreurs (les erreurs JavaScript vues), fermer().
export async function ouvrir({ largeur = 390, hauteur = 780, hash = "", avant = "", adresse = "" } = {}) {
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), "aile-nav-"));
  const proc = spawn(
    chrome(),
    ["--headless=new", "--no-sandbox", "--disable-gpu", "--remote-debugging-port=0", "--user-data-dir=" + profil, "about:blank"],
    { stdio: "ignore" },
  );
  // on attend que Chrome soit vraiment arrêté avant d'effacer son dossier ; un dossier temporaire qui reste n'est pas une erreur du jeu
  const fermer = async () => {
    const arrete = new Promise((r) => proc.once("exit", r));
    if (proc.exitCode == null && proc.signalCode == null) {
      proc.kill("SIGKILL");
      await arrete;
    }
    try {
      fs.rmSync(profil, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    } catch {}
  };
  try {
    // Chrome écrit le port qu'il a choisi dans ce fichier
    const portFichier = path.join(profil, "DevToolsActivePort");
    let cible;
    for (let i = 0; i < 100 && !cible; i++) {
      await attendre(100);
      try {
        const port = fs.readFileSync(portFichier, "utf8").split("\n")[0];
        cible = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type == "page");
      } catch {}
    }
    if (!cible) throw new Error("Chrome n'a pas démarré");
    const ws = new WebSocket(cible.webSocketDebuggerUrl);
    await new Promise((ok, ko) => ((ws.onopen = ok), (ws.onerror = ko)));
    const attente = {},
      erreurs = [];
    let id = 0;
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id) attente[m.id]?.(m.result || m.error);
      else if (m.method == "Runtime.exceptionThrown")
        erreurs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    };
    const C = (method, params = {}) =>
      new Promise((r) => {
        attente[++id] = r;
        ws.send(JSON.stringify({ id, method, params }));
      });
    const E = async (code) => {
      const r = await C("Runtime.evaluate", { expression: code, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails)
        throw new Error("dans la page : " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result?.value;
    };
    const taille = (l, h) =>
      C("Emulation.setDeviceMetricsOverride", { width: l, height: h, deviceScaleFactor: 1, mobile: l < 1000 });
    await C("Runtime.enable");
    await C("Page.enable");
    await taille(largeur, hauteur);
    // « avant » est exécuté avant le code du jeu (par exemple pour préparer des réglages gardés)
    if (avant) await C("Page.addScriptToEvaluateOnNewDocument", { source: avant });
    // adresse : pour essayer le jeu en ligne plutôt que le fichier du dépôt
    await C("Page.navigate", { url: adresse || "file://" + path.join(racine, "index.html") + hash });
    await attendre(1200);
    // raccourcis : q(id) = élément, choisir(nom, valeur) = clic sur un réglage
    await E(`self.q = (i) => document.getElementById(i);
      self.choisir = (n, v) => [...document.getElementsByName(n)].find((e) => e.value == v).click();
      self.touche = (type, k) => dispatchEvent(new KeyboardEvent(type, { key: k }));
      self.dormir = (ms) => new Promise((r) => setTimeout(r, ms)); 0`);
    const capture = async (nom) => {
      const dossier = path.join(racine, "tests/captures");
      fs.mkdirSync(dossier, { recursive: true });
      fs.writeFileSync(path.join(dossier, nom + ".png"), Buffer.from((await C("Page.captureScreenshot")).data, "base64"));
    };
    return { E, C, taille, capture, erreurs, fermer };
  } catch (e) {
    await fermer();
    throw e;
  }
}

// Nombre de navigateurs lancés en même temps (3 par défaut : au-delà, sur une petite machine, le jeu ralentit et les robots ratent)
export const enParallele = +process.env.NAVIGATEURS || 3;
