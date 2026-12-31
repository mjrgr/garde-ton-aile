// ------------------------------------------------------------------
// Garde ton aile. Ce fichier est chargé en premier : outils de base, réglages gardés, couleurs.
// Les fichiers de js/ sont chargés dans l'ordre donné par index.html et partagent leurs noms.
// Lexique des noms courts utilisés partout :
//   $(id)      élément de la page par son identifiant
//   t(fr, en)  texte dans la langue choisie
//   cfg        réglages gardés dans le navigateur (langue, exercice, position, site, aile, vent...)
//   game       état de la partie en cours (phase, angles, compteurs)
//   run        vrai quand la partie tourne (faux en pause et dans les menus)
//   ctx        le crayon du canevas ; les dessins sont faits dans un repère de 400 x 500
//   clock      temps écoulé, pour les animations
//   da, infl   angle affiché de l'aile et gonflage (0 à plat, 1 pleine), vues de dos et de face
//   held, down boutons tenus dans Réflexe et Équilibre ; TP = boutons du Tempo
//   SITE, WING couleurs du décor pour chaque site, couleurs de chaque aile
// ------------------------------------------------------------------
const $ = (i) => document.getElementById(i),
  calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const load = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch {
      return d;
    }
  },
  save = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  };
const vib = (p) => {
    if (cfg.vib)
      try {
        navigator.vibrate?.(p);
        if (p.length || p > 80) vt = 0.35;
      } catch {}
  },
  buzz = () => vib(120);
let cfg = {
    lang: /^fr/i.test(navigator.language) ? "fr" : "en",
    ex: "reflexe",
    pos: "dos",
    hold: "vol",
    lvl: "0",
    site: "colline",
    min: 2,
    reps: 3,
    inf: 5,
    help: true,
    vib: true,
    ...load("aile-cfg", {}),
  },
  hist = load("aile-hist", []);
// réglages ou historique abîmés : on revient à des valeurs sûres plutôt que de planter
if (!["reflexe", "equilibre", "tempo"].includes(cfg.ex)) cfg.ex = "reflexe";
if (!["0", "1", "2"].includes(cfg.lvl + "")) cfg.lvl = "0";
if (!["dos", "face"].includes(cfg.pos)) cfg.pos = "dos";
// sites : couleurs de l'herbe (claire, foncée), une touffe sur n, couleur des ombres
const SITE = {
  colline: { b: ["#f3d671", "#a87c14"], n: 1, sh: "90,62,6" },
  plage: { b: ["#c3cc74", "#7d8f3d"], n: 3, sh: "120,96,44" },
  alpes: { b: ["#b9e07e", "#3f7a2c"], n: 1, sh: "18,60,18" },
  atlas: { b: ["#f0cf93", "#8a5a26"], n: 2, sh: "96,48,10" },
};
if (cfg.site == "alpage") cfg.site = "alpes";
if (!SITE[cfg.site]) cfg.site = "colline";
// ailes : les trois bandes du dessus (bord d'attaque, bande, bord de fuite), puis bout d'aile, contour, dessous dans l'ombre
const WING = {
  rouge: { bands: ["#f7f5fc", "#231a1e", "#df142f"], tip: "#a80f24", edge: "#5c0a18", under: "#7d0c1d" },
  bleu: { bands: ["#f7f5fc", "#12284f", "#1f7ad6"], tip: "#155a9e", edge: "#0d3563", under: "#114878" },
  vert: { bands: ["#c8f04a", "#1d2a1e", "#1f9d57"], tip: "#167a42", edge: "#0d4a28", under: "#125f34" },
  orange: { bands: ["#ffd23c", "#2a1c12", "#f26a1b"], tip: "#c24f0e", edge: "#7a3008", under: "#9c400b" },
};
if (!WING[cfg.wing]) cfg.wing = "rouge";
hist = Array.isArray(hist) ? hist.filter((h) => h && typeof h == "object") : [];
const held = { b: 0, f: 0 },
  down = { bl: 0, br: 0, fl: 0, fr: 0 };
