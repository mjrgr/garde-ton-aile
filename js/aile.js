// Aile vue de dos ou de face : forme, suspentes, freins, voile
// point de l'aile : u = envergure (-1 à 1), t = corde (0 bord d'attaque, 1 bord de fuite)
let face, cq, sq, fold, flut;
function wp(u, t, drop = 0) {
  const f = u * 1.14,
    au = Math.abs(u),
    c = 1 - 0.5 * au ** 2.6,
    H = 0.16 + 0.84 * infl,
    far = 1 - t,
    s = u < 0 ? -1 : 1;
  let x = 163 * Math.sin(f) * (0.62 + 0.38 * infl),
    y = -(73 + 163 * Math.cos(f)) * H;
  y -= (face ? 52 : 44) * c * (0.45 + 0.55 * infl) * far ** 0.82;
  x *= 1 - 0.07 * far;
  const bump = au > 0.12 ? Math.sin(Math.PI * clamp((au - 0.12) / 0.95, 0, 1)) : 0;
  y += bk[s] * bump * 19 * t ** 3;
  if (fold && s == Math.sign(da)) {
    const e = clamp((au - 0.45) / 0.55, 0, 1);
    x *= 1 - 0.3 * fold * e;
    y += fold * e * 34;
  }
  y += Math.sin(clock * 10 + u * 13) * flut * (0.3 + t * 1.3) + (1 - infl) * Math.sin(u * 31 + t * 4) * 7 + drop;
  return [SH[0] + x * cq - y * sq, SH[1] + x * sq + y * cq + (1 - infl) * 52];
}
const node = (r, p, k) => [mix(r[0], p[0], k), mix(r[1], p[1], k)],
  avg = (a) => [a.reduce((s, p) => s + p[0], 0) / a.length, a.reduce((s, p) => s + p[1], 0) / a.length];
const L = (a, b, g = 0) => {
  ctx.moveTo(a[0], a[1]);
  g ? ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + g, b[0], b[1]) : ctx.lineTo(b[0], b[1]);
};
const stroke = (c, w, fn) => {
  ctx.beginPath();
  fn();
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.stroke();
};
const poly = (c, ...p) => {
  ctx.beginPath();
  p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
  ctx.closePath();
  ctx.fillStyle = c;
  ctx.fill();
};
const limb = (c, w, ...p) => {
  ctx.lineCap = ctx.lineJoin = "round";
  stroke(c, w, () => p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))));
};
const mail = (s, r) =>
  face
    ? [SH[0] + s * (19 + r * 2.4) + sq * 62, SH[1] - 78 - r * 1.5]
    : [SH[0] + s * (20 + r * 2.2) + sq * 24, SH[1] - 26 - r * 1.5];
function lines() {
  // élévateurs, croisés quand le pilote s'est retourné
  // vus de derrière un pilote retourné, ils se croisent au-dessus de sa tête
  if (face)
    for (const s of [-1, 1]) {
      const p = [
        [SH[0] - s * 15, SH[1] + 8],
        [SH[0] - s * 11 + sq * 25, SH[1] - 32],
      ];
      [
        [2, "#14141b", 4],
        [1, "#3a3f4d", 3.4],
        [0, s < 0 ? "#ff5a36" : "#d3122c", 3.6],
      ].forEach(([r, c, w]) => limb(c, w, ...p, mail(s, r)));
    }
  else
    for (const s of [-1, 1]) {
      const b = [SH[0] + s * 13, SH[1] + 14];
      limb("#1a1a22", 3.4, b, mail(s, 2));
      limb("#1a1a22", 3, b, mail(s, 1));
      limb("#d3122c", 3, b, mail(s, 0));
    }
  const slack = (s) => (1 - infl) * 40 + (Math.sign(da) == s ? fold * 16 : 0),
    bt = (r) => (face ? [0.13, 0.4, 0.68][r] : 1);
  const U = face ? "#4b5368" : "#f1e9d4";
  for (const [r, c, w] of [
    [2, "#1f5a40", 0.6],
    [1, "#1f2c4a", 0.6],
    [0, "#d8324a", 0.7],
  ]) {
    const main = [],
      mid = [],
      top = [];
    for (const s of [-1, 1])
      for (let m = 0; m < 3; m++) {
        const T4 = [0, 1, 2, 3].map((i) => wp(s * (0.05 + (m * 4 + i + r * 0.3) * 0.078), bt(r), face ? 0 : -r * 1.5)),
          M = mail(s, r),
          n = node(M, avg(T4), 0.6),
          g = slack(s);
        main.push([M, n, g]);
        for (const h of [0, 2]) {
          const q = node(n, avg([T4[h], T4[h + 1]]), 0.55);
          mid.push([n, q, g * 0.3]);
          top.push([q, T4[h]], [q, T4[h + 1]]);
        }
      }
    stroke(c, w + 0.4, () => main.forEach((l) => L(...l)));
    ctx.globalAlpha = 0.9;
    stroke(U, 0.65, () => mid.forEach((l) => L(...l)));
    ctx.globalAlpha = 0.75;
    stroke(U, 0.42, () => top.forEach((l) => L(...l)));
    ctx.globalAlpha = 1;
  }
}
function brakes(hands) {
  for (const h of [-1, 1]) {
    const w = side(h),
      c = h < 0 ? "#ffe45c" : "#ff4f8b",
      ring = mail(w, 3.2),
      E = [0.3, 0.46, 0.62, 0.78, 0.93].map((u) => wp(w * u, 1)),
      n = node(ring, avg(E), 0.62),
      g = (1 - bk[w]) * 7 + (1 - infl) * 30;
    stroke("#0b234866", 3.8, () => {
      L(hands[h], ring);
      L(ring, n, g);
    });
    stroke(c, 2.2, () => {
      L(hands[h], ring);
      L(ring, n, g);
    });
    ctx.globalAlpha = 0.6;
    stroke(c, 0.9, () => E.forEach((e) => L(n, e)));
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(ring[0], ring[1], 2.6, 0, 7);
    ctx.fillStyle = "#dfe6ee";
    ctx.fill();
  }
}
// Voile vue de dos (son dessus) ou de face (son dessous) : mêmes couleurs dans les deux vues,
// blanc devant, bande noire, rouge derrière. Chaque caisson est un panneau bombé :
// sombre contre ses deux nervures, clair au milieu, sans bord net.
function canopy() {
  const rowAt = (t) => Array.from({ length: N + 1 }, (_, i) => wp(-1 + (2 * i) / N, t)),
    wing = WING[cfg.wing],
    colours = wing.bands,
    rows = [0, 0.4, 0.56, 1].map(rowAt),
    lead = rows[0], // bord d'attaque
    trail = rows[3], // bord de fuite
    trace = (pts) => pts.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))),
    bulge = (o, z, k) => [(o[0] + z[0]) / 2 + sq * k, (o[1] + z[1]) / 2 - cq * k];
  // les trois bandes de couleur, caisson par caisson ; le bord d'attaque et le bord de fuite sont festonnés
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < N; i++) {
      const a = rows[r][i],
        b = rows[r][i + 1],
        p = rows[r + 1][i + 1],
        q = rows[r + 1][i];
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.quadraticCurveTo(...bulge(a, b, r == 0 ? 5.2 : 0), ...b);
      ctx.lineTo(...p);
      ctx.quadraticCurveTo(...bulge(p, q, r == 2 ? -4 : 0), ...q);
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = colours[r];
      ctx.lineWidth = 0.6;
      ctx.fill();
      ctx.stroke();
    }
  // bombé de chaque caisson, et côté gauche de la voile un peu plus sombre (la lumière vient de la droite)
  for (let i = 0; i < N; i++) {
    const a = lead[i],
      b = lead[i + 1],
      p = trail[i + 1],
      q = trail[i],
      u = ((i + 0.5) / N) * 2 - 1,
      m0 = node(a, q, 0.5),
      m1 = node(b, p, 0.5),
      g = ctx.createLinearGradient(m0[0], m0[1], m1[0], m1[1]);
    g.addColorStop(0, "rgba(30,16,60,.24)");
    g.addColorStop(0.28, "rgba(30,16,60,.03)");
    g.addColorStop(0.52, `rgba(255,255,255,${face ? 0.07 : 0.17})`);
    g.addColorStop(0.76, "rgba(30,16,60,.03)");
    g.addColorStop(1, "rgba(30,16,60,.24)");
    poly(`rgba(25,14,50,${((face ? 0.1 : 0.04) + (0.22 * (1 - Math.sin(u * 1.14))) / 2).toFixed(3)})`, a, b, p, q);
    poly(g, a, b, p, q);
  }
  if (face) {
    // vue de face : une bouche sombre par caisson, juste sous le bord d'attaque (pas aux bouts d'aile, qui sont fermés)
    const m0 = rowAt(0.03),
      m1 = rowAt(0.1);
    ctx.lineJoin = "round";
    for (let i = 0; i < N; i++) {
      if (Math.abs(((i + 0.5) / N) * 2 - 1) > 0.82) continue;
      const A = node(m0[i], m0[i + 1], 0.2),
        B = node(m0[i], m0[i + 1], 0.8),
        C2 = node(m1[i], m1[i + 1], 0.8),
        D = node(m1[i], m1[i + 1], 0.2);
      ctx.beginPath();
      trace([A, B, C2, D]);
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = "#1d1622";
      ctx.lineWidth = 1.3;
      ctx.fill();
      ctx.stroke();
      poly("rgba(150,160,200,.28)", node(A, D, 0.6), node(B, C2, 0.6), C2, D);
    }
  }
  // reflet d'ensemble, contours, bouts d'aile
  {
    const o = [...lead, ...trail.slice().reverse()],
      xs = o.map((p) => p[0]),
      ys = o.map((p) => p[1]);
    ctx.beginPath();
    trace(o);
    ctx.closePath();
    ctx.fillStyle = lg(
      Math.max(...xs),
      Math.min(...ys),
      Math.min(...xs),
      Math.max(...ys),
      "rgba(255,255,255,.2)",
      "rgba(255,255,255,0)",
      "rgba(8,10,50,.2)",
    );
    ctx.fill();
  }
  stroke("#b4bccf", 1, () => trace(lead));
  stroke(wing.edge, 1.3, () => trace(trail));
  for (const s of [-1, 1]) poly(wing.tip, wp(s, 0), wp(s, 1), wp(s * 0.985, 0.75, 13 * infl), wp(s * 0.985, 0.3, 11 * infl));
}
