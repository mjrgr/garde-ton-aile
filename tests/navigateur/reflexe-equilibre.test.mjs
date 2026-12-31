// Réflexe et Équilibre : un robot joue 13 secondes dans un vrai navigateur, dans chaque position.
// Le bon robot marche sous l'aile et freine le côté haut ; le mauvais freine du mauvais côté.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, attendre, enParallele } from "./navigateur.mjs";

const CAS = [
  // exercice, position, tenue des freins, robot qui se trompe de frein ?
  ["reflexe", "dos", "vol", false],
  ["reflexe", "dos", "vol", true],
  ["reflexe", "face", "vol", false],
  ["reflexe", "face", "direct", false],
  ["equilibre", "dos", "vol", false],
  ["equilibre", "face", "vol", false],
  ["equilibre", "face", "direct", false],
];

async function partie(nav, ex, pos, hold, mauvais) {
  const reflexe = ex == "reflexe";
  await nav.E(`(async () => {
    for (const [n, v] of [["lang", "fr"], ["ex", "${ex}"], ["pos", "${pos}"], ["hold", "${hold}"], ["lvl", "0"]]) choisir(n, v);
    q("start").click();
    const appui = async (k, ms) => { touche("keydown", k); await dormir(ms); touche("keyup", k); };
    // freins croisés en face voile : la main qui freine le côté haut est du côté où part l'aile
    const croises = "${pos}" == "face" && "${hold}" == "vol", fin = performance.now() + 13000;
    while (performance.now() < fin) {
      const a = +q("scene").dataset.a;
      if (Math.abs(a) > 9 && !q("msg").textContent.includes("remonte")) {
        const s = Math.sign(a);
        await appui(s < 0 ? "s" : "l", ${reflexe ? 60 : 170});
        let main = croises ? s : -s;
        if (${mauvais}) main = -main;
        await appui(main < 0 ? "q" : "m", ${reflexe ? 60 : 150});
        await dormir(${reflexe ? 700 : 60});
      }
      await dormir(20);
    }
  })()`);
  await nav.capture(`${ex}-${pos}-${hold}${mauvais ? "-mauvais" : ""}`);
  const etat = await nav.E(`JSON.stringify({ essais: game.n, justes: game.ok, mauvaisFreins: game.wrong, chutes: game.falls })`);
  await nav.E(`q("pause").click(); q("stop").click(); 0`);
  await attendre(200);
  return { ...JSON.parse(etat), finAffichee: await nav.E(`!q("end").hidden`) };
}

describe("Réflexe et Équilibre joués par un robot", { concurrency: enParallele }, () => {
  for (const [ex, pos, hold, mauvais] of CAS)
    test(
      `${ex}, ${pos} voile, freins ${hold == "vol" ? "croisés ou normaux" : "chacun son côté"}${mauvais ? ", robot qui freine du mauvais côté" : ""}`,
      { timeout: 60000 },
      async (t) => {
        const nav = await ouvrir();
        t.after(nav.fermer);
        const r = await partie(nav, ex, pos, hold, mauvais);
        assert.deepEqual(nav.erreurs, [], "erreur JavaScript pendant la partie");
        assert.ok(r.finAffichee, "l'écran de fin ne s'affiche pas");
        if (mauvais) {
          assert.ok(r.mauvaisFreins >= 3, `mauvais freins comptés : ${r.mauvaisFreins}`);
          assert.ok(r.chutes >= 1, "l'aile aurait dû tomber");
        } else {
          assert.equal(r.mauvaisFreins, 0, "un bon frein a été compté comme mauvais");
          assert.equal(r.chutes, 0, "l'aile est tombée alors que le robot jouait bien");
          if (ex == "reflexe") {
            assert.ok(r.essais >= 3, `seulement ${r.essais} départs d'aile en 13 s`);
            assert.equal(r.justes, r.essais, "toutes les ailes auraient dû être ramenées sans erreur");
          }
        }
      },
    );
});
