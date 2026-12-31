// Pilote, mains gantées, bras
const lg = (x0, y0, x1, y1, ...c) => {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  c.forEach((k, i) => g.addColorStop(i / (c.length - 1), k));
  return g;
};
const shape = (c, d) => {
    ctx.fillStyle = c;
    ctx.fill(new Path2D(d));
  },
  line = (c, w, d) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.stroke(new Path2D(d));
  };
const taper = (c, a, b, wa, wb) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = Math.hypot(dx, dy) || 1,
    nx = -dy / l / 2,
    ny = dx / l / 2;
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(a[0] + nx * wa, a[1] + ny * wa);
  ctx.lineTo(b[0] + nx * wb, b[1] + ny * wb);
  ctx.lineTo(b[0] - nx * wb, b[1] - ny * wb);
  ctx.lineTo(a[0] - nx * wa, a[1] - ny * wa);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(a[0], a[1], wa / 2, 0, 7);
  ctx.arc(b[0], b[1], wb / 2, 0, 7);
  ctx.fill();
};
function pilot(f) {
  const st = Math.sin(walk),
    co = Math.cos(walk),
    lx = f * 7,
    B = 444,
    hy = face ? 380 : 377,
    w0 = face ? 15 : 11;
  ctx.fillStyle = `rgba(${SITE[cfg.site].sh},.42)`;
  ctx.beginPath();
  ctx.ellipse(200, B + 4, face ? 46 : 40, 7, 0, 0, 7);
  ctx.fill();
  for (const s of [-1, 1]) {
    const lift = Math.max(0, s * st) * (face ? 6 : 10),
      sp = s * (w0 + Math.abs(f) * 5 * (s * f > 0 ? 1.3 : 0.2)) + lx * (s * f > 0 ? 1 : 0.3),
      h = [200 + s * 8, hy],
      k = [200 + s * (face ? 15 : 9.5) + lx * 0.4, (face ? 411 : 409) - lift * 0.6],
      ft = [200 + sp, B - 4 - lift],
      c = s < 0 ? "#3a4660" : "#2a3449";
    taper(c, h, k, 15.5, 12);
    taper(c, k, [ft[0], ft[1] - 4], 12, 9);
    limb(s < 0 ? "#53628255" : "#46546f55", 2.6, [h[0] + 2.5, h[1] + 6], [k[0] + 2, k[1]], [ft[0] + 1.5, ft[1] - 8]);
    limb("#1c2433", 1.2, [k[0] - 4, k[1] + 2], [k[0] + 4, k[1] + 1.5]);
    {
      const q = node(h, k, 0.34);
      limb("#11141c", 2.6, [q[0] - 6.5, q[1] - 0.5], [q[0] + 6.5, q[1] + 0.5]);
    }
    ctx.save();
    ctx.translate(ft[0], ft[1]);
    ctx.scale(1.18, 1.18);
    shape("#6b4a2b", `M-6-6H6L${s > 0 ? 9 : 7} 5Q0 8 ${s > 0 ? -7 : -9} 5Z`);
    shape("#1d130b", "M-9 4.500Q0 8 9 4.500V8Q0 11-9 8Z");
    line("#a98455", 1.4, "M-5.500-5H5.500");
    line("#3f2a17", 1.2, "M0-3V4");
    ctx.restore();
  }
  ctx.save();
  ctx.translate(200, 390);
  ctx.rotate((f * 7 + da * 0.05) * RAD);
  ctx.translate(-200, -390 + Math.abs(co) * 1.5 + (face ? 4 : 0));
  // cou, veste
  limb("#c08560", 8, [200, 334], [200, 326]);
  shape(
    lg(176, 0, 224, 0, "#3a74c4", "#2a5ba3", "#1b3f78"),
    "M190 330Q200 335 210 330L222 333Q231 337 230 348L226 362L219 380H181L174 362L170 348Q169 337 178 333Z",
  );
  line("#17386b", 1.6, "M190 331Q200 337 210 331");
  // sellette : assise, protection dorsale, sangles, poche
  shape(
    lg(174, 0, 228, 0, "#333a48", "#262b37", "#171b24"),
    "M178 365Q200 358 222 365L224 379Q223 390 211 392H189Q177 390 176 379Z",
  );
  shape(
    lg(182, 0, 222, 0, "#4b5568", "#363e4e", "#232935"),
    "M186 340Q200 334 214 340Q218 354 219 369Q219 383 200 384Q181 383 181 369Q182 354 186 340Z",
  );
  shape("#ff7a1a", "M186 341Q183 354 183 368L188 376Q187 356 191 339Z");
  shape("#d95c06", "M214 341Q217 354 217 368L212 376Q213 356 209 339Z");
  line("#141821", 1.3, "M190 363Q200 368 210 363");
  line("#c6f04a", 1.5, "M193 348H207M193 352H207");
  line("#8893a8", 1, "M205 363L208 367");
  line("#11141c", 3.4, "M188 341L186 334M212 341L214 334");
  line("#aab4c6", 2.6, "M179 369L177 375M221 369L223 375");
  // casque : penché en arrière quand le pilote regarde son aile
  ctx.translate(200, face ? 318 : 316);
  if (!face) ctx.rotate(da * 0.08 * RAD);
  else {
    ctx.rotate(da * 0.3 * RAD);
    ctx.scale(1.04, 0.94);
  }
  ctx.scale(0.9, 0.9);
  shape(lg(-14, -10, 14, 8, "#ffffff", "#e9eef5", "#aebccd"), "M-14 1C-14-20 14-20 14 1Q14 11 8 14Q0 16-8 14Q-14 11-14 1Z");
  if (face) {
    shape("#1c2536", "M-10-13.500Q0-20 10-13.500Q0-10-10-13.500Z");
    line("#ff7a1a", 2.4, "M-12.500-5Q0-1.500 12.500-5");
    line("#c3cedd", 1.2, "M-7 0Q-8 6-6 11M7 0Q8 6 6 11");
    line("#2a3345", 2.2, "M-9 12Q0 15.500 9 12");
  } else {
    shape("#ff7a1a", "M-3.500-14.300Q0-15 3.500-14.300L2.500 6Q0 7-2.500 6Z");
    line("#c3cedd", 1.2, "M-8-10.500Q-10.500-2-9 7M8-10.500Q10.500-2 9 7");
    line("#2a3345", 2.4, "M-10.500 11Q0 15.500 10.500 11");
  }
  ctx.restore();
}
// main gantée : la poignée de frein garde la couleur du bouton, le poing est dessiné dedans ; s = côté du pouce
function glove(x, y, c, s, k = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  limb("#0b2348", 7, [-8.5, 0.5], [8.5, 0.5]);
  limb(c, 4.6, [-8.5, 0.5], [8.5, 0.5]);
  ctx.beginPath();
  ctx.ellipse(0, 0, 5.8, 5.4, 0, 0, 7);
  ctx.fillStyle = "#262d3d";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-s * 4.2, 2.6, 2.7, 2.1, -s * 0.5, 0, 7);
  ctx.fillStyle = "#39425a";
  ctx.fill();
  stroke("#6b7690", 0.9, () => {
    for (const i of [-2.6, 0, 2.6]) {
      ctx.moveTo(i, -3.8);
      ctx.lineTo(i, -1);
    }
  });
  limb("#0b2348", 4.6, [-3.8, 6.6], [3.8, 6.6]);
  limb(c, 3, [-3.8, 6.6], [3.8, 6.6]);
  ctx.restore();
}
function arms(hands) {
  for (const s of [-1, 1]) {
    const h = hands[s],
      k = bk["h" + s] || 0,
      e = face ? [200 + s * 37, mix(352, 358, k)] : [200 + s * 36, mix(337, 352, k)],
      w = [mix(e[0], h[0], 0.82), mix(e[1], h[1], 0.82)],
      c = s < 0 ? "#326ab8" : "#1f4a8a";
    taper(s < 0 ? "#2c5fa9" : "#1b417b", [200 + s * 22, 342], e, 12.5, 9.6);
    taper(c, e, w, 9.6, 7);
    limb("#12305f", 7, w, [mix(e[0], h[0], 0.87), mix(e[1], h[1], 0.87)]);
    limb("#0b234840", 1.2, [e[0] - 3, e[1] + 2], [e[0] + 3, e[1] + 1]);
    glove(h[0], h[1], s < 0 ? "#ffe45c" : "#ff4f8b", s);
  }
}
