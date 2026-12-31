// État de la partie, règle affichée, messages, écran des réglages
const duo = () => {
  for (const m of ["ml", "mr"]) $(m).hidden = !crossed();
  $("pad").classList.toggle("duo", crossed());
  // Réflexe, freins croisés : le pied et le frein vont du même côté, deux gros boutons suffisent
  $("pad").classList.toggle("solo", crossed() && cfg.ex == "reflexe");
  $("hill").style.display = cfg.pos == "face" ? "" : "none";
  pads();
};
let game = null,
  run = false,
  last = 0,
  da = 0,
  px = 0,
  walk = 0,
  infl = 1,
  clock = 0,
  sparks = [],
  vt = 0,
  zs = 1,
  fx = 46;
const crossed = () => cfg.pos == "face" && cfg.hold == "vol";
const side = (h) => (crossed() ? -h : h); // côté de l'aile (à l'écran) freiné par la main h
const goodHand = (s) => (crossed() ? s : -s); // bonne main si l'aile tombe du côté s
const vers = (s) => (s < 0 ? t("à gauche", "left") : t("à droite", "right"));
const rule = () =>
  cfg.ex == "tempo"
    ? t(
        "Tempo : charge pour la monter, freine quand elle arrive au-dessus, puis relâche. Vent faible : charge. Rafale : décharge et freine.",
        "Tempo: load to bring it up, brake as it comes overhead, then release. Lull: load. Gust: unload and brake.",
      )
    : cfg.pos == "dos"
      ? t(
          "Dos voile : pied du côté où elle part, main opposée, ou les deux.",
          "Forward launch: step to the side it drifts to, brake with the opposite hand, or do both.",
        )
      : crossed()
        ? t(
            "Face voile, freins croisés : pied, main ou les deux, du même côté, celui où elle part. Cette main freine le côté haut.",
            "Reverse launch, crossed brakes: foot, hand or both, on the same side, the one it drifts to. That hand brakes the high side.",
          )
        : t(
            "Face voile : pied du côté où elle part, main opposée qui freine le côté haut, ou les deux.",
            "Reverse launch: step to the side it drifts to, brake the high side with the opposite hand, or do both.",
          );
const again = (e, c) => {
  e.classList.remove(c);
  void e.offsetWidth;
  e.classList.add(c);
};
const say = (t, c = "") => {
  $("msg").textContent = t;
  $("msg").className = c;
  if (c) again($("msg"), "pop");
};
const hint = (...ids) => {
  for (const k in down) $(k).classList.toggle("hint", cfg.help && ids.includes(k));
  for (const m of ["ml", "mr"]) $(m).classList.toggle("hint", cfg.help && ids.some((k) => k[1] == m[1]));
};

const qty = () => ({ equilibre: "reps", tempo: "inf" })[cfg.ex] || "min"; // Équilibre : nombre de fois 10 s ; Réflexe : durée
function form() {
  lang();
  document.documentElement.dataset.site = cfg.site;
  for (const k of ["lang", "ex", "pos", "hold", "lvl", "site", "wing"])
    for (const e of document.getElementsByName(k)) e.checked = e.value == cfg[k];
  for (const k of ["help", "vib"]) $("o" + k).checked = !!cfg[k];
  $("app").classList.toggle("nohelp", !cfg.help);
  {
    const x = cfg.ex,
      e = x != "reflexe";
    $("min").value = cfg[qty()];
    $("lgm").hidden = $("tl").hidden = e;
    $("tu").hidden = !e;
    $("lgr").hidden = x != "equilibre";
    $("lgi").hidden = $("hb2").hidden = x != "tempo";
    $("hb1").hidden = x == "tempo";
  }
  $("holdf").hidden = cfg.pos != "face" || cfg.ex == "tempo";
  $("rule").textContent = rule();
  duo();
}
const setMin = (m) => {
  cfg[qty()] = Math.min(60, Math.max(1, Math.round(+m) || 1));
  form();
  save("aile-cfg", cfg);
};
$("form").addEventListener("change", (e) => {
  if (e.target.id == "min") return setMin(e.target.value);
  if (e.target.name == "tab") return void ($("form").dataset.tab = e.target.value); // changer d'onglet n'est pas un réglage
  cfg[e.target.name] = e.target.type == "checkbox" ? e.target.checked : e.target.value;
  form();
  save("aile-cfg", cfg);
  const v = e.target.id == "ovib" && e.target.checked;
  $("vnote").hidden = !v;
  if (v) {
    let ok;
    try {
      ok = navigator.vibrate(300);
    } catch {
      ok = false;
    }
    if (ok === false) {
      cfg.vib = false;
      save("aile-cfg", cfg);
      form();
    }
    $("vnote").textContent =
      ok === false
        ? t(
            "Ce navigateur ne peut pas faire vibrer le téléphone (c'est le cas de Firefox et de l'iPhone). Sur Android, ouvre le jeu dans Chrome.",
            "This browser cannot make the phone vibrate (Firefox and iPhone cannot). On Android, open the game in Chrome.",
          )
        : t(
            "Le téléphone vient de vibrer. Rien senti ? Réglages Android > Sons et vibrations : active le retour tactile (vibration au toucher), puis coupe l'économie d'énergie et « Ne pas déranger ». Firefox ne vibre pas : prends Chrome.",
            "The phone just vibrated. Felt nothing? Android Settings > Sound and vibration: turn on touch feedback, then turn off battery saver and Do Not Disturb. Firefox does not vibrate: use Chrome.",
          );
  }
});
$("less").onclick = () => setMin(+$("min").value - 1);
$("more").onclick = () => setMin(+$("min").value + 1);
for (const b of document.querySelectorAll("[data-m]")) b.onclick = () => setMin(b.dataset.m);
