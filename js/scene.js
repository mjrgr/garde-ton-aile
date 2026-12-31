// Manche à air, décor animé, dessin complet de la scène (Réflexe et Équilibre)
function flag(g) {
  // manche à air
  const x = fx,
    y = 300,
    w = clamp(0.35 + Math.abs(g) * 0.65, 0, 1),
    dir = g < 0 ? -1 : 1;
  limb("#e8edf3", 2.6, [x, 374], [x, y]);
  let a = [x, y + 1],
    r = 6;
  for (let i = 0; i < 5; i++) {
    const an = (1 - w) * 1.25 + Math.sin(clock * 7 - i * 0.9) * 0.12,
      b = [a[0] + dir * Math.cos(an) * 8.5, a[1] + Math.sin(an) * 8.5],
      r2 = r - 0.8,
      nx = -Math.sin(an) * dir,
      ny = Math.cos(an);
    poly(
      i % 2 ? "#fff" : "#f4511e",
      [a[0] - nx * r, a[1] - ny * r],
      [b[0] - nx * r2, b[1] - ny * r2],
      [b[0] + nx * r2, b[1] + ny * r2],
      [a[0] + nx * r, a[1] + ny * r],
    );
    a = b;
    r = r2;
  }
}
// herbe, manche à air et filets de vent ; f = déplacement du pilote, g = vent
function scenery(d, f, g) {
  if (run && !calm) {
    const o = Math.sin(walk);
    walk += d * (f ? 10 : face ? 3.5 : 6.5);
    if (o * Math.sin(walk) < 0) snd.step(o > 0 ? 1 : -1, 0.05);
    for (const p of grass) {
      p.z += zs * d * (face ? -0.05 : 0.16) * (0.3 + p.z);
      if (p.z > 1) p.z -= 1;
      if (p.z < 0) p.z += 1;
      p.x -= f * d * 70;
      if (p.x > 900) p.x -= 1800;
      if (p.x < -900) p.x += 1800;
    }
    for (const w of wisps) {
      w.x += d * g * (260 + w.l * 2);
      if (w.x > 1000) w.x -= 1700;
      if (w.x < -700) w.x += 1700;
    }
    $("clouds").setAttribute("transform", `translate(${(clock * 5) % 260} 0)`);
  }
  // herbe qui défile
  const St = SITE[cfg.site];
  for (const c of [0, 1])
    stroke(St.b[1 - c], 1.5, () => {
      for (let i = c; i < grass.length; i += 2 * St.n) {
        const p = grass[i],
          y = 368 + p.z * p.z * 230,
          s = (0.25 + p.z) * p.k,
          x = 200 + p.x * (0.35 + p.z * 0.75),
          b = Math.sin(clock * 3 + p.x) * 2 * s + g * 3 * s;
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4 * s + b, y - 10 * s);
        ctx.moveTo(x, y);
        ctx.lineTo(x + 1 * s + b, y - 13 * s);
        ctx.moveTo(x, y);
        ctx.lineTo(x + 5 * s + b, y - 9 * s);
      }
    });
  flag(g);
  if (!calm) {
    ctx.globalAlpha = clamp(Math.abs(g) * 0.6, 0, 0.5);
    stroke("#fff", 1.6, () => {
      for (const w of wisps) {
        ctx.moveTo(w.x, w.y);
        ctx.quadraticCurveTo(w.x + w.l / 2, w.y - 5 + Math.sin(clock * 2 + w.y) * 4, w.x + w.l, w.y);
      }
    });
    ctx.globalAlpha = 1;
  }
}
function draw(d) {
  if (cfg.ex == "tempo" && game && game.tp) return drawTempo(d);
  zs = 1;
  fx = 46;
  const f = held.f,
    R = cfg.ex == "reflexe";
  face = cfg.pos == "face";
  if (run && !calm) clock += d;
  let ta = game && !game.tp ? game.a : 0,
    ti = 1,
    ra = R ? 5 : 12; // Réflexe : l'aile part et revient progressivement, sans à-coup
  if (game && game.drop > 0) {
    if (run) game.drop -= d;
    ta = game.ds * 80;
    ti = 0.12;
    ra = 5;
  } else if (infl < 0.9) ra = 5;
  const pa = da;
  if (run || !game) {
    da += (ta - da) * Math.min(1, d * ra);
    infl += (ti - infl) * Math.min(1, d * (ti < 1 ? 5 : 3.2));
  }
  px += (f * 18 - px) * Math.min(1, d * 6); // le pilote se déplace pareil dans les deux exercices
  for (const h of [-1, 1]) {
    const on = down[h < 0 ? "bl" : "br"],
      w = side(h);
    bk["h" + h] = mix(bk["h" + h] || 0, on, Math.min(1, d * 9));
    bk[w] = bk["h" + h];
  }
  const q = da * RAD;
  cq = Math.cos(q);
  sq = Math.sin(q);
  fold = clamp((Math.abs(da) - 26) / 28, 0, 1);
  const g = game ? (R ? (game.phase == "fall" ? game.s * 0.8 : game.g || 0) : game.g || 0) : 0.3,
    sp = d ? Math.abs(da - pa) / d : 0;
  flut = calm ? 0 : 0.5 + Math.abs(g) * 0.9 + fold * 2.2 + (1 - infl) * 2;
  if (run) {
    snd.amb(Math.abs(g), 0.006 + sp * 0.0005 + fold * 0.03 + (1 - infl) * 0.05);
    snd.count(game.left);
    // l'aile qui tire se sent dans la main : petites vibrations, plus fortes et plus rapprochées quand elle penche
    if (game.phase != "wait" && !(game.drop > 0)) {
      const p = clamp((Math.abs(da) - 10) / 40, 0, 1);
      if ((vt -= d) <= 0 && p > 0) {
        vib(Math.round(30 + 50 * p));
        vt = 0.5 - 0.25 * p;
      }
    }
  }
  cv.dataset.a = da.toFixed(2); // lu par le test automatique
  const k = Math.min(sw / 400, sh / 500);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, sw, sh);
  ctx.setTransform(dpr * k, 0, 0, dpr * k, (dpr * (sw - 400 * k)) / 2, (dpr * (sh - 500 * k)) / 2);
  ctx.lineCap = "round";
  scenery(d, f, g);
  ctx.translate(px, 0);
  // ombre de l'aile sur l'herbe
  ctx.fillStyle = `rgba(${SITE[cfg.site].sh},.22)`;
  ctx.beginPath();
  ctx.ellipse(200 - 40 + sq * 150, 460, 110 * (0.5 + 0.5 * infl), 9, 0, 0, 7);
  ctx.fill();
  const hands = {};
  for (const h of [-1, 1])
    hands[h] = [
      200 + h * mix(face ? 45 : 41, face ? 42 : 33, bk["h" + h]),
      mix(face ? 322 : 308, 376, bk["h" + h]) + (calm ? 0 : Math.sin(clock * 2 + h) * 1.2),
    ];
  if (face || infl < 0.5) {
    canopy();
    lines();
  } else {
    lines();
    canopy();
  }
  if (face) {
    brakes(hands);
    arms(hands);
    pilot(f);
  } else {
    pilot(f);
    brakes(hands);
    arms(hands);
  }
  for (const p of sparks) {
    p.l -= d * 1.3;
    p.x += p.vx * d;
    p.y += p.vy * d;
    p.vy += 190 * d;
    ctx.globalAlpha = Math.max(0, p.l);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.2, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  sparks = sparks.filter((p) => p.l > 0);
  if (game) {
    const l = game.left == Infinity ? Math.floor(game.t) : Math.ceil(Math.max(0, game.left));
    $("time").textContent = ((l / 60) | 0) + ":" + String(l % 60).padStart(2, "0");
    $("ok").textContent = pct();
    $("bad").textContent = game.wrong ?? 0;
  }
}
