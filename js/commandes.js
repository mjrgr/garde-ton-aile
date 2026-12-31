// Boutons, tactile et clavier

const sync = () => {
  held.b = down.br - down.bl;
  held.f = down.fr - down.fl;
  for (const k in down) $(k).classList.toggle("on", !!down[k]);
};
function press(k) {
  if (!run || down[k]) return;
  down[k] = 1;
  sync();
  const s = k[1] == "l" ? -1 : 1;
  k[0] == "f" ? snd.step(s, 0.5) : snd.brake(s);
  (cfg.ex == "reflexe" ? reflex : balance)(k[0], s);
}
function release(k) {
  if (down[k]) {
    down[k] = 0;
    sync();
  }
}
// Tactile : un doigt peut glisser d'un bouton à l'autre, ou en tenir deux à la jonction
const pad = $("pad"),
  fing = new Map(),
  ZONE = { fl: ["fl"], bl: ["bl"], fr: ["fr"], br: ["br"], ml: ["fl", "bl"], mr: ["fr", "br"] };
const under = (e) => {
  const o = new Set();
  for (const k in ZONE) {
    const r = $(k).getBoundingClientRect();
    if (r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 12 && e.clientY <= r.bottom + 12)
      ZONE[k].forEach((x) => o.add(x));
  }
  return o;
};
const touch = (id, set) => {
  const all = () => new Set([...fing.values()].flatMap((x) => [...x])),
    was = all();
  set ? fing.set(id, set) : fing.delete(id);
  const now = all();
  for (const k of ["fl", "fr", "bl", "br"]) {
    if (now.has(k) && !was.has(k)) press(k);
    if (!now.has(k) && was.has(k)) release(k);
  }
  for (const [m, a, b] of [
    ["ml", "fl", "bl"],
    ["mr", "fr", "br"],
  ])
    $(m).classList.toggle("on", !!(down[a] && down[b]));
};
pad.addEventListener("pointerdown", (e) => {
  if (e.button) return;
  e.preventDefault();
  try {
    pad.setPointerCapture(e.pointerId);
  } catch {}
  touch(e.pointerId, under(e));
});
pad.addEventListener("pointermove", (e) => {
  if (fing.has(e.pointerId)) touch(e.pointerId, under(e));
});
for (const x of ["pointerup", "pointercancel", "lostpointercapture"])
  pad.addEventListener(x, (e) => fing.has(e.pointerId) && touch(e.pointerId));
pad.addEventListener("contextmenu", (e) => e.preventDefault());
const keys = { q: "bl", m: "br", p: "br", s: "fl", l: "fr", arrowleft: "fl", arrowright: "fr" };
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const c = e.key.toLowerCase();
  if (c == "escape") return pause();
  if (cfg.ex == "tempo") {
    const m = TK[c];
    if (m && run) {
      e.preventDefault();
      if (game.phase == "decide") {
        if (!e.repeat && m != "b") decide(m == "c" ? 1 : 0);
      } else tpSet(m, 1);
    }
    return;
  }
  const k = keys[c];
  if (k && run) {
    e.preventDefault();
    if (!e.repeat) press(k);
  }
});
addEventListener("keyup", (e) => {
  if (cfg.ex == "tempo") {
    const m = TK[e.key.toLowerCase()];
    if (m) tpSet(m, 0);
    return;
  }
  const k = keys[e.key.toLowerCase()];
  if (k) release(k);
});
addEventListener("blur", letgo);
