// Écran des réglages, pause, historique, tactile et tailles d'écran
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, attendre, enParallele } from "./navigateur.mjs";

const lignesVisibles = `[...document.querySelectorAll("#form legend")].filter((e) => e.offsetParent && !e.classList.contains("sr")).map((e) => e.innerText.trim())`;
const deborde = `document.documentElement.scrollWidth - innerWidth`;
const garde = `JSON.parse(localStorage.getItem("aile-cfg"))`;

describe("Réglages et menus", { concurrency: enParallele }, () => {
  test("deux onglets : Jeu et Décor", { timeout: 60000 }, async (t) => {
    const nav = await ouvrir();
    t.after(nav.fermer);
    await nav.E(`choisir("lang", "fr"); choisir("ex", "reflexe"); choisir("pos", "face"); 0`);
    assert.deepEqual(await nav.E(lignesVisibles), ["Exercice", "Position", "Freins", "Vent", "Minutes"]);
    await nav.capture("reglages-jeu");
    await nav.E(`choisir("tab", "decor"); 0`);
    assert.deepEqual(await nav.E(lignesVisibles), ["Langue", "Aile", "Site", "Options"]);
    assert.ok((await nav.E(`q("form").getBoundingClientRect().height`)) < 400, "l'écran des réglages a regrossi");
    await nav.capture("reglages-decor");
    assert.equal(await nav.E(`"tab" in ${garde}`), false, "l'onglet ouvert ne doit pas être gardé");
    await nav.E(`choisir("lang", "en"); 0`);
    assert.deepEqual(await nav.E(lignesVisibles), ["Language", "Wing", "Site", "Options"]);
    assert.equal(await nav.E(`q("start").textContent.trim()`), "Start");
    assert.deepEqual(nav.erreurs, []);
  });

  test("l'aile et le site choisis sont gardés et dessinés sans erreur", { timeout: 90000 }, async (t) => {
    const nav = await ouvrir();
    t.after(nav.fermer);
    for (const [aile, site, ex, pos] of [
      ["bleu", "plage", "reflexe", "dos"],
      ["vert", "alpes", "equilibre", "face"],
      ["orange", "atlas", "tempo", "dos"],
    ]) {
      await nav.E(`if (!q("end").hidden) q("change").click();
        choisir("lang", "fr"); choisir("wing", "${aile}"); choisir("site", "${site}"); choisir("ex", "${ex}"); choisir("pos", "${pos}"); q("start").click(); 0`);
      if (ex == "tempo") {
        await attendre(1700);
        await nav.E(`touche("keydown", "l"); 0`);
        await attendre(2600);
      } else await attendre(3300);
      await nav.capture(`aile-${aile}-${site}`);
      assert.equal(await nav.E(`document.documentElement.dataset.site`), site);
      await nav.E(`q("pause").click(); q("stop").click(); 0`);
      await attendre(200);
    }
    assert.equal(await nav.E(`${garde}.wing + " " + ${garde}.site`), "orange atlas");
    assert.deepEqual(nav.erreurs, []);
  });

  test("Réflexe en face voile, freins croisés : deux boutons seulement", { timeout: 60000 }, async (t) => {
    const nav = await ouvrir();
    t.after(nav.fermer);
    const boutons = `[...document.querySelectorAll("#pad > *")].filter((e) => e.offsetParent).map((e) => e.id)`;
    await nav.E(
      `choisir("lang", "fr"); choisir("ex", "reflexe"); choisir("pos", "face"); choisir("hold", "vol"); q("start").click(); 0`,
    );
    await attendre(500);
    assert.deepEqual(await nav.E(boutons), ["ml", "mr"]);
    await nav.capture("reflexe-deux-boutons");
    await nav.E(`q("pause").click(); q("stop").click(); q("change").click(); choisir("pos", "dos"); q("start").click(); 0`);
    await attendre(500);
    assert.deepEqual((await nav.E(boutons)).sort(), ["bl", "br", "fl", "fr"]);
    assert.deepEqual(nav.erreurs, []);
  });

  test("pause, recommencer, effacer l'historique, note sur la vibration", { timeout: 60000 }, async (t) => {
    // un téléphone qui sait vibrer, une partie déjà dans l'historique
    const nav = await ouvrir({
      avant: `self.vibs = []; navigator.vibrate = (p) => { vibs.push(p); return true; }; self.confirm = () => true;
        localStorage.setItem("aile-hist", JSON.stringify([{ d: Date.now(), ex: "reflexe", pos: "dos", ok: "80 %", w: 2, m: 1 }]));`,
    });
    t.after(nav.fermer);
    await nav.E(
      `choisir("lang", "fr"); choisir("ex", "reflexe"); choisir("tab", "decor"); if (q("ovib").checked) q("ovib").click(); 0`,
    );
    assert.equal(await nav.E(`q("vnote").hidden`), true);
    await nav.E(`q("ovib").click(); 0`);
    assert.equal(await nav.E(`q("vnote").hidden`), false, "la note sur la vibration doit apparaître quand on la coche");
    assert.ok((await nav.E(`vibs.length`)) >= 1, "cocher la vibration doit faire vibrer une fois");
    await nav.E(`q("start").click(); 0`);
    await attendre(2500);
    await nav.E(`q("pause").click(); 0`);
    await attendre(200);
    assert.equal(await nav.E(`q("paused").hidden`), false);
    const figee = await nav.E(`q("time").textContent`);
    await attendre(1200);
    assert.equal(await nav.E(`q("time").textContent`), figee, "le temps doit s'arrêter pendant la pause");
    await nav.E(`q("restart").click(); 0`);
    await attendre(400);
    assert.equal(await nav.E(`q("paused").hidden + " " + q("time").textContent`), "true 2:00");
    await nav.E(`q("pause").click(); q("stop").click(); 0`);
    await attendre(300);
    assert.ok((await nav.E(`q("hist").querySelectorAll("tr").length`)) >= 2, "l'historique doit lister les parties");
    await nav.E(`q("wipe").click(); 0`);
    await attendre(100);
    assert.equal(await nav.E(`localStorage.getItem("aile-hist")`), "[]");
    assert.deepEqual(nav.erreurs, []);
  });

  test("anciens réglages ou réglages abîmés : le jeu démarre quand même", { timeout: 60000 }, async (t) => {
    const nav = await ouvrir({
      avant: `localStorage.setItem("aile-cfg", JSON.stringify({ site: "alpage", ex: "inconnu", lvl: 9, wing: "rose", pos: 3 })); localStorage.setItem("aile-hist", "{pas du json");`,
    });
    t.after(nav.fermer);
    assert.equal(await nav.E(`[cfg.site, cfg.ex, cfg.lvl, cfg.wing, cfg.pos].join()`), "alpes,reflexe,0,rouge,dos");
    await nav.E(`q("start").click(); 0`);
    await attendre(1500);
    assert.equal(await nav.E(`run ? "en cours" : "arrêtée"`), "en cours");
    assert.deepEqual(nav.erreurs, []);
  });

  test("tactile : deux doigts sur deux boutons, puis on lâche", { timeout: 60000 }, async (t) => {
    const nav = await ouvrir();
    t.after(nav.fermer);
    await nav.E(`choisir("lang", "fr"); choisir("ex", "reflexe"); choisir("pos", "dos"); q("start").click(); 0`);
    await attendre(400);
    await nav.C("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    const points = await nav.E(
      `["fl", "bl"].map((i) => { const r = q(i).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })`,
    );
    await nav.C("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: points.map((p, i) => ({ ...p, id: i })) });
    await attendre(150);
    assert.ok((await nav.E(`document.querySelectorAll("#pad .on").length`)) >= 2, "les deux boutons doivent être enfoncés");
    await nav.C("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await attendre(150);
    assert.equal(await nav.E(`document.querySelectorAll("#pad .on").length`), 0);
    assert.deepEqual(nav.erreurs, []);
  });

  test("rien ne dépasse de l'écran : petit téléphone, téléphone couché, ordinateur", { timeout: 60000 }, async (t) => {
    const nav = await ouvrir();
    t.after(nav.fermer);
    for (const etape of ["réglages", "partie"]) {
      if (etape == "partie") await nav.E(`choisir("ex", "equilibre"); q("start").click(); 0`);
      for (const [l, h] of [
        [360, 640],
        [780, 390],
        [1200, 800],
      ]) {
        await nav.taille(l, h);
        await attendre(300);
        assert.equal(await nav.E(deborde), 0, `${etape}, écran ${l} x ${h}`);
        await nav.capture(`ecran-${etape == "partie" ? "partie" : "reglages"}-${l}x${h}`);
      }
    }
    assert.deepEqual(nav.erreurs, []);
  });
});
