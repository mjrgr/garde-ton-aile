// Décor fixe (nuages, arbres, crête des Alpes, sapins)

// ---------- Décor fixe ----------
$("clouds").innerHTML = [
  [-500, 120, 1.2],
  [-230, 60, 0.9],
  [20, 70, 0.8],
  [130, 190, 0.5],
  [470, 150, 1],
  [700, 70, 1.3],
  [980, 130, 0.9],
]
  .map(
    ([x, y, k]) =>
      `<g transform="translate(${x} ${y}) scale(${k})" opacity=".88"><path d="M0 24Q-22 24-20 9Q-16-5 2-2Q10-22 32-16Q46-28 62-12Q84-14 84 6Q96 24 74 24Z"/><path d="M0 24Q-22 24-20 9Q10 20 84 8Q96 24 74 24Z" fill="#b9dcf5"/></g>`,
  )
  .join("");
$("trees").innerHTML = Array.from({ length: 46 }, (_, i) => {
  const x = -900 + i * 49 + ((i * 37) % 23),
    h = 9 + ((i * 13) % 9);
  return `<ellipse cx="${x}" cy="${358 - h / 2}" rx="${8 + ((i * 7) % 8)}" ry="${h / 2 + 3}"/>`;
}).join("");

// Alpes : la crête, la limite de la neige en dents de scie, et le versant à l'ombre de chaque sommet
{
  const R = [
      [-1500, 300],
      [-1100, 250],
      [-900, 285],
      [-700, 230],
      [-560, 270],
      [-430, 215],
      [-330, 262],
      [-230, 205],
      [-150, 250],
      [-60, 180],
      [10, 235],
      [70, 210],
      [150, 255],
      [230, 170],
      [300, 230],
      [360, 200],
      [450, 262],
      [540, 215],
      [640, 270],
      [760, 225],
      [900, 280],
      [1100, 240],
      [1400, 290],
      [1900, 250],
    ],
    P = (p) => p.join(" ");
  $("alpc").setAttribute("d", `M-1500 372L${R.map(P).join("L")}V372Z`);
  $("alpr").setAttribute(
    "d",
    `M-1500 372L${Array.from({ length: 156 }, (_, i) => P([-1500 + i * 22, 250 + ((i * 37) % 17) + (i % 2) * 10])).join("L")}L1900 372Z`,
  );
  $("alps").setAttribute(
    "d",
    R.map((p, i) => {
      const a = R[i - 1],
        b = R[i + 1];
      return a && b && p[1] < a[1] && p[1] < b[1] ? `M${P(p)}L${P(b)}L${p[0] + (b[0] - p[0]) * 0.3} ${b[1] + 30}Z` : "";
    }).join(""),
  );
}
$("pins").innerHTML = Array.from({ length: 40 }, (_, i) => {
  const x = -900 + i * 56 + ((i * 41) % 31),
    k = 0.6 + ((i * 7) % 5) / 6,
    y = i % 3 ? 330 + ((i * 11) % 24) : 276 + ((i * 13) % 22);
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-1.500 0H1.500V-12H-1.500Z" fill="#6b4a2b"/><path d="M-13-9Q-15-19-5-22Q2-29 9-22Q17-18 13-9Q0-5-13-9Z" fill="${i % 2 ? "#466f3c" : "#557f43"}"/></g>`;
}).join("");
