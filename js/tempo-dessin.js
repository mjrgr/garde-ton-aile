// Exercice 3 : Tempo, le dessin de profil
// Aile vue de côté : la demi-aile proche, caisson par caisson, du sommet (en haut) au bout d'aile (en bas) ; pit = l'aile pique ou cabre un peu
function wingSide(P, th, infl, bk, def, col, hand, pit = 0) {
  const a = th * RAD,
    c = 106,
    R = 188 * (col ? 1 - 0.4 * clamp((th - 32) / 55, 0, 1) : 1) * (1 - 0.22 * clamp((-55 - th) / 35, 0, 1)),
    gd = clamp((-58 - th) / 32, 0, 1) ** 1.5 * 66 + clamp((th - 58) / 36, 0, 1) ** 1.5 * 66, // posée au sol, derrière ou devant
    C = [P[0] + Math.sin(a) * R, P[1] - Math.cos(a) * R + (1 - infl) * 10 + gd],
    b = a + pit * RAD,
    n = [Math.sin(b), -Math.cos(b)],
    tg = [Math.cos(b), Math.sin(b)],
    H = 3 + 16 * infl,
    D = 8 + 38 * infl,
    M = 9;
  const f = (x) => (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4) / 0.1;
  // point de l'aile : x de 0 (bord d'attaque) à 1 (bord de fuite), h vers l'extérieur, j de 0 (sommet) à 1 (bout d'aile)
  const pt = (x, h, j = 0) => {
    let s = (0.5 - x) * c;
    h += 22 * x * (1 - x) * infl + Math.sin(clock * 9 + x * 7 + j * 5) * (1 - infl) * 3;
    if (x > 0.7) h -= bk * ((x - 0.7) / 0.3) ** 1.5 * 15;
    if (def == "cle" && x > 0.5 && x < 0.92)
      h -= Math.sin(((x - 0.5) / 0.42) * Math.PI) * 13 * Math.max(0, 1 - Math.abs(j - 0.2) / 0.5);
    if ((def == "fermee" || col) && x < 0.32) {
      const q = (0.32 - x) / 0.32;
      s -= q * c * 0.2;
      h -= q * q * 30;
    }
    return [C[0] + tg[0] * s + n[0] * h, C[1] + tg[1] * s + n[1] * h];
  };
  // chaque nervure est plus courte et plus basse que la précédente
  const ar = (j) => (D * (1 - Math.cos(j * 1.2))) / 0.6376,
    xm = (x, j) => 0.5 + (x - 0.5) * (1 - 0.4 * j ** 2.4) + 0.07 * j * j,
    up = (x, j) => pt(xm(x, j), H * (1 - 0.55 * j) * f(x) - ar(j), j),
    lo = (x, j) => pt(xm(x, j), -0.22 * H * (1 - 0.55 * j) * f(x) - ar(j), j);
  const xs = (a, b, m = 10) => Array.from({ length: m + 1 }, (_, i) => a + ((b - a) * i) / m),
    path = (q) => q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  const dv = [C[0] - P[0], C[1] - P[1]],
    dl = Math.hypot(dv[0], dv[1]) || 1,
    rz = [P[0] + (dv[0] / dl) * 30, P[1] + (dv[1] / dl) * 30],
    sl = (1 - infl) * 26;
  // élévateurs, puis suspentes : bas gainé de couleur, haut fin et clair, comme dans les vues de dos et de face
  limb("#14141b", 3.4, P, rz);
  limb("#d3122c", 2.6, [P[0] + 2, P[1]], [rz[0] + 2, rz[1]]);
  for (const [x, cl, w] of [
    [0.62, "#1f5a40", 0.6],
    [0.36, "#1f2c4a", 0.6],
    [0.1, "#d8324a", 0.7],
  ]) {
    const main = [],
      mid = [],
      top = [];
    for (const j of [0.13, 0.45, 0.8]) {
      const nd = node(rz, lo(x, j), 0.56);
      main.push([rz, nd, sl]);
      for (const e of [-0.09, 0.09]) {
        const q = node(nd, lo(x, clamp(j + e, 0, 1)), 0.5);
        mid.push([nd, q, sl * 0.3]);
        for (const g of [-0.045, 0.045]) top.push([q, lo(x + g * 0.4, clamp(j + e + g, 0, 1))]);
      }
    }
    stroke(cl, w + 0.4, () => main.forEach((l) => L(...l)));
    ctx.globalAlpha = 0.9;
    stroke("#f1e9d4", 0.65, () => mid.forEach((l) => L(...l)));
    ctx.globalAlpha = 0.75;
    stroke("#f1e9d4", 0.42, () => top.forEach((l) => L(...l)));
    ctx.globalAlpha = 1;
    if (def == "cle" && x == 0.62) {
      const nd = main[0][1];
      ctx.beginPath();
      ctx.arc(nd[0], nd[1], 4.6, 0, 7);
      ctx.fillStyle = "#1c2433";
      ctx.fill();
      stroke("#1c2433", 1.4, () => {
        L(nd, lo(0.74, 0.13));
        L([nd[0] - 8, nd[1] + 3], [nd[0] + 8, nd[1] - 4]);
        L([nd[0] - 5, nd[1] - 7], [nd[0] + 5, nd[1] + 7]);
      });
    }
  }
  const te = lo(0.97, 0.4),
    pl = node(rz, te, 0.5),
    bg = sl * 0.6 + (1 - bk) * 5;
  for (const [cl, w] of [
    ["#0b234866", 3.8],
    ["#ffe45c", 2.2],
  ])
    stroke(cl, w, () => {
      L(hand, rz);
      L(rz, pl, bg);
    });
  ctx.globalAlpha = 0.6;
  stroke("#ffe45c", 0.9, () => {
    for (const j of [0.1, 0.3, 0.5, 0.7, 0.88]) L(pl, lo(0.97, j));
  });
  ctx.globalAlpha = 1;
  // dessous de la demi-aile éloignée, dans l'ombre, qui dépasse sous le bout d'aile
  poly(
    WING[cfg.wing].under,
    ...xs(0, 1).map((x) => lo(x, 0.5)),
    ...xs(1, 0).map((x) => {
      const p = lo(x, 1);
      return [p[0] - n[0] * 8 * infl + tg[0] * 4, p[1] - n[1] * 8 * infl + tg[1] * 4];
    }),
  );
  // dessus : blanc devant, bande noire, rouge derrière, un caisson après l'autre
  for (let i = 0; i < M; i++) {
    const j0 = i / M,
      j1 = (i + 1) / M,
      row = (j, x0 = 0, x1 = 1, m = 10) => xs(x0, x1, m).map((x) => up(x, j));
    for (const [x0, x1, cl] of [
      [0, 0.4, WING[cfg.wing].bands[0]],
      [0.4, 0.56, WING[cfg.wing].bands[1]],
      [0.56, 1, WING[cfg.wing].bands[2]],
    ]) {
      ctx.beginPath();
      path([...row(j0, x0, x1, 5), ...row(j1, x1, x0, 5)]);
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = cl;
      ctx.lineWidth = 0.6;
      ctx.fill();
      ctx.stroke();
    }
    // bombé du caisson : sombre contre les nervures, clair au milieu ; l'aile s'assombrit vers le bout
    poly(`rgba(25,14,50,${(0.05 + 0.2 * j1).toFixed(3)})`, ...row(j0), ...row(j1).reverse());
    {
      const m0 = up(0.5, j0),
        m1 = up(0.5, j1),
        g = ctx.createLinearGradient(m0[0], m0[1], m1[0], m1[1]);
      g.addColorStop(0, "rgba(30,16,60,.2)");
      g.addColorStop(0.3, "rgba(30,16,60,.02)");
      g.addColorStop(0.5, "rgba(255,255,255,.15)");
      g.addColorStop(0.75, "rgba(30,16,60,.03)");
      g.addColorStop(1, "rgba(30,16,60,.24)");
      poly(g, ...row(j0), ...row(j1).reverse());
    }
    // bouche du caisson, sous le bord d'attaque
    stroke("#120c14", 2.4, () => L(up(0.035, mix(j0, j1, 0.24)), up(0.035, mix(j0, j1, 0.76))));
  }
  // bout d'aile, bord d'attaque, bord de fuite
  poly(
    WING[cfg.wing].tip,
    ...xs(0, 1).map((x) => up(x, 1)),
    ...xs(1, 0).map((x) => pt(xm(x, 1), -ar(1) - (2 + 5 * infl) * Math.sin(Math.PI * x), 1)),
  );
  stroke("#b4bccf", 1, () => path(xs(0, 1).map((j) => up(0, j))));
  stroke(WING[cfg.wing].edge, 1.3, () => path(xs(0, 1).map((j) => up(1, j))));
  stroke(WING[cfg.wing].edge, 1, () => path(xs(0, 1, 14).map((x) => up(x, 0))));
}
function drawTempo(d) {
  face = cfg.pos == "face";
  zs = 0;
  fx = 352;
  if (run && !calm) clock += d;
  const dir = face ? -1 : 1,
    Lo = run ? TP.c - TP.u : 0,
    B = run ? TP.b : 0,
    ph = game.phase,
    end = ph == "decide" || ph == "after";
  game.bk = mix(game.bk || 0, B, Math.min(1, d * 14));
  game.ln = mix(game.ln || 0, Lo, Math.min(1, d * 8));
  const g = end && game.def == "vent" ? 0.7 : -(0.2 + 0.45 * clamp(game.W, 0, 2));
  const it =
    ph == "lost" || ph == "ready" || ph == "sol" || (ph == "after" && !game.go && game.th < -35)
      ? 0.18
      : ph == "rise"
        ? clamp((game.th + 100) / 70, 0.18, 1)
        : end
          ? game.def == "vent"
            ? 0.5
            : 1
          : clamp(game.press / 0.9, 0.5, 1);
  game.inf = mix(game.inf ?? 0.18, it, Math.min(1, d * 5));
  if (run) {
    snd.amb(clamp(Math.abs(g), 0, 1), 0.006 + Math.abs(game.om) * 0.0005 + (ph == "lost" ? 0.05 : 0));
    if (ph == "rise" || ph == "hold") {
      const p = clamp(Math.max(Math.abs(game.th) - 10, (game.press - 1.15) * 70) / 40, 0, 1);
      if ((vt -= d) <= 0 && p > 0) {
        vib(Math.round(30 + 50 * p));
        vt = 0.5 - 0.25 * p;
      }
    }
  }
  cv.dataset.a = game.th.toFixed(1);
  cv.dataset.ph = ph;
  cv.dataset.def = game.def; // lus par le test automatique
  const k = Math.min(sw / 400, sh / 500);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, sw, sh);
  ctx.setTransform(dpr * k, 0, 0, dpr * k, (dpr * (sw - 400 * k)) / 2, (dpr * (sh - 500 * k)) / 2);
  ctx.lineCap = "round";
  const zo = sh < 320 ? 1 : 1.22;
  ctx.translate(200, 440);
  ctx.scale(zo, zo);
  ctx.translate(-212, -440);
  scenery(d, Lo, g);
  // après un bon décollage : en face voile le pilote se retourne d'abord, puis il court penché et quitte le sol
  const tf = game.go && ph == "after" ? game.aw - game.wait : 0,
    tu = face ? clamp(tf / 0.55, 0, 1) : 1,
    dE = tf ? (face ? -Math.cos(Math.PI * tu) : 1) : dir,
    dS = dE < 0 ? -1 : 1,
    fc = face && tu < 0.5,
    tr = Math.max(0, tf - (face ? 0.55 : 0)),
    up2 = Math.max(0, tr - 1.05),
    air = clamp(up2 / 0.45, 0, 1),
    stop = ph == "after" && !game.go;
  const x0 = 238 + game.ln * 14 + 30 * tr * tr,
    HY = 390 - 34 * up2 * up2,
    GY = 444,
    phi = (6 + game.ln * 9 + clamp(tr * 14, 0, 16) - air * 10) * RAD,
    cf = Math.cos(phi),
    sf = Math.sin(phi),
    mv = Lo || (tr > 0 && !air);
  if (tr > 0 && run) walk += d * 9;
  const Tp = (x, y) => [x0 + dE * x * cf + y * sf, HY - y * cf + dE * x * sf];
  ctx.globalAlpha = 1 - air * 0.6;
  ctx.fillStyle = `rgba(${SITE[cfg.site].sh},.42)`;
  ctx.beginPath();
  ctx.ellipse(x0, 447, 30 - air * 12, 6 - air * 2, 0, 0, 7);
  ctx.fill();
  ctx.globalAlpha = 1;
  // bras : dos voile, tendus en arrière tant que l'aile est au sol, ils montent avec elle ; les mains descendent au frein (et jusqu'en bas quand on affale)
  const q0 = clamp((game.th + 90) / 85, 0, 1),
    qs = q0 * q0 * (3 - 2 * q0),
    bq = stop ? 1 : game.bk,
    up = fc ? [mix(18, 26, qs), mix(40, 74, qs)] : [mix(-26, 26, qs), mix(36, 75, qs) + Math.sin(qs * Math.PI) * 5],
    dn = [17, 29],
    hl = [mix(up[0], dn[0], bq), mix(up[1], dn[1], bq)],
    hand = Tp(hl[0], hl[1]),
    so = Tp(1, 38),
    eb = fc ? 1 : Math.max(qs, bq),
    el = Tp((1 + hl[0]) / 2 + (fc ? 2 : 7) * eb, (38 + hl[1]) / 2 - 7 * eb);
  const arm = (c1, c2, o) => {
    taper(c1, [so[0] + o, so[1]], [el[0] + o, el[1]], 10.5, 8.4);
    taper(c2, [el[0] + o, el[1]], [hand[0] + o, hand[1]], 8.4, 6.2);
  };
  // jambes : au sol elles marchent ou courent, en l'air elles se replient comme assis
  const leg = (i, c) => {
    const p = walk + i * Math.PI,
      st = mv ? Math.sin(p) : 0.4 * (i ? -1 : 1),
      g0 = [x0 + (tr > 0 ? 15 : 11) * st + game.ln * 3, GY - 3 - (mv ? Math.max(0, Math.cos(p)) * (tr > 0 ? 9 : 5) : 0)],
      s0 = [x0 + dS * (14 + i * 3), HY + 33],
      ft = [mix(g0[0], s0[0], air), mix(g0[1], s0[1], air)],
      kg = [(x0 + g0[0]) / 2 + dS * 5, (HY + g0[1]) / 2 - 1],
      ks = [x0 + dS * (16 + i * 2), HY + 13],
      kn = [mix(kg[0], ks[0], air), mix(kg[1], ks[1], air)];
    taper(c, [x0, HY], kn, 13.5, 10.2);
    taper(c, kn, [ft[0], ft[1] - 3], 10.2, 7.6);
    poly(
      "#6b4a2b",
      [ft[0] - dS * 4.6, ft[1] - 7],
      [ft[0] + dS * 3.6, ft[1] - 7],
      [ft[0] + dS * 10.5, ft[1] + 0.5],
      [ft[0] + dS * 10.5, ft[1] + 3.6],
      [ft[0] - dS * 5.2, ft[1] + 3.6],
    );
    limb("#1d130b", 2.2, [ft[0] - dS * 5.2, ft[1] + 4.7], [ft[0] + dS * 10.5, ft[1] + 4.7]);
  };
  const P0 = Tp(7, 22);
  wingSide(
    P0,
    game.th,
    game.inf,
    bq,
    end ? game.def : "",
    ph == "lost" && game.ld > 0,
    hand,
    ph == "rise" || ph == "hold" ? clamp(game.om * 0.1, -7, 7) - 5 * bq : 0,
  );
  arm("#1b417b", "#173a70", -dS * 3);
  leg(1, "#2a3449");
  // sellette : dossier et protection sous les fesses
  poly("#262c39", Tp(-4, 38), Tp(-13, 34), Tp(-19.5, 17), Tp(-20, -3), Tp(-13, -13), Tp(-2, -10), Tp(-4, 8));
  poly("#3b4456", Tp(-6, 35), Tp(-12, 32), Tp(-16.5, 17), Tp(-17, -2), Tp(-11.5, -9.5), Tp(-6, -7), Tp(-7, 10));
  limb("#ff7a1a", 2.6, Tp(-12, 30), Tp(-17, 8));
  leg(0, "#3a4660");
  // buste : veste, dos plus sombre
  poly("#2a5ba3", Tp(3, 43.5), Tp(8, 40), Tp(10, 29), Tp(8.5, 10), Tp(6.5, -3.5), Tp(-6, -3.5), Tp(-7.5, 18), Tp(-5, 38));
  poly("#1f4a8a", Tp(-5, 38), Tp(-7.5, 18), Tp(-6, -3.5), Tp(-2, -3.5), Tp(-3.5, 18), Tp(-1, 41));
  // sangles d'épaule, ventrale et de cuisse, maillon
  limb("#11141c", 2.6, Tp(-3, 40), P0);
  limb("#11141c", 2.6, Tp(-6, 5), P0);
  limb("#11141c", 2.4, Tp(-5.5, -1), Tp(7, -2.5));
  ctx.beginPath();
  ctx.arc(P0[0], P0[1], 2.8, 0, 7);
  ctx.fillStyle = "#c9d1dc";
  ctx.fill();
  // cou, visage, casque
  limb("#c08560", 6.5, Tp(2, 42), Tp(3.5, 49));
  {
    const h0 = Tp(2.5, 59.5),
      rot = Math.atan2(Tp(1, 0)[1] - Tp(0, 0)[1], Tp(1, 0)[0] - Tp(0, 0)[0]);
    ctx.beginPath();
    ctx.ellipse(h0[0], h0[1], 11.8, 11.2, 0, 0, 7);
    ctx.fillStyle = lg(h0[0], h0[1] - 12, h0[0], h0[1] + 12, "#ffffff", "#dfe6ee", "#aebccd");
    ctx.fill();
    poly("#c08560", Tp(7, 61.5), Tp(14.2, 60.5), Tp(16.8, 55.6), Tp(14.2, 54.4), Tp(14.4, 50.2), Tp(9, 47.4), Tp(5.5, 50.5));
    limb("#1c2433", 3, Tp(10.3, 58.6), Tp(15.2, 58.2));
    limb("#ff7a1a", 2.6, Tp(-6.5, 66.5), Tp(1, 70.3), Tp(8.5, 68.5));
    limb("#2a3345", 1.6, Tp(3, 52), Tp(9, 48.5));
    ctx.beginPath();
    ctx.arc(...Tp(3, 55.5), 2.6, 0, 7);
    ctx.fillStyle = "#2a3345";
    ctx.fill();
  }
  arm("#2c5fa9", "#326ab8", 0);
  // main gantée sur la poignée de frein jaune
  glove(hand[0], hand[1], "#ffe45c", dS, 0.9);
  // jauge : ce que les mains sentiraient dans les freins
  ctx.setTransform(dpr * k, 0, 0, dpr * k, (dpr * (sw - 400 * k)) / 2, (dpr * (sh - 500 * k)) / 2);
  if (cfg.help && (ph == "rise" || ph == "hold")) {
    const lv = clamp(Math.round(game.press * 2.5), 0, 5);
    ctx.font = '700 13px "Barlow Semi Condensed","Arial Narrow",Arial,sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.save();
    if (zo == 1) {
      ctx.translate(70, 165);
      ctx.scale(1.8, 1.8);
      ctx.translate(-200, -66);
    }
    ctx.fillText(
      t("pression : ", "pressure: ") + (lv < 2 ? t("molle", "soft") : lv > 3 ? t("forte", "strong") : t("bonne", "good")),
      200,
      60,
    );
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i < lv ? (lv < 2 ? "#b9cdea" : lv > 3 ? "#ff4f8b" : "#ffe45c") : "#0b234880";
      ctx.fillRect(146 + i * 22, 66, 19, 8);
    }
    ctx.restore();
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
  const l = Math.floor(game.t);
  $("time").textContent = ((l / 60) | 0) + ":" + String(l % 60).padStart(2, "0");
  $("ok").textContent = pct();
  $("bad").textContent = game.early + game.late + game.lost;
}
