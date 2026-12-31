// Tempo : un robot joue des gonflages complets dans un vrai navigateur, du sol jusqu'à « je décolle ou j'arrête ».
// robot : bon | paresseux (ne freine jamais) | tot (freine dès le départ) | fonce (décolle toujours) | hesite (ne décide jamais)
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, attendre, enParallele } from "./navigateur.mjs";

async function jouer(nav, { pos, vent, gonflages, robot }) {
  await nav.E(`choisir("lang", "fr"); choisir("ex", "tempo"); choisir("pos", "${pos}"); choisir("lvl", "${vent}");
    { const m = q("min"); m.value = ${gonflages}; m.dispatchEvent(new Event("change", { bubbles: true })); }
    q("start").click();
    self.vus = [];
    (async () => {
      const tenues = {}, tenir = (k, v) => { v = !!v; if (!!tenues[k] != v) { tenues[k] = v; touche(v ? "keydown" : "keyup", k); } };
      let decide = 0;
      while (q("end").hidden) {
        const c = q("scene").dataset, a = +c.a, ph = c.ph;
        if (ph == "sol") tenir("l", 1);
        else if (ph == "rise") { tenir("l", a < -55); tenir(" ", "${robot}" == "tot" ? a > -75 : "${robot}" != "paresseux" && a > -16); }
        else if (ph == "hold") { tenir(" ", a > 7); tenir("l", a < -7); tenir("s", a > 12); }
        else if (ph == "decide") {
          for (const k in tenues) tenir(k, 0);
          if (!decide) {
            decide = 1; vus.push(c.def || "propre"); await dormir(700);
            // le bon robot décolle si l'aile est propre et arrête s'il voit un défaut
            if ("${robot}" != "hesite") touche("keydown", "${robot}" == "fonce" || !c.def ? "l" : "s");
          }
        } else { decide = 0; for (const k in tenues) tenir(k, 0); }
        await dormir(25);
      }
    })(); 0`);
  for (let i = 0; i < 1100 && !(await nav.E(`!q("end").hidden`)); i++) await attendre(100);
  await attendre(300);
  await nav.capture(`tempo-${robot}-${pos}-vent${vent}`);
  return nav.E(
    `({ fini: !q("end").hidden, chiffres: q("nums").innerText.replace(/\\s+/g, " "), conseil: q("tip").textContent, vus })`,
  );
}

const CAS = [
  {
    robot: "bon",
    pos: "dos",
    vent: 0,
    gonflages: 2,
    attendu: [/0 décollages? avec un défaut/, /2\/2 tempos réussies/, /2\/2 bonnes décisions/],
  },
  {
    robot: "bon",
    pos: "face",
    vent: 1,
    gonflages: 2,
    attendu: [/0 décollages? avec un défaut/, /2\/2 tempos réussies/, /2\/2 bonnes décisions/],
  },
  {
    robot: "bon",
    pos: "dos",
    vent: 2,
    gonflages: 2,
    largeur: 780,
    hauteur: 360,
    attendu: [/0 décollages? avec un défaut/, /2\/2 tempos réussies/],
  },
  { robot: "paresseux", pos: "dos", vent: 0, gonflages: 1, attendu: [/0\/1 tempos réussies/], conseil: /trop tard/ },
  { robot: "tot", pos: "dos", vent: 0, gonflages: 1, attendu: [/0\/1 tempos réussies/], conseil: /trop tôt/ },
  // #def=cle impose un défaut (une clé) à chaque gonflage : le robot qui fonce décolle quand même
  {
    robot: "fonce",
    pos: "face",
    vent: 1,
    gonflages: 2,
    hash: "#def=cle",
    attendu: [/2 décollages avec un défaut/, /0\/2 bonnes décisions/],
  },
  // #def=propre : aile toujours propre ; ne rien décider compte comme un arrêt pour rien
  {
    robot: "hesite",
    pos: "dos",
    vent: 0,
    gonflages: 1,
    hash: "#def=propre",
    attendu: [/0\/1 bonnes décisions/],
    conseil: /Arrêts pour rien : 1/,
  },
];

describe("Tempo joué par un robot", { concurrency: enParallele }, () => {
  for (const cas of CAS)
    test(
      `robot ${cas.robot}, ${cas.pos} voile, vent ${["calme", "moyen", "agité"][cas.vent]}`,
      { timeout: 150000 },
      async (t) => {
        const nav = await ouvrir(cas);
        t.after(nav.fermer);
        const r = await jouer(nav, cas);
        assert.deepEqual(nav.erreurs, [], "erreur JavaScript pendant la partie");
        assert.ok(r.fini, "la partie ne se termine pas");
        for (const motif of cas.attendu) assert.match(r.chiffres, motif);
        if (cas.conseil) assert.match(r.conseil, cas.conseil);
        if (cas.hash == "#def=cle") assert.deepEqual(r.vus, ["cle", "cle"]);
      },
    );
});
