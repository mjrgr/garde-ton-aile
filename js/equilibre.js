// Exercice 2 : Équilibre
// Exercice 2 : pendule inversé simplifié, avec un vent qui varie
function balance(kind, s) {
  if (game.phase != "fly") return;
  const p = game.a + 0.3 * game.v,
    c = Math.sign(game.a);
  if (kind == "f" || Math.abs(game.a) < 6 || Math.sign(p) != c) return;
  game.n++;
  game.mt = 1.3;
  if (side(s) == c) {
    game.wrong++;
    say(
      t("Mauvais frein : tu l'aides à tomber ", "Wrong brake: you help it fall ") + vers(c) + t(". Relâche.", ". Release."),
      "bad",
    );
    oops();
  } else {
    game.ok++;
    say(t("Bon frein. Un petit appui, puis relâche.", "Good brake. A short pull, then release."), "good");
  }
}
const goal = (n) => {
  $("gt").textContent = t(`10 secondes au-dessus de toi : ${n} sur ${cfg.reps}`, `10 seconds overhead: ${n} of ${cfg.reps}`);
};
function tickBalance(d) {
  if (game.phase == "won") {
    game.a *= 0.95;
    if ((game.wait -= d) <= 0) finish();
    return;
  }
  if (game.phase == "wait") {
    game.a *= 0.9;
    game.v = 0;
    if ((game.wait -= d) <= 0) {
      game.phase = "fly";
      game.hb = 0;
      say(t("Garde-la dans les 15° au-dessus de toi.", "Keep it within 15° of overhead."));
    }
    return;
  }
  const g = GUST[cfg.lvl] * air(d);
  game.hb = held.b ? game.hb + d : 0;
  const eff = game.hb > 0.8 ? Math.max(0.25, 1 - (game.hb - 0.8)) : 1;
  game.g = g / GUST[2];
  // le calcul du mouvement est dans js/physique.js
  balanceStep(game, held.f, held.b ? side(held.b) * eff : 0, g, +cfg.lvl, d);
  if (game.hb > 1.3 && game.mt <= 0) {
    say(t("Frein tenu trop longtemps : relâche.", "Brake held too long: release."));
    game.mt = 1;
  }
  if ((game.mt -= d) <= 0 && game.mt > -0.1)
    say(
      Math.abs(game.a) < ZONE_OK
        ? t("Bien, elle est au-dessus de toi.", "Good, it is overhead.")
        : t("Elle part ", "It drifts ") + vers(Math.sign(game.a)) + t(" : va dessous.", ": step under it."),
    );
  if (game.mt < -1.2) game.mt = 0.01;
  if (Math.abs(game.a) < ZONE_OK) {
    game.zone += d;
    game.best = Math.max(game.best, game.zone);
    if (game.zone >= 10 * (1 + (game.k | 0))) {
      game.k = (game.k | 0) + 1;
      game.row++;
      game.maxrow = Math.max(game.maxrow, game.row);
      say(
        game.row >= cfg.reps ? t("Objectif atteint !", "Goal reached!") : t("10 secondes ! Continue.", "10 seconds! Keep going."),
        "good",
      );
      snd.goal();
      burst(9);
      if (game.row >= cfg.reps) {
        game.phase = "won";
        game.wait = 1.6;
        game.done = game.t;
        goal(game.row);
        $("gb").style.width = "100%";
        return;
      }
      game.mt = 1.6;
    }
  } else {
    game.zone = 0;
    game.k = 0;
  }
  if (Math.abs(game.a) > ZONE_FALL) {
    game.zone = 0;
    game.k = 0;
    say(t("L'aile est tombée. On la remonte.", "The wing fell. Bringing it back up."), "bad");
    fall(Math.sign(game.a));
  }
  goal(game.row);
  $("gb").style.width = (game.zone % 10) * 10 + "%";
}
const pct = () => (game.n ? Math.round((100 * game.ok) / game.n) + " %" : "–");
