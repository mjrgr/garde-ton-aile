// Boucle d'animation, historique, écran de fin, démarrage
function frame(n) {
  requestAnimationFrame(frame);
  const d = Math.min(0.05, Math.max(0, (n - last) / 1000));
  last = n;
  if (run) {
    if (game.phase != "won") {
      game.t += d;
      game.left -= d;
    }
    ({ reflexe: tickReflex, equilibre: tickBalance, tempo: tickTempo })[cfg.ex](d);
    if (run && game.left <= 0) finish();
  }
  draw(d);
}
function histTable() {
  const day = (x) => new Date(x).toLocaleDateString(t("fr-FR", "en-GB"), { day: "2-digit", month: "2-digit" });
  $("hist").innerHTML = hist.length
    ? t(
        "<table><tr><th>Date<th>Exercice<th>Juste<th>Résultat</tr>",
        "<table><tr><th>Date<th>Exercise<th>Correct<th>Result</tr>",
      ) +
      hist
        .slice(0, 8)
        .map(
          (h) =>
            `<tr><td>${day(+h.d)}<td>${h.ex == "reflexe" ? t("Réflexe", "Reflex") : h.ex == "tempo" ? "Tempo" : t("Équilibre", "Balance")}, ${h.pos == "dos" ? t("dos", "forward") : t("face", "reverse")}${h.h === 0 ? t(", sans aide", ", no hints") : ""}<td>${parseInt(h.ok) || 0} %<td>${h.x ? h.x.join("/") + t(" décisions", " decisions") : num(+h.w / +h.m || 0) + t(" mauvais freins/min", " wrong brakes/min")}</tr>`,
        )
        .join("") +
      "</table>"
    : t("<p>Aucune partie enregistrée.</p>", "<p>No game saved yet.</p>");
}
function finish() {
  if (cfg.ex == "tempo") return finishTempo();
  run = false;
  letgo();
  hint();
  snd.end();
  const R = cfg.ex == "reflexe",
    fr = (x) => num(x) + " s",
    avg = game.rt.length ? fr(game.rt.reduce((a, b) => a + b, 0) / game.rt.length) : "–",
    D = new Date();
  $("et").textContent = game.done
    ? t("Objectif atteint en ", "Goal reached in ") +
      `${(game.done / 60) | 0}:${String(Math.floor(game.done % 60)).padStart(2, "0")}`
    : game.wrong
      ? t(`${game.wrong} mauvais frein${game.wrong > 1 ? "s" : ""}`, `${game.wrong} wrong brake${game.wrong > 1 ? "s" : ""}`)
      : game.n
        ? t("Aucun mauvais frein", "No wrong brake")
        : t("Partie terminée", "Game over");
  $("nums").innerHTML = [
    [game.wrong, t("freins du mauvais côté", "brakes on the wrong side")],
    [
      pct(),
      R ? t("ailes ramenées sans erreur", "wings brought back cleanly") : t("de freins du bon côté", "brakes on the right side"),
    ],
    R
      ? [avg, t("de temps de réaction", "reaction time")]
      : [fr(game.best), t("plus long moment au-dessus", "longest time overhead")],
    [game.falls, t("ailes tombées", "wings dropped")],
  ]
    .map(([b, x]) => `<div><b>${b}</b>${x}</div>`)
    .join("");
  $("tip").textContent = game.done
    ? t(`${game.row} fois 10 secondes au-dessus de toi. `, `${game.row} times 10 seconds overhead. `) +
      (game.falls
        ? t("Refais-le sans la laisser tomber.", "Now do it without dropping the wing.")
        : cfg.lvl < 2
          ? t(
              "Passe au vent " + ["moyen", "agité"][cfg.lvl] + " dans les réglages.",
              "Try " + ["medium", "rough"][cfg.lvl] + " wind in the settings.",
            )
          : t("Change de position pour varier.", "Change position for variety.")) +
      (game.wrong ? " " + rule() : "")
    : game.wrong
      ? rule()
      : R && game.step > 1
        ? t(`Tes pieds sont partis ${game.step} fois du mauvais côté.`, `Your feet went the wrong way ${game.step} times.`)
        : game.falls > 2
          ? t("Bouge plus tôt, dès que l'aile commence à pencher.", "Move earlier, as soon as the wing starts to lean.")
          : game.n
            ? R
              ? t("Bonne partie. Allonge la durée ou monte le vent.", "Good game. Play longer or raise the wind.")
              : t("Partie arrêtée avant l'objectif.", "Stopped before the goal.")
            : "";
  if (game.n) {
    hist.unshift({
      d: D.getTime(),
      ex: cfg.ex,
      pos: cfg.pos,
      ok: pct(),
      w: game.wrong,
      m: Math.max(0.1, game.t / 60),
      h: +!!cfg.help,
    });
    hist = hist.slice(0, 60);
    save("aile-hist", hist);
  }
  histTable();
  if (R && game.n)
    $("tip").textContent += t(
      ` Pied seul : ${game.use.f}, frein seul : ${game.use.b}, les deux : ${game.use.d}.`,
      ` Foot only: ${game.use.f}, brake only: ${game.use.b}, both: ${game.use.d}.`,
    );
  $("end").hidden = false;
  $("end").scrollTop = 0;
}
// hors connexion : la page et ses icônes sont gardées par sw.js
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
if (!navigator.vibrate) cfg.vib = false;
form();
say("");
requestAnimationFrame(frame);
