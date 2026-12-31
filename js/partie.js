// Début de partie, pause, son coupé, boutons des menus

function start() {
  setMin($("min").value);
  document.activeElement?.blur();
  vib(80);
  game = {
    left: cfg.ex != "reflexe" ? Infinity : cfg.min * 60,
    t: 0,
    ok: 0,
    n: 0,
    wrong: 0,
    step: 0,
    falls: 0,
    rt: [],
    phase: "wait",
    wait: 2,
    run: 0,
    drop: 0,
    ds: 1,
    aft: 0,
    got: "",
    use: { f: 0, b: 0, d: 0 },
    a: 0,
    v: 0,
    w: 0,
    zone: 0,
    best: 0,
    row: 0,
    maxrow: 0,
    hb: 0,
    mt: 0,
    k2: 1,
  };
  airInit();
  for (const s of ["setup", "end", "paused"]) $(s).hidden = true;
  $("goal").hidden = cfg.ex == "reflexe";
  goal(0);
  $("gb").style.width = "0%";
  hint();
  say(
    cfg.pos == "dos"
      ? t("Tu tournes le dos à l'aile. Prêt ?", "Your back is to the wing. Ready?")
      : t("Tu regardes l'aile. Prêt ?", "You are facing the wing. Ready?"),
  );
  infl = 0.08;
  da = 0;
  sparks = [];
  if (cfg.ex == "tempo") tempoInit();
  pads();
  snd.on();
  run = true;
  last = performance.now();
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  start();
};
$("again").onclick = $("restart").onclick = start;
$("wipe").onclick = () => {
  if (confirm(t("Effacer toutes les parties enregistrées ?", "Clear all saved games?"))) {
    hist = [];
    save("aile-hist", hist);
    histTable();
  }
};
$("change").onclick = () => {
  $("end").hidden = true;
  form();
  $("setup").hidden = false;
};
const letgo = () => {
  fing.clear();
  for (const k in down) down[k] = 0;
  for (const m of ["ml", "mr"]) $(m).classList.remove("on");
  sync();
  for (const k in TP) tpSet(k, 0);
};
function pause() {
  if (!run) return;
  run = false;
  letgo();
  snd.off();
  $("prule").textContent = rule();
  $("paused").hidden = false;
}
$("pause").onclick = pause;
$("resume").onclick = () => {
  $("paused").hidden = true;
  document.activeElement?.blur();
  last = performance.now();
  snd.on();
  run = true;
};
$("snd").onclick = () => {
  cfg.mute = !cfg.mute;
  save("aile-cfg", cfg);
  $("snd").setAttribute("aria-pressed", !cfg.mute);
  cfg.mute ? snd.off() : run && snd.on();
  $("snd").blur();
};
$("snd").setAttribute("aria-pressed", !cfg.mute);
$("stop").onclick = () => {
  $("paused").hidden = true;
  finish();
};
document.addEventListener("visibilitychange", () => document.hidden && pause());
