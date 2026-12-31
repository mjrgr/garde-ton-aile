// Vent de côté : force et brutalité des rafales selon le vent choisi
import test from "node:test";
import assert from "node:assert/strict";
import { physique, hasardFixe, moyenne } from "./outils.mjs";

const { airNew, airStep, GUST, LIM } = physique;

// dix minutes de vent : force moyenne, et rafales rencontrées
function dixMinutes(lvl) {
  const d = 1 / 60,
    A = airNew(),
    forces = [],
    rafales = new Set();
  for (let t = 0; t < 600; t += d) {
    forces.push(Math.abs(GUST[lvl] * airStep(A, d, lvl)));
    if (A.e) rafales.add(A.e);
  }
  return { force: moyenne(forces), rafales: [...rafales] };
}

test("le vent pousse de plus en plus fort : calme, moyen, agité", () => {
  hasardFixe(1);
  const f = [0, 1, 2].map((lvl) => dixMinutes(lvl).force);
  assert.ok(f[0] < f[1] && f[1] < f[2], f.map((x) => x.toFixed(1)).join(" < "));
});

test("une rafale s'installe lentement en calme, sèchement en agité", () => {
  hasardFixe(2);
  const montee = [0, 1, 2].map((lvl) => moyenne(dixMinutes(lvl).rafales.map((e) => e.u)));
  assert.ok(montee[0] > 0.9 && montee[0] < 1.5, `calme : ${montee[0].toFixed(2)} s`);
  assert.ok(montee[2] > 0.14 && montee[2] < 0.3, `agité : ${montee[2].toFixed(2)} s`);
  assert.ok(montee[0] > montee[1] && montee[1] > montee[2]);
});

test("les rafales sont plus rares en calme qu'en agité", () => {
  hasardFixe(3);
  const n = [0, 1, 2].map((lvl) => dixMinutes(lvl).rafales.length);
  assert.ok(n[0] < n[1] && n[1] < n[2], n.join(" < "));
});

test("le vent ne s'emballe jamais", () => {
  hasardFixe(4);
  const d = 1 / 60,
    A = airNew();
  for (let t = 0; t < 1800; t += d) assert.ok(Math.abs(airStep(A, d, 2)) < 4);
});

test("Réflexe : moins de temps pour réagir quand le vent monte", () => {
  assert.ok(LIM[0] > LIM[1] && LIM[1] > LIM[2] && LIM[2] >= 2);
});
