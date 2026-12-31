// Équilibre : un joueur simulé, plus ou moins rapide, garde l'aile au-dessus de lui pendant une minute.
// On vérifie que les trois vents sont vraiment différents : facile en calme, dur en agité.
import test from "node:test";
import assert from "node:assert/strict";
import { physique, hasardFixe, part, moyenne } from "./outils.mjs";

const { airNew, airStep, balanceStep, GUST, ZONE_OK, ZONE_FALL } = physique;

// reaction = retard du joueur en secondes ; 0 geste = il ne fait rien
function minute(lvl, reaction, joue = true) {
  const d = 1 / 60,
    A = airNew(),
    S = { a: 0, v: 0 },
    vu = [];
  let serie = 0,
    dedans = 0,
    chutes = 0,
    premier = null;
  for (let t = 0; t < 60; t += d) {
    const vent = GUST[lvl] * airStep(A, d, lvl);
    // le joueur voit l'aile avec retard, marche dessous, et freine le côté haut si elle part vraiment
    vu.push([S.a, S.v]);
    const [a, v] = vu[Math.max(0, vu.length - 1 - Math.round(reaction * 60))],
      p = a + 0.5 * v;
    const pas = joue && Math.abs(p) > 4 ? Math.sign(p) : 0,
      frein = joue && Math.abs(p) > 12 ? -Math.sign(p) : 0;
    balanceStep(S, pas, frein, vent, lvl, d);
    if (Math.abs(S.a) < ZONE_OK) {
      serie += d;
      dedans += d;
      if (serie >= 10 && premier == null) premier = t;
    } else serie = 0;
    if (Math.abs(S.a) > ZONE_FALL) {
      chutes++;
      S.a = S.v = S.fq = S.bs = 0;
      serie = 0;
      vu.length = 0;
    }
  }
  return { chutes, dedans: dedans / 60, tient10s: premier != null };
}
const serie = (lvl, reaction, joue, n = 200) => Array.from({ length: n }, () => minute(lvl, reaction, joue));

test("sans aucun geste, l'aile finit toujours par tomber", () => {
  hasardFixe(1);
  for (const lvl of [0, 1, 2])
    assert.equal(
      part(serie(lvl, 0, false, 100), (x) => x.chutes > 0),
      1,
      `vent ${lvl}`,
    );
});

test("joueur vif (0,35 s) : il tient 10 secondes en calme et en moyen", () => {
  hasardFixe(2);
  assert.ok(part(serie(0, 0.35), (x) => x.tient10s) >= 0.95, "calme");
  assert.ok(part(serie(1, 0.35), (x) => x.tient10s) >= 0.9, "moyen");
});

test("joueur moyen (0,6 s) : il y arrive en calme, rarement en moyen, jamais en agité", () => {
  hasardFixe(3);
  const [calme, moyen, agite] = [0, 1, 2].map((lvl) => part(serie(lvl, 0.6), (x) => x.tient10s));
  assert.ok(calme >= 0.9, `calme : ${calme}`);
  assert.ok(moyen <= 0.4, `moyen : ${moyen}`);
  assert.ok(agite <= 0.05, `agité : ${agite}`);
});

test("joueur lent (0,8 s) : le calme n'est pas donné non plus", () => {
  hasardFixe(4);
  const calme = part(serie(0, 0.8), (x) => x.tient10s);
  assert.ok(calme > 0.02 && calme < 0.5, `calme : ${calme}`);
});

test("le vent agité fait tomber plus souvent que le calme", () => {
  hasardFixe(5);
  const chutes = [0, 1, 2].map((lvl) => moyenne(serie(lvl, 0.6).map((x) => x.chutes)));
  assert.ok(chutes[0] <= chutes[1] && chutes[1] < chutes[2], `chutes par minute : ${chutes.map((c) => c.toFixed(1))}`);
});

test("laissée à elle-même, l'aile part lentement en calme, vite en agité", () => {
  hasardFixe(6);
  // temps moyen avant la première chute, sans aucun geste
  const avantChute = [0, 1, 2].map((lvl) =>
    moyenne(
      Array.from({ length: 300 }, () => {
        const d = 1 / 60,
          A = airNew(),
          S = { a: 0, v: 0 };
        let t = 0;
        for (; Math.abs(S.a) < ZONE_FALL && t < 120; t += d) balanceStep(S, 0, 0, GUST[lvl] * airStep(A, d, lvl), lvl, d);
        return t;
      }),
    ),
  );
  const texte = avantChute.map((t) => t.toFixed(1) + " s").join(", ");
  assert.ok(avantChute[0] > 8, texte);
  assert.ok(avantChute[0] > avantChute[1] + 1.5 && avantChute[1] > avantChute[2] + 1.5, texte);
});
