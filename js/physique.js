// Physique du jeu : le vent et le mouvement de l'aile dans les trois exercices.
// Ce fichier ne touche jamais à la page : il peut donc être chargé seul par Node et testé sans navigateur
// (voir tests/physique). Les angles sont en degrés, les durées en secondes ; d = durée d'une image.
// L ou lvl = vent choisi : 0 calme, 1 moyen, 2 agité.
const RAD = Math.PI / 180,
  clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
  // tirage au hasard en forme de cloche, centré sur 0
  randn = () => (Math.random() + Math.random() + Math.random() - 1.5) * 2;

// ---------- Vent de côté (Réflexe et Équilibre) ----------
// Une dérive lente, des remous, et des rafales séparées par des accalmies.
// A = état du vent, créé par airNew ; airStep l'avance d'une image et rend le vent du moment (négatif = vers la gauche).
const airNew = () => ({ t: 0, n: 0, p: Math.random() * 6.283, e: null, nx: 1.5 + Math.random() * 2 });
function airStep(A, d, L) {
  A.t += d;
  A.n += (-A.n * d) / 0.8 + [0.25, 0.3, 0.35][L] * Math.sqrt((2 * d) / 0.8) * randn();
  if (A.t > A.nx) {
    A.e = {
      t: A.t,
      a: (Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.random() * 0.8),
      // temps de montée de la rafale : lent par vent calme, sec par vent agité
      u: [0.9, 0.45, 0.14][L] + Math.random() * [0.6, 0.35, 0.16][L],
      l: 0.3 + Math.random() * 0.9,
      dn: [1.6, 1.1, 0.6][L] + Math.random(),
    };
    A.nx = A.t + [5.5, 4, 2.5][L] + Math.random() * [4, 3.5, 2.5][L];
  }
  let g = 0;
  if (A.e) {
    const e = A.e,
      u = A.t - e.t;
    g = e.a * (u < e.u ? u / e.u : u < e.u + e.l ? 1 : Math.max(0, 1 - (u - e.u - e.l) / e.dn));
  }
  return 0.5 * Math.sin(A.t * 0.45 + A.p) + A.n + g;
}

// ---------- Réflexe ----------
// Temps laissé pour réagir avant que l'aile soit au sol, selon le vent
const LIM = [5.6, 4.2, 2.5];

// ---------- Équilibre ----------
// Un pendule à l'envers : l'aile s'écarte toute seule, de plus en plus vite, et le vent la pousse.
// Par vent calme elle part lentement, se calme mieux et les commandes sont douces ; par vent agité elle est vive et les commandes mordent.
const GUST = [9, 14, 30], // force du vent de côté
  DRIFT = [0.65, 0.8, 1.15], // tendance de l'aile à s'écarter toute seule
  DAMP = [1.4, 1.3, 1.1], // frottement qui la calme
  STEP = [30, 38, 52], // effet d'un pas
  BRAKE = [22, 28, 38], // effet d'un frein
  ZONE_OK = 15, // l'aile compte comme « au-dessus » en dessous de cet angle
  ZONE_FALL = 58; // au-delà, elle est tombée
// S = { a : angle de l'aile, v : sa vitesse, fq et bs : pas et frein tels qu'ils agissent vraiment }.
// foot = -1, 0 ou 1 (pas vers la gauche ou la droite) ; brake = de -1 à 1 (frein et son côté) ; wind = poussée du vent.
function balanceStep(S, foot, brake, wind, L, d) {
  // le pas et le frein s'installent progressivement, comme un vrai geste, au lieu d'agir d'un coup
  S.fq = (S.fq || 0) + (foot - (S.fq || 0)) * Math.min(1, d * 7);
  S.bs = (S.bs || 0) + (brake - (S.bs || 0)) * Math.min(1, d * 6);
  S.v += (DRIFT[L] * S.a + wind - STEP[L] * S.fq + BRAKE[L] * S.bs - DAMP[L] * S.v) * d;
  S.a += S.v * d;
}

// ---------- Tempo ----------
// th : angle de l'aile (-90 au sol derrière, 0 au-dessus de la tête, positif devant) ; om : sa vitesse.
// Seuils de l'exercice
const TEMPO = {
  late: 42, // montée : passée devant sans avoir été freinée
  front: 40, // tenue : partie devant
  back: -52, // tenue : retombée derrière
  early: -55, // montée : freinée avant cet angle, c'est trop tôt
  slow: 9, // montée : durée maximale
  posed: [-15, 18], // posée au-dessus de la tête : angle au-delà de -15 et vitesse sous 18
  hold: 10, // durée de la tenue
};
// Vivacité de l'aile pendant la tenue
const tempoSpeed = (lvl) => [0.9, 1 + Math.random() * 0.3, 1.2 + Math.random() * 0.5][lvl];
// Vent d'une tenue : une respiration lente, de petites variations, et quelques rafales ou trous
function tempoWind(lvl) {
  const n = [1, 2, 3][lvl];
  return {
    A: [0.08, 0.15, 0.22][lvl],
    f1: 6.283 / (7 + Math.random() * 3),
    p1: Math.random() * 6.283,
    f2: 6.283 / (2.8 + Math.random() * 1.2),
    p2: Math.random() * 6.283,
    ev: Array.from({ length: n }, (_, i) => ({
      t: 1 + (i * 8) / n + Math.random() * 1.2,
      l: 0.6 + Math.random() * 0.9,
      a: (Math.random() < 0.5 ? -1 : 1) * [0.3, 0.42, 0.55][lvl] * (0.7 + Math.random() * 0.3),
    })),
  };
}
// Avance la montée ou la tenue d'une image. G = état de la partie (phase, th, om, W, wind...),
// Lo = charge (1), décharge (-1) ou rien (0), B = frein tenu (1) ou non (0).
// Un ressort vers l'angle d'équilibre, qui dépend du vent, de la charge et du frein.
function tempoStep(G, d, Lo, B, lvl) {
  // Le vent pendant la tenue : une respiration lente, des petites variations, et quelques rafales ou trous qui arrivent vite et repartent doucement
  const rise = G.phase == "rise";
  let W = 1;
  if (!rise) {
    G.ht += d;
    const w = G.wind,
      x = G.ht;
    G.tn += (-G.tn * d) / 0.6 + w.A * 0.45 * Math.sqrt((2 * d) / 0.6) * randn();
    W += w.A * (0.6 * Math.sin(x * w.f1 + w.p1) + 0.4 * Math.sin(x * w.f2 + w.p2)) + G.tn;
    for (const e of w.ev) {
      const u = x - e.t;
      if (u > 0 && u < e.l + 1.9) W += e.a * (u < 0.5 ? u / 0.5 : u < 0.5 + e.l ? 1 : 1 - (u - 0.5 - e.l) / 1.4);
    }
  }
  const W0 = G.W;
  G.W += (W - G.W) * Math.min(1, d * 4);
  if (d) G.dW += ((G.W - W0) / d - G.dW) * Math.min(1, d * 6);
  G.bh = B ? G.bh + d : 0;
  // Les gestes agissent progressivement : la charge s'installe en une demi-seconde, le frein un peu plus vite
  G.lo += (Lo - G.lo) * Math.min(1, d * 1.6);
  G.bq += (B - G.bq) * Math.min(1, d * 5);
  // Frein gardé trop longtemps pendant la tenue : l'aile décroche et recule
  G.sq += ((rise ? 0 : 34 * clamp((G.bh - 1.1) / 1.2, 0, 1)) - G.sq) * Math.min(1, d * 2.5);
  const v = (G.press = G.W + 0.5 * G.lo),
    th = G.th;
  let acc;
  if (rise) {
    // Une voile au sol prend peu d'air : elle décolle lentement, accélère en se gonflant et arrive lancée. Sans frein, elle dépasse.
    const ve = v + 0.005 * Math.max(0, G.om),
      w0 = [0.7, 0.8, 0.9][lvl],
      eq = 25 + (ve >= 1 ? 60 * (ve - 1) : -110 * (1 - ve)) - 45 * G.bq,
      c = clamp((th + 104) / 46, 0.3, 1);
    acc = w0 * w0 * c * clamp(eq - th, -60, 60) - (0.7 * w0 + G.bq * (G.om > 0 ? 2.2 : 0.9)) * G.om;
  } else {
    // Au-dessus de la tête : plus il y a d'air, plus elle est ferme et vive ; dans un vent mou elle devient lente. Une rafale qui arrive la pousse en avant.
    const w0 = G.sp,
      k = clamp(v, 0.45, 1.6),
      eq = (v >= 1 ? 45 * (v - 1) : -70 * (1 - v) ** 1.2) - 25 * G.bq - G.sq;
    acc = w0 * w0 * k * (eq - th) - (1.1 * w0 * Math.sqrt(k) + G.bq * (G.om > 0 ? 2.2 : 0.9)) * G.om + 26 * G.dW;
  }
  // Passée devant, elle n'est plus tenue par ses suspentes : elle plonge
  if (th > 20) acc += 38 * clamp((th - 20) / 18, 0, 1.5) ** 2;
  G.om += acc * d;
  G.th += G.om * d;
}

// Pour les tests sous Node ; dans le navigateur, « module » n'existe pas et cette ligne ne fait rien
if (typeof module == "object")
  module.exports = {
    RAD,
    clamp,
    randn,
    airNew,
    airStep,
    LIM,
    GUST,
    DRIFT,
    DAMP,
    STEP,
    BRAKE,
    ZONE_OK,
    ZONE_FALL,
    balanceStep,
    TEMPO,
    tempoSpeed,
    tempoWind,
    tempoStep,
  };
