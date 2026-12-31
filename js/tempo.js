// Exercice 3 : Tempo, les règles
// ---------- Exercice 3 : Tempo, vu de profil, puis « je décolle ou j'arrête » ----------
// th : angle de l'aile (-90 au sol derrière, 0 au-dessus de la tête, + devant). Le vent vient de la droite.
// Règles simplifiées, à faire valider par un moniteur.
const TP = { u: 0, b: 0, c: 0 },
  TK = { s: "u", arrowleft: "u", l: "c", arrowright: "c", " ": "b", q: "b", m: "b", p: "b" },
  DEF = ["devant", "derriere", "fermee", "cle", "vent"],
  FD = location.protocol == "file:" ? new URLSearchParams(location.hash.slice(1)).get("def") : null; // pour les essais : #def=cle impose un défaut, #def=propre aucun
const pads = () => {
  const x = cfg.ex == "tempo",
    dc = x && game && game.tp && game.phase == "decide";
  $("pad").hidden = x;
  $("pad2").hidden = !x || dc;
  $("pad3").hidden = !dc;
  $("pus").textContent = cfg.pos == "dos" ? t("ralentir", "slow down") : t("aller vers l'aile", "go to the wing");
  $("pcs").textContent = cfg.pos == "dos" ? t("avancer", "move forward") : t("reculer", "step back");
};
const hint2 = (k) => {
  for (const x of "ubc") $("p" + x).classList.toggle("hint", !!cfg.help && x == k);
};
const tpSet = (k, v) => {
  if (!run || cfg.ex != "tempo") v = 0;
  if (TP[k] == v) return;
  TP[k] = v;
  $("p" + k).classList.toggle("on", !!v);
  if (v) k == "b" ? snd.brake(0) : snd.step(k == "c" ? 1 : -1, 0.4);
};
for (const k of "ubc") {
  const e = $("p" + k);
  e.addEventListener("pointerdown", (ev) => {
    if (ev.button) return;
    ev.preventDefault();
    try {
      e.setPointerCapture(ev.pointerId);
    } catch {}
    tpSet(k, 1);
  });
  for (const x of ["pointerup", "pointercancel", "lostpointercapture"]) e.addEventListener(x, () => tpSet(k, 0));
  e.addEventListener("contextmenu", (ev) => ev.preventDefault());
}
$("ds").onclick = () => decide(0);
$("dg").onclick = () => decide(1);
function tempoInit() {
  Object.assign(game, {
    tp: 1,
    th: -90,
    om: 0,
    W: 1,
    dW: 0,
    sq: 0,
    tn: 0,
    press: 1,
    lo: 0,
    bq: 0,
    att: 0,
    early: 0,
    late: 0,
    lost: 0,
    inz: 0,
    held: 0,
    dec: 0,
    dok: 0,
    badgo: 0,
    badstop: 0,
    def: "",
    last: "",
  });
  nextTry(1.4);
}
function nextTry(w) {
  if (game.att >= cfg.inf) {
    game.phase = "won";
    game.wait = 0.3;
    game.done = game.t;
    return;
  }
  Object.assign(game, {
    att: game.att + 1,
    phase: "ready",
    wait: w,
    th: -90,
    om: 0,
    W: 1,
    dW: 0,
    sq: 0,
    tn: 0,
    press: 1,
    lo: 0,
    bq: 0,
    def: "",
    go: 0,
    ht: 0,
    max: -90,
    rt: 0,
    bh: 0,
    m: "",
    sp: tempoSpeed(+cfg.lvl),
  });
  pads();
  hint2();
  $("gt").textContent = t(`Gonflage ${game.att} sur ${cfg.inf}`, `Inflation ${game.att} of ${cfg.inf}`);
  $("gb").style.width = "0%";
}
function lose(dir, why) {
  const rise = game.phase == "rise";
  if (rise) game.n++;
  if (why == "early") game.early++;
  else if (why == "late") game.late++;
  else game.lost++;
  game.phase = "lost";
  game.ld = dir;
  game.wait = 1.9;
  hint2();
  oops();
  snd.fall(dir);
  vib([140, 50, 180]);
  say(
    {
      early: t("Trop tôt : elle retombe derrière.", "Too early: it falls back."),
      late: t("Trop tard : elle te dépasse et se ferme.", "Too late: it overshoots and collapses."),
      slow: t("Elle n'est pas montée : charge franchement.", "It did not come up: load firmly."),
      front: t("Elle est passée devant : il fallait décharger ou freiner.", "It went in front: you had to unload or brake."),
      back: t("Elle est retombée : il fallait charger.", "It dropped back: you had to load."),
    }[why],
    "bad",
  );
}
function tickTempo(d) {
  const Lo = TP.c - TP.u,
    B = TP.b;
  if (game.phase == "won") {
    if ((game.wait -= d) <= 0) finish();
    return;
  }
  if (game.phase == "ready") {
    if ((game.wait -= d) <= 0) {
      game.phase = "sol";
      say(t("Charge pour la faire monter.", "Load to bring it up."));
      hint2("c");
    }
    return;
  }
  if (game.phase == "lost") {
    game.om += (game.ld * 260 - game.om * 1.5) * d;
    game.th = clamp(game.th + game.om * d, -90, 97);
    if ((game.wait -= d) <= 0) nextTry(1.1);
    return;
  }
  if (game.phase == "after") {
    if (!game.go) {
      game.om = 0;
      game.th += (-89 - game.th) * Math.min(1, d * 1.7);
    } else game.th += (4 - game.th) * Math.min(1, d * 3);
    if ((game.wait -= d) <= 0) nextTry(1.1);
    return;
  }
  if (game.phase == "decide") {
    game.th += (game.dth - game.th) * Math.min(1, d * 5);
    if ((game.wait -= d) <= 0) decide(0, 1);
    return;
  }
  if (game.phase == "sol") {
    if (Lo > 0) {
      game.phase = "rise";
      game.om = 8;
      hint2();
      say(t("Elle monte : freine quand elle arrive au-dessus.", "It is rising: brake as it comes overhead."));
      snd.gust(-1);
    }
    return;
  }
  // Montée et tenue : le calcul est dans js/physique.js
  const rise = game.phase == "rise";
  tempoStep(game, d, Lo, B, +cfg.lvl);
  if (game.th > (rise ? TEMPO.late : TEMPO.front)) return lose(1, rise ? "late" : "front");
  if (game.phase == "rise") {
    game.rt += d;
    game.max = Math.max(game.max, game.th);
    if (B && game.th < TEMPO.early) return lose(-1, "early");
    if (game.rt > TEMPO.slow) return lose(-1, "slow");
    if (game.th > TEMPO.posed[0] && Math.abs(game.om) < TEMPO.posed[1]) {
      // elle est posée au-dessus de la tête : tempo réussie
      game.n++;
      game.ok++;
      game.phase = "hold";
      snd.good(1);
      game.wind = tempoWind(+cfg.lvl);
      say(
        game.max > 28
          ? t("Un peu tard, mais elle tient. Garde-la 10 secondes.", "A bit late, but it holds. Keep it up for 10 seconds.")
          : t("Bonne tempo ! Garde-la 10 secondes.", "Good timing! Keep it up for 10 seconds."),
        "good",
      );
      game.mt = 1.4;
    }
    return;
  }
  // tenue
  if (game.th < TEMPO.back) return lose(-1, "back");
  game.held += d;
  if (Math.abs(game.th) < 15) game.inz += d;
  $("gb").style.width = Math.min(100, game.ht * 10) + "%";
  const lull = game.W < 0.8,
    gust = game.W > 1.25;
  hint2(lull ? "c" : gust ? "b" : "");
  if ((game.mt -= d) <= 0) {
    const m =
      game.bh > 1
        ? t("Relâche le frein.", "Release the brake.")
        : lull
          ? t("Le vent faiblit : charge.", "The wind drops: load.")
          : gust
            ? t("Rafale : décharge et freine.", "Gust: unload and brake.")
            : Math.abs(game.th) < 15
              ? t("Bien, elle est au-dessus de toi.", "Good, it is overhead.")
              : game.th > 0
                ? t("Elle passe devant : freine.", "It is going in front: brake.")
                : t("Elle recule : charge.", "It is dropping back: load.");
    if (m != game.m) say((game.m = m));
  }
  if (game.ht >= TEMPO.hold) {
    // décision : une fois sur deux, quelque chose ne va pas
    let f = "";
    if (Math.random() < 0.5)
      do f = DEF[(Math.random() * DEF.length) | 0];
      while (f == game.last);
    if (FD) f = DEF.includes(FD) ? FD : "";
    if (f) game.last = f;
    game.def = f;
    game.dec++;
    game.phase = "decide";
    game.wait = game.dw = [3.6, 3.2, 2.8][cfg.lvl];
    game.dth = { devant: 22, derriere: -26 }[f] || 0;
    game.om = 0;
    for (const k in TP) tpSet(k, 0);
    hint2();
    pads();
    say(t("Tu décolles ou tu arrêtes ?", "Launch or abort?"));
  }
}
function decide(go, late) {
  if (!run || !game || game.phase != "decide" || (!late && game.wait > game.dw - 0.4)) return; // un appui parti juste avant la question ne compte pas
  const why = {
    devant: t("elle te dépassait encore", "it was still overshooting"),
    derriere: t("elle était encore derrière toi", "it was still behind you"),
    fermee: t("le bord d'attaque était fermé", "the leading edge was closed"),
    cle: t("une suspente était emmêlée", "a line was tangled"),
    vent: t("le vent était passé dans ton dos", "the wind had turned to your back"),
  }[game.def];
  game.phase = "after";
  game.go = go && !game.def;
  game.wait = game.aw = game.go ? (cfg.pos == "face" ? 3.15 : 2.6) : 2.1;
  pads();
  if (go && !game.def) {
    game.dok++;
    say(t("Aile propre : bon décollage !", "Clean wing: good launch!"), "good");
    snd.goal();
    burst(9);
  } else if (!go && game.def) {
    game.dok++;
    say(t("Bien vu : ", "Well spotted: ") + why + ".", "good");
    snd.good(2);
  } else if (go) {
    game.badgo++;
    say(t("Il fallait arrêter : ", "You had to abort: ") + why + ".", "bad");
    oops();
  } else {
    game.badstop++;
    say(
      late
        ? t("Trop d'hésitation : l'aile était propre.", "Too much hesitation: the wing was clean.")
        : t("L'aile était propre : tu pouvais décoller.", "The wing was clean: you could launch."),
      "bad",
    );
    snd.bad();
  }
}
function finishTempo() {
  run = false;
  letgo();
  hint2();
  snd.end();
  const fails = game.early + game.late + game.lost,
    hp = game.held > 1 ? Math.round((100 * game.inz) / game.held) + " %" : "–",
    D = new Date();
  $("et").textContent = game.badgo
    ? t(
        `${game.badgo} décollage${game.badgo > 1 ? "s" : ""} avec un défaut`,
        `${game.badgo} launch${game.badgo > 1 ? "es" : ""} with a fault`,
      )
    : game.dec
      ? t("Aucun décollage avec un défaut", "No launch with a fault")
      : t("Partie terminée", "Game over");
  $("nums").innerHTML = [
    [game.badgo, t("décollages avec un défaut", "launches with a fault")],
    [`${game.ok}/${game.n}`, t("tempos réussies", "good tempos")],
    [hp, t("du temps de tenue au-dessus de toi", "of the hold time overhead")],
    [`${game.dok}/${game.dec}`, t("bonnes décisions", "right decisions")],
  ]
    .map(([b, x]) => `<div><b>${b}</b>${x}</div>`)
    .join("");
  $("tip").textContent =
    (game.badgo
      ? t(
          "Au moindre doute, on arrête : décoller avec un défaut est la seule erreur grave ici. ",
          "When in doubt, abort: launching with a fault is the only serious mistake here. ",
        )
      : "") +
    (game.late && game.late >= game.early
      ? t(
          "Tu freines trop tard : freine dès qu'elle arrive au-dessus de ta tête.",
          "You brake too late: brake as soon as it comes overhead.",
        )
      : game.early
        ? t(
            "Tu freines trop tôt : laisse-la monter presque jusqu'en haut.",
            "You brake too early: let it rise almost to the top.",
          )
        : game.lost
          ? t(
              "Pendant la tenue : charge quand elle mollit, décharge ou freine quand elle tire.",
              "While holding: load when it goes soft, unload or brake when it pulls.",
            )
          : game.n
            ? t("Bonne partie. Monte le vent ou coupe les aides.", "Good game. Raise the wind or turn the hints off.")
            : "") +
    (game.badstop
      ? t(` Arrêts pour rien : ${game.badstop} (sans gravité).`, ` Needless aborts: ${game.badstop} (harmless).`)
      : "");
  if (game.n) {
    hist.unshift({
      d: D.getTime(),
      ex: "tempo",
      pos: cfg.pos,
      ok: pct(),
      w: fails,
      m: Math.max(0.1, game.t / 60),
      h: +!!cfg.help,
      x: [game.dok, game.dec],
    });
    hist = hist.slice(0, 60);
    save("aile-hist", hist);
  }
  histTable();
  $("end").hidden = false;
  $("end").scrollTop = 0;
}
