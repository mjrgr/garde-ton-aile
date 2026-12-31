// Canevas : taille, outils de dessin, herbe, étincelles

// ---------- Aile : proportions de la Bolero 8 (36 caissons, allongement à plat 4,8), suspentes A, B, C et freins en cascade ----------
const cv = $("scene"),
  ctx = cv.getContext("2d"),
  N = 36,
  mix = (a, b, t) => a + (b - a) * t;
let sw = 0,
  sh = 0,
  dpr = 1;
const fit = () => {
  const r = $("stage").getBoundingClientRect();
  dpr = Math.min(2, devicePixelRatio || 1);
  sw = r.width;
  sh = r.height;
  cv.width = Math.round(sw * dpr);
  cv.height = Math.round(sh * dpr);
};
const roStage = new ResizeObserver(fit);
roStage.observe($("stage"));
fit();
const bk = { "-1": 0, 1: 0 },
  SH = [200, 336];
const grass = Array.from({ length: 90 }, (_, i) => ({
  x: (((i * 97) % 200) - 100) * 9,
  z: (i * 0.618) % 1,
  k: 0.7 + ((i * 7) % 5) / 6,
}));
const wisps = Array.from({ length: 9 }, (_, i) => ({
  x: i * 170 - 500,
  y: 120 + ((i * 61) % 210),
  l: 50 + ((i * 17) % 50),
}));
function burst(n) {
  if (calm) return;
  for (let i = 0; i < 8 + Math.min(n, 8) * 2; i++) {
    const a = Math.random() * 6.283,
      v = 60 + Math.random() * 120;
    sparks.push({
      x: 200,
      y: 250,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 70,
      l: 1,
      c: ["#ffe45c", "#fff", "#ff4f8b"][i % 3],
    });
  }
}
