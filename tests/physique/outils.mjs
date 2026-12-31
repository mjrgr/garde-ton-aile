// Outils communs aux tests de physique : le fichier du jeu chargé tel quel, et un hasard rejouable
import { createRequire } from "node:module";

export const physique = createRequire(import.meta.url)("../../js/physique.js");

// Remplace Math.random par une suite fixe : un test donne ainsi toujours le même résultat
export function hasardFixe(graine = 1) {
  let a = graine >>> 0;
  Math.random = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// Part de parties (de 0 à 1) pour lesquelles « bon » est vrai
export const part = (resultats, bon) => resultats.filter(bon).length / resultats.length;
export const moyenne = (a) => a.reduce((x, y) => x + y, 0) / a.length;
