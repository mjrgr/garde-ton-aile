// Textes : français dans la page, anglais dans le dictionnaire EN
const t = (fr, en) => (cfg.lang == "en" ? en : fr),
  num = (x) => t(x.toFixed(1).replace(".", ","), x.toFixed(1));
const EN = {
  "Garde ton aile": "Keep your wing up",
  restant: "left",
  Colline: "Hill",
  Jeu: "Game",
  Décor: "Look",
  Langue: "Language",
  Aile: "Wing",
  Rouge: "Red",
  Bleu: "Blue",
  Vert: "Green",
  Réglages: "Settings",
  Plage: "Beach",
  Alpes: "Alps",
  juste: "correct",
  "mauvais frein": "wrong brake",
  Pause: "Pause",
  "Frein main gauche": "Left-hand brake",
  "Frein main droite": "Right-hand brake",
  "touche Q": "Q key",
  "touche M": "P key",
  "touche S ou ←": "S key or ←",
  "touche L ou →": "L key or →",
  "Pied + frein gauche": "Left foot + brake",
  "Pied + frein droite": "Right foot + brake",
  "Pas à gauche": "Step left",
  "Pas à droite": "Step right",
  Exercice: "Exercise",
  Réflexe: "Reflex",
  Équilibre: "Balance",
  Position: "Position",
  "Dos voile": "Forward launch",
  "Face voile": "Reverse launch",
  Freins: "Brakes",
  Croisés: "Crossed",
  "Chacun son côté": "Each its own side",
  Minutes: "Minutes",
  Essais: "Tries",
  perdues: "lost",
  Décharger: "Unload",
  Freiner: "Brake",
  Charger: "Load",
  "touche espace": "space bar",
  "J'arrête": "I abort",
  "Je décolle": "I launch",
  Options: "Options",
  Aides: "Hints",
  Vibration: "Vibration",
  Vent: "Wind",
  Calme: "Calm",
  Moyen: "Medium",
  Agité: "Rough",
  "Durée en minutes": "Length in minutes",
  Commencer: "Start",
  "Ne remplace ni le terrain ni le moniteur.": "Does not replace the field or an instructor.",
  Reprendre: "Resume",
  "Recommencer la partie": "Restart the game",
  "Effacer l'historique": "Clear history",
  "Terminer et voir le résultat": "Finish and see the result",
  Rejouer: "Play again",
  "Changer les réglages": "Change settings",
  "Dernières parties": "Latest games",
  "Gardées dans ce navigateur, sur cet appareil seulement.": "Kept in this browser, on this device only.",
  Moins: "Less",
  Plus: "More",
  Nombre: "Number",
  "Fois 10 s": "10 s holds",
  temps: "time",
  Son: "Sound",
  "Un pilote de dos sous une aile rouge et blanche qui penche d'un côté ou de l'autre":
    "A pilot seen from behind under a red and white wing that leans to either side",
};
const texts = [];
{
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const k = n.data.trim();
    if (EN[k] && !/SCRIPT|STYLE/.test(n.parentNode.nodeName)) texts.push([n, k]);
  }
}
const arias = [...document.querySelectorAll("[aria-label]")].map((e) => [e, e.getAttribute("aria-label")]);
const lang = () => {
  document.documentElement.lang = cfg.lang;
  document.title = t("Garde ton aile", EN["Garde ton aile"]);
  for (const [n, k] of texts) n.data = t(k, EN[k]);
  for (const [e, k] of arias) e.setAttribute("aria-label", t(k, EN[k] || k));
};
