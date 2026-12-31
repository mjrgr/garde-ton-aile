// Vent de côté (Réflexe et Équilibre), puis exercice 1 : Réflexe

// Le vent de côté est calculé dans js/physique.js (airNew, airStep) ; ici on garde seulement celui de la partie en cours
let AIR;
const airInit = () => {
    AIR = airNew();
  },
  air = (d) => airStep(AIR, d, +cfg.lvl);

// Exercice 1 : une aile qui part, deux gestes dans l'ordre
const oops = () => {
  buzz();
  snd.bad();
  again($("stage"), "shake");
};
const fall = (s) => {
  game.falls++;
  game.run = 0;
  game.drop = 0.9;
  game.ds = s;
  game.phase = "wait";
  game.wait = 2.4;
  vib([140, 50, 180]);
  snd.fall(s);
};
function wrong(t) {
  game.err = 1;
  game.run = 0;
  game.got = "";
  game.pend = 0;
  game.tt += 0.35;
  say(t, "bad");
  oops();
  hint(game.s < 0 ? "fl" : "fr", goodHand(game.s) < 0 ? "bl" : "br");
}
// Bonne réponse : pied seul, frein seul ou les deux, du bon côté
function win() {
  const g = game.got.length > 1 ? "d" : game.got;
  game.n++;
  game.use[g]++;
  game.won = !game.err;
  game.aft = 0.85;
  if (game.won) {
    game.ok++;
    game.run++;
    game.rt.push(game.first);
    burst(game.run);
  }
  snd.good(game.won ? game.run : 0);
  const how = {
    f: t("Bien joué avec les pieds", "Good footwork"),
    b: t("Bien joué au frein", "Good braking"),
    d: t("Pied et frein, parfait", "Foot and brake, perfect"),
  }[g];
  hint();
  say(
    game.won
      ? game.run > 2
        ? t(`${how} ! Série de ${game.run}.`, `${how}! ${game.run} in a row.`)
        : how + "."
      : t("Elle revient. Recommence sans erreur.", "It is coming back. Try again without a mistake."),
    "good",
  );
  game.phase = "wait";
  game.wait = 1 + Math.random() * 0.9;
}
function reflex(kind, s) {
  const good = kind == "f" ? s == game.s : s == goodHand(game.s);
  if (game.phase == "wait") {
    // mauvais frein juste après une réussite : elle est annulée
    if (game.aft > 0 && kind == "b" && !good) {
      game.aft = 0;
      game.wrong++;
      if (game.won) {
        game.ok--;
        game.rt.pop();
      }
      game.run = 0;
      say(t("Mauvais frein : tu la renvoies ", "Wrong brake: you send it back ") + vers(game.s) + ".", "bad");
      oops();
    }
    return;
  }
  if (!good) {
    if (kind == "f") {
      game.step++;
      return wrong(t("Elle part ", "It drifts ") + vers(game.s) + t(" : tes pieds aussi.", ": so should your feet."));
    }
    game.wrong++;
    return wrong(t("Mauvais frein : tu l'aides à tomber ", "Wrong brake: you help it fall ") + vers(game.s) + ".");
  }
  if (!game.got) {
    game.first = game.real;
    game.pend = 0.35;
  }
  if (!game.got.includes(kind)) game.got += kind;
  if (game.got.length > 1) win();
}
function tickReflex(d) {
  if (game.phase == "wait") {
    const w = air(d);
    game.g = w * [0.25, 0.4, 0.55][cfg.lvl];
    game.a = 1.6 * w * [0.5, 0.8, 1.1][cfg.lvl];
    game.aft -= d;
    if ((game.wait -= d) <= 0) {
      game.phase = "fall";
      game.s = Math.random() < 0.5 ? -1 : 1;
      game.tt = 0;
      game.k2 = 1 + (Math.random() - 0.4) * [0.15, 0.3, 0.5][cfg.lvl];
      game.real = 0;
      game.got = "";
      game.err = 0;
      game.pend = 0;
      hint();
      say(t("Elle part !", "It drifts!"));
      snd.gust(game.s);
    }
    return;
  }
  if (game.got && (game.pend -= d) <= 0) return win();
  game.tt += d * game.k2;
  game.real += d;
  const r = game.tt / LIM[cfg.lvl];
  game.a = game.s * (16 + 44 * Math.min(1, r) ** 1.5) * (game.got ? 0.55 : 1);
  if (r >= 1) {
    game.n++;
    hint();
    say(t("Trop tard, l'aile est au sol. On la remonte.", "Too late, the wing is down. Bringing it back up."), "bad");
    fall(game.s);
  }
}
