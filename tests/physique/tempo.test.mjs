// Tempo : des robots jouent des centaines de gonflages avec la physique du jeu, sans navigateur.
// On vérifie que le bon geste réussit, et que chaque erreur donne bien la faute attendue.
import test from "node:test";
import assert from "node:assert/strict";
import { physique, hasardFixe, part, moyenne } from "./outils.mjs";

const { tempoStep, tempoWind, tempoSpeed, TEMPO } = physique;
const VENTS = ["calme", "moyen", "agité"];

// Un gonflage complet. montee : bon | paresseux (ne freine jamais) | tot (freine dès le départ)
// tenue : bon | rien (aucun geste) | frein (frein gardé tout le temps)
function gonflage(lvl, montee, tenue = "bon") {
  const d = 1 / 60;
  const G = {
    phase: "rise",
    th: -90,
    om: 8,
    W: 1,
    dW: 0,
    press: 1,
    lo: 0,
    bq: 0,
    bh: 0,
    sq: 0,
    tn: 0,
    ht: 0,
    sp: tempoSpeed(lvl),
  };
  const geste = { charge: 0, frein: 0, decharge: 0 };
  let duree = 0,
    max = -90,
    vu = 0;
  for (;;) {
    // le robot regarde l'aile toutes les 25 ms, comme dans le navigateur
    if ((vu += d) >= 0.025) {
      vu = 0;
      const a = G.th;
      if (G.phase == "rise") {
        geste.charge = a < -55;
        geste.frein = montee == "tot" ? a > -75 : montee != "paresseux" && a > -16;
        geste.decharge = 0;
      } else if (tenue == "bon") {
        geste.frein = a > 7;
        geste.charge = a < -7;
        geste.decharge = a > 12;
      } else {
        geste.frein = tenue == "frein";
        geste.charge = geste.decharge = 0;
      }
    }
    tempoStep(G, d, (geste.charge ? 1 : 0) - (geste.decharge ? 1 : 0), geste.frein ? 1 : 0, lvl);
    // mêmes règles que dans js/tempo.js
    if (G.th > (G.phase == "rise" ? TEMPO.late : TEMPO.front)) return { fin: G.phase == "rise" ? "late" : "front" };
    if (G.phase == "rise") {
      duree += d;
      max = Math.max(max, G.th);
      if (geste.frein && G.th < TEMPO.early) return { fin: "early" };
      if (duree > TEMPO.slow) return { fin: "slow" };
      if (G.th > TEMPO.posed[0] && Math.abs(G.om) < TEMPO.posed[1]) {
        G.phase = "hold";
        G.wind = tempoWind(lvl);
      }
    } else {
      if (G.th < TEMPO.back) return { fin: "back" };
      if (G.ht >= TEMPO.hold) return { fin: "ok", duree, max };
    }
  }
}
const serie = (lvl, montee, tenue, n = 300) => Array.from({ length: n }, () => gonflage(lvl, montee, tenue));

for (const lvl of [0, 1, 2]) {
  test(`vent ${VENTS[lvl]} : le bon geste réussit presque toujours`, () => {
    hasardFixe(10 + lvl);
    const r = serie(lvl, "bon", "bon");
    assert.ok(
      part(r, (x) => x.fin == "ok") >= 0.95,
      `seulement ${Math.round(100 * part(r, (x) => x.fin == "ok"))} % de réussite`,
    );
    const montee = moyenne(r.filter((x) => x.fin == "ok").map((x) => x.duree));
    assert.ok(montee > 2.5 && montee < 4.5, `la montée dure ${montee.toFixed(1)} s, attendu entre 2,5 et 4,5 s`);
    // le frein arrête vraiment l'aile : elle ne passe presque pas devant
    const devant = Math.max(...r.filter((x) => x.fin == "ok").map((x) => x.max));
    assert.ok(devant < 8, `freinée à temps, l'aile passe quand même ${devant.toFixed(1)}° devant`);
  });
  test(`vent ${VENTS[lvl]} : sans frein, l'aile dépasse (trop tard)`, () => {
    hasardFixe(20 + lvl);
    assert.ok(part(serie(lvl, "paresseux"), (x) => x.fin == "late") >= 0.95);
  });
  test(`vent ${VENTS[lvl]} : frein dès le départ, c'est trop tôt`, () => {
    hasardFixe(30 + lvl);
    assert.ok(part(serie(lvl, "tot"), (x) => x.fin == "early") >= 0.95);
  });
  test(`vent ${VENTS[lvl]} : frein gardé pendant la tenue, l'aile décroche et retombe derrière`, () => {
    hasardFixe(40 + lvl);
    assert.ok(part(serie(lvl, "bon", "frein"), (x) => x.fin == "back") >= 0.9);
  });
}

test("plus le vent est fort, plus l'aile monte vite", () => {
  hasardFixe(50);
  const [calme, moyen, agite] = [0, 1, 2].map((lvl) =>
    moyenne(
      serie(lvl, "bon")
        .filter((x) => x.fin == "ok")
        .map((x) => x.duree),
    ),
  );
  assert.ok(calme > moyen && moyen > agite, `montées : ${calme.toFixed(2)} s, ${moyen.toFixed(2)} s, ${agite.toFixed(2)} s`);
});
