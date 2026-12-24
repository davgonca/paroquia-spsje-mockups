/* As figuras do painel, pincelada a pincelada. Coordenadas de 0 a 100 num quadrado.
   p: pontos por onde passa o pincel; l: largura; seco: quanto falha a tinta; forca: quanta tinta leva;
   pontas: largura no início e no fim (de 0 a 1); solto: quanto as cerdas se afastam. final: largura da imagem guardada */
const arco = (cx, cy, rx, ry, de, ate, n = 7) => Array.from({ length: n }, (_, i) => {
  const a = ((de + ((ate - de) * i) / (n - 1)) * Math.PI) / 180;
  return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});
const raio = (cx, cy, de, ate, graus, torce = 0) => {
  const a = (graus * Math.PI) / 180;
  const b = ((graus + torce) * Math.PI) / 180;
  return [[cx + Math.cos(a) * de, cy + Math.sin(a) * de], [cx + Math.cos((a + b) / 2) * (de + ate) / 2, cy + Math.sin((a + b) / 2) * (de + ate) / 2], [cx + Math.cos(b) * ate, cy + Math.sin(b) * ate]];
};
const varios = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();

/* O remoinho largo que atravessa o painel da igreja, por baixo de cada figura */
const remoinho = (cx, cy, r, { cor = 'nevoa', gira = 0, forca = 0.5 } = {}) => [
  { p: arco(cx, cy, r, r * 0.94, 150 + gira, 330 + gira), l: 13, cor, seco: 0.75, forca },
  { p: arco(cx, cy, r * 0.86, r * 0.86, -20 + gira, 120 + gira), l: 11, cor, seco: 0.8, forca: forca * 0.9 },
  { p: arco(cx + 2, cy + 1, r * 1.12, r * 1.05, 200 + gira, 300 + gira), l: 6, cor: 'agua', seco: 0.85, forca: forca * 0.9 },
  { p: arco(cx, cy, r * 0.7, r * 0.72, 100 + gira, 215 + gira), l: 7, cor: 'palha', seco: 0.8, forca: forca * 0.95 }
];

const vela = (x, topo, base, l) => [
  { p: [[x, topo], [x + 0.3, base]], l, cor: 'nevoa', seco: 0.15, forca: 0.75, pontas: [1, 1], solto: 0 },
  { p: [[x - l * 0.42, topo + 0.5], [x - l * 0.45, base]], l: l * 0.3, cor: 'cobalto', seco: 0.3, forca: 0.9, pontas: [0.7, 0.8], solto: 0 },
  { p: [[x + l * 0.46, topo + 1], [x + l * 0.46, base]], l: l * 0.16, cor: 'cobalto', seco: 0.4, forca: 0.8, solto: 0 },
  { p: arco(x, topo + 0.3, l * 0.5, l * 0.16, 180, 360), l: l * 0.14, cor: 'noite', forca: 0.8, solto: 0 },
  { p: [[x, topo], [x + 0.4, topo - 3.2]], l: 0.9, cor: 'noite', seco: 0.1, forca: 1, solto: 0 }
];

/* Chama pintada, para as velas que não têm a chama solta por cima */
const chamaPintada = (x, y, t = 1) => [
  { p: [[x, y], [x - 2.6 * t, y - 4 * t], [x - 0.6 * t, y - 8.4 * t], [x + 0.8 * t, y - 12.5 * t]], l: 3.6 * t, cor: 'mel', seco: 0.1, forca: 1, pontas: [0.6, 0.05], solto: 0 },
  { p: [[x, y], [x + 2.7 * t, y - 3.8 * t], [x + 2 * t, y - 7.6 * t], [x + 0.8 * t, y - 12.3 * t]], l: 3.2 * t, cor: 'mel', seco: 0.1, forca: 1, pontas: [0.6, 0.05], solto: 0 },
  { p: [[x, y - 0.6 * t], [x, y - 4 * t], [x + 0.6 * t, y - 9 * t]], l: 3 * t, cor: 'palha', seco: 0.05, forca: 1, pontas: [0.8, 0.05], solto: 0 }
];

/* Espiga de trigo, da base à ponta */
const espiga = (x, y, xp, yp, lado) => {
  const eixo = (t) => [x + (xp - x) * t + lado * 5 * Math.sin(t * Math.PI), y + (yp - y) * t];
  return [
    { p: [eixo(0), eixo(0.35), eixo(0.7), eixo(1)], l: 1.5, cor: 'mel', seco: 0.1, forca: 1, solto: 0 },
    ...varios(7, (i) => { const [a, b] = eixo(0.46 + i * 0.085); return [
      { p: [[a, b], [a - 2.6, b - 2.6], [a - 2.4, b - 6.4]], l: 2.9, cor: i % 2 ? 'mel' : 'palha', seco: 0.15, forca: 1, pontas: [0.5, 0.1], solto: 0 },
      { p: [[a, b], [a + 2.6, b - 2.6], [a + 2.4, b - 6.4]], l: 2.9, cor: i % 2 ? 'palha' : 'mel', seco: 0.15, forca: 1, pontas: [0.5, 0.1], solto: 0 }]; }),
    { p: [eixo(1), [eixo(1)[0], eixo(1)[1] - 6.5]], l: 2.8, cor: 'mel', seco: 0.15, forca: 1, pontas: [0.7, 0.1], solto: 0 }
  ];
};

/* Uma chave de pé, com a argola em baixo e o palhetão em cima, rodada em volta do ponto onde as duas se cruzam */
const chave = (graus, cor, sombra, espelho) => {
  const a = (graus * Math.PI) / 180;
  const em = ([x, y]) => [50 + (x * espelho) * Math.cos(a) - y * Math.sin(a), 52 + (x * espelho) * Math.sin(a) + y * Math.cos(a)];
  const linha = (p, l, c, resto = {}) => ({ p: p.map(em), l, cor: c, seco: 0.2, forca: 1, pontas: [0.9, 0.9], solto: 0, ...resto });
  return [
    linha([[0, 26], [0, 0], [0, -37]], 5.4, cor),
    linha([[-2.4, 25], [-2.4, 0], [-2.4, -37]], 1.3, sombra, { seco: 0.3 }),
    linha(arco(0, 34, 8.6, 8.6, -90, 268, 13), 5, cor),
    linha(arco(0, 34, 11, 11, 80, 290, 10), 1.3, sombra, { seco: 0.3 }),
    linha([[-4.6, 23], [4.6, 23]], 2.8, sombra),
    linha([[1, -34.5], [14, -34.5]], 4.6, cor), linha([[1, -25.5], [14, -25.5]], 4.6, cor),
    linha([[13, -37], [13, -31.5]], 3.4, cor), linha([[13, -28.4], [13, -23]], 3.4, cor),
    linha([[3, -30], [8, -30]], 3, cor),
    linha([[2, -21.8], [15.4, -21.8]], 1.2, sombra, { seco: 0.3 })
  ];
};

export const FIGURAS = {
  /* ---------- As figuras grandes, uma por tempo litúrgico ---------- */
  advento: { lado: 900, traços: [
    ...remoinho(50, 44, 42),
    ...vela(26, 40, 74, 8), ...vela(42, 33, 78, 8), ...vela(58, 33, 78, 8), ...vela(74, 40, 74, 8),
    { p: arco(50, 75, 37, 12, 175, 372, 9), l: 9, cor: 'cobalto', seco: 0.5, forca: 0.8 },
    { p: arco(50, 76, 38, 13, -8, 188, 9), l: 11, cor: 'noite', seco: 0.35, forca: 0.95 },
    ...varios(26, (i) => { const a = -10 + i * 7.9; const [[x, y]] = [arco(50, 76, 38, 13, a, a + 1, 2)[0]]; const d = i % 2 ? 1 : -1; return [{ p: [[x, y], [x + 3.2 + (i % 3), y - d * 4.5], [x + 7 + (i % 4), y - d * 8]], l: 2.2, cor: i % 4 === 0 ? 'salva' : 'cobalto', seco: 0.4, forca: 0.95 }]; }),
    ...varios(7, (i) => { const [[x, y]] = [arco(50, 77, 36, 12, 8 + i * 27, 9 + i * 27, 2)[0]]; return [{ p: arco(x, y, 1.6, 1.6, 0, 330, 6), l: 2.2, cor: 'mel', seco: 0.1, forca: 1, solto: 0 }]; })
  ] },
  natal: { lado: 900, traços: [
    ...remoinho(50, 52, 44, { gira: 20 }),
    { p: [[10, 92], [8, 62], [24, 38], [47, 32]], l: 13, cor: 'cobalto', seco: 0.55, forca: 0.8 },
    { p: [[14, 94], [14, 68], [27, 47], [44, 40]], l: 5, cor: 'noite', seco: 0.45, forca: 0.95 },
    { p: [[91, 92], [93, 64], [78, 40], [58, 33]], l: 12, cor: 'cobalto', seco: 0.6, forca: 0.75 },
    { p: [[87, 94], [87, 70], [75, 49], [60, 41]], l: 4.5, cor: 'noite', seco: 0.5, forca: 0.95 },
    { p: [[52, 26], [58, 42], [55, 58]], l: 7, cor: 'palha', seco: 0.7, forca: 0.6 },
    { p: [[48, 26], [46, 44], [49, 60]], l: 5, cor: 'palha', seco: 0.75, forca: 0.6 },
    ...varios(8, (i) => [{ p: raio(50, 19, 2.2, i % 2 ? 9 : 16.5, i * 45 - 90), l: i % 2 ? 2.6 : 4, cor: i % 2 ? 'cobalto' : 'mel', seco: 0.15, forca: 1, pontas: [1, 0.05], solto: 0 }]),
    { p: [[27, 71], [40, 77], [60, 77], [74, 70]], l: 7, cor: 'noite', seco: 0.25, forca: 0.95 },
    { p: [[34, 76], [58, 94]], l: 4, cor: 'noite', seco: 0.3, forca: 0.95 },
    { p: [[66, 76], [42, 94]], l: 4, cor: 'cobalto', seco: 0.3, forca: 0.95 },
    ...varios(13, (i) => [{ p: [[29 + i * 3.4, 73], [27 + i * 3.7, 66 - (i % 3) * 2], [24 + i * 4.2, 60 + (i % 4) * 2]], l: 1.6, cor: 'mel', seco: 0.3, forca: 0.95 }]),
    { p: [[37, 67], [50, 63.5], [66, 67]], l: 6.5, cor: 'nevoa', seco: 0.2, forca: 0.95 },
    { p: [[37, 69], [51, 66.5], [67, 69]], l: 1.8, cor: 'cobalto', seco: 0.3, forca: 0.9 },
    { p: arco(37.5, 62, 3.4, 3.4, 0, 350, 9), l: 2, cor: 'cobalto', seco: 0.15, forca: 0.95, solto: 0 },
    { p: arco(37, 61, 7, 7, 130, 400, 9), l: 2, cor: 'mel', seco: 0.2, forca: 1, solto: 0 }
  ] },
  comum: { lado: 900, traços: [
    ...remoinho(50, 46, 43, { gira: -15 }),
    { p: arco(74, 25, 9, 9, -60, 285, 10), l: 6, cor: 'mel', seco: 0.4, forca: 0.9 },
    { p: arco(74, 25, 4, 4, 0, 340, 8), l: 5, cor: 'palha', seco: 0.3, forca: 0.9 },
    { p: [[47, 15], [48, 40], [48, 66]], l: 2.6, cor: 'noite', seco: 0.15, forca: 1, pontas: [0.7, 0.9], solto: 0 },
    { p: [[36, 23.5], [48, 22.5], [60, 23.5]], l: 2.4, cor: 'noite', seco: 0.15, forca: 1, solto: 0 },
    { p: [[45, 27], [28, 42], [22, 59]], l: 9, cor: 'cobalto', seco: 0.6, forca: 0.75 },
    { p: [[46, 30], [36, 45], [31, 61]], l: 9, cor: 'agua', seco: 0.6, forca: 0.75 },
    { p: [[46, 32], [43, 47], [42, 61]], l: 6, cor: 'nevoa', seco: 0.4, forca: 0.9 },
    { p: [[45, 25], [27, 40], [19, 61], [44, 62]], l: 2, cor: 'noite', seco: 0.35, forca: 0.95 },
    { p: [[51, 28], [62, 42], [66, 60], [51, 61]], l: 2, cor: 'noite', seco: 0.35, forca: 0.95 },
    { p: [[52, 32], [58, 46], [58, 59]], l: 7, cor: 'palha', seco: 0.55, forca: 0.8 },
    { p: [[13, 64], [28, 73], [50, 76], [70, 73], [87, 61]], l: 9, cor: 'noite', seco: 0.25, forca: 1 },
    { p: [[16, 62], [32, 69], [50, 71], [68, 69], [85, 59]], l: 3, cor: 'mel', seco: 0.4, forca: 0.95 },
    { p: [[4, 80], [18, 76], [32, 82], [46, 78], [60, 83], [76, 77], [96, 81]], l: 6, cor: 'cobalto', seco: 0.5, forca: 0.85 },
    { p: [[2, 88], [16, 84], [30, 90], [46, 85], [62, 91], [80, 85], [98, 90]], l: 6, cor: 'agua', seco: 0.55, forca: 0.85 },
    { p: [[8, 95], [26, 92], [44, 97], [64, 93], [90, 97]], l: 5, cor: 'cobalto', seco: 0.6, forca: 0.7 },
    { p: [[62, 88], [70, 83.5], [80, 87.5], [86, 92]], l: 2, cor: 'noite', seco: 0.1, forca: 1, solto: 0 },
    { p: [[62, 88], [70, 92], [80, 88.5], [86, 83.5]], l: 2, cor: 'noite', seco: 0.1, forca: 1, solto: 0 }
  ] },
  quaresma: { lado: 900, traços: [
    ...remoinho(50, 46, 42, { gira: 60 }),
    { p: [[2, 88], [24, 74], [46, 70], [70, 74], [98, 86]], l: 12, cor: 'palha', seco: 0.6, forca: 0.8 },
    { p: [[4, 95], [30, 82], [56, 79], [96, 93]], l: 9, cor: 'mel', seco: 0.65, forca: 0.75 },
    { p: [[10, 90], [34, 77], [52, 75], [74, 78], [92, 88]], l: 3, cor: 'cobalto', seco: 0.6, forca: 0.85 },
    { p: [[51, 7], [50, 40], [50, 80]], l: 8.5, cor: 'noite', seco: 0.3, forca: 1, pontas: [0.9, 0.8], solto: 0.1 },
    { p: [[22, 30], [50, 28], [80, 30]], l: 8, cor: 'noite', seco: 0.35, forca: 1, pontas: [0.8, 0.8], solto: 0.1 },
    { p: [[54, 10], [54, 42], [54, 74]], l: 2, cor: 'agua', seco: 0.5, forca: 0.9 },
    { p: arco(50, 30, 14, 12, -30, 330, 12), l: 2, cor: 'mel', seco: 0.25, forca: 1 },
    { p: arco(50, 30, 12, 13.5, 100, 440, 12), l: 1.7, cor: 'cobalto', seco: 0.25, forca: 1 },
    { p: arco(50, 30, 15.5, 11, 40, 360, 12), l: 1.5, cor: 'noite', seco: 0.3, forca: 1 },
    ...varios(14, (i) => [{ p: raio(50, 30, 12.5, 19 + (i % 3), i * 25.7, 14), l: 1.3, cor: i % 3 ? 'noite' : 'mel', seco: 0.1, forca: 1, pontas: [1, 0.05], solto: 0 }]),
    { p: [[52, 36], [68, 48], [70, 64], [62, 72]], l: 6, cor: 'nevoa', seco: 0.5, forca: 0.85 },
    { p: [[48, 36], [33, 50], [31, 62]], l: 5, cor: 'nevoa', seco: 0.55, forca: 0.8 }
  ] },
  ramos: { lado: 900, traços: [
    ...remoinho(52, 48, 43, { gira: 100 }),
    ...varios(17, (i) => {
      const t = i / 16; const x = 22 + 50 * t - 9 * Math.sin(t * Math.PI); const y = 92 - 78 * t;
      const c = 32 * Math.sin((0.16 + t * 0.8) * Math.PI) + 5;
      return [
        { p: [[x, y], [x - c * 0.45, y - c * 0.32], [x - c * 0.9, y - c * 0.28 + 4]], l: 3.6, cor: i % 3 ? 'cobalto' : 'noite', seco: 0.35, forca: 0.95, pontas: [0.4, 0.05] },
        { p: [[x, y], [x + c * 0.5, y - c * 0.2], [x + c * 0.95, y + c * 0.06]], l: 3.6, cor: i % 4 === 1 ? 'salva' : (i % 3 === 2 ? 'agua' : 'cobalto'), seco: 0.4, forca: 0.95, pontas: [0.4, 0.05] }
      ];
    }),
    { p: [[20, 97], [26, 70], [40, 42], [72, 12]], l: 3, cor: 'mel', seco: 0.15, forca: 1 },
    { p: [[78, 58], [78, 94]], l: 4, cor: 'mel', seco: 0.3, forca: 1, solto: 0 },
    { p: [[66, 69], [90, 69]], l: 3.8, cor: 'mel', seco: 0.3, forca: 1, solto: 0 }
  ] },
  pascoa: { lado: 900, traços: [
    ...varios(22, (i) => [{ p: raio(50, 22, 11 + (i % 2) * 3, 40 + (i % 3) * 6, i * 16.4 + 4, 9), l: i % 2 ? 4 : 6, cor: ['palha', 'nevoa', 'mel', 'agua'][i % 4], seco: 0.7, forca: 0.7, pontas: [0.4, 0.3] }]),
    { p: arco(50, 24, 15, 15, 0, 350, 12), l: 3, cor: 'mel', seco: 0.5, forca: 0.8 },
    { p: [[50, 31], [50, 60], [50, 96]], l: 23, cor: 'nevoa', seco: 0.05, forca: 0.95, pontas: [1, 1], solto: 0 },
    { p: [[39.5, 32], [39, 62], [39.5, 96]], l: 4, cor: 'noite', seco: 0.25, forca: 1, pontas: [0.8, 0.8], solto: 0 },
    { p: [[60.5, 32], [61, 62], [60.5, 96]], l: 2.4, cor: 'cobalto', seco: 0.3, forca: 1, solto: 0 },
    { p: arco(50, 32, 11, 3, 0, 350, 12), l: 1.8, cor: 'noite', seco: 0.2, forca: 1, solto: 0 },
    { p: [[50, 31], [50.4, 25]], l: 1.4, cor: 'noite', seco: 0, forca: 1, solto: 0 },
    { p: [[50, 49], [50, 79]], l: 4, cor: 'mel', seco: 0.2, forca: 1, pontas: [0.8, 0.7], solto: 0 },
    { p: [[42.5, 60], [57.5, 60]], l: 3.6, cor: 'mel', seco: 0.2, forca: 1, pontas: [0.8, 0.7], solto: 0 },
    { p: [[45.5, 46.5], [50, 37], [54.5, 46.5]], l: 1.7, cor: 'noite', seco: 0.05, forca: 1, solto: 0 },
    { p: [[47.4, 43.4], [52.6, 43.4]], l: 1.3, cor: 'noite', seco: 0, forca: 1, solto: 0 },
    { p: [[45, 91], [48.4, 91], [45.4, 86], [50, 81.8], [54.6, 86], [51.6, 91], [55, 91]], l: 1.7, cor: 'noite', seco: 0.05, forca: 1, solto: 0 },
    { p: [[2, 91], [14, 85], [26, 92], [38, 88]], l: 7, cor: 'cobalto', seco: 0.5, forca: 0.85 },
    { p: [[98, 89], [86, 85], [74, 92], [62, 88]], l: 7, cor: 'cobalto', seco: 0.5, forca: 0.85 },
    { p: [[4, 98], [18, 94], [34, 98]], l: 5, cor: 'agua', seco: 0.5, forca: 0.8 },
    { p: [[96, 97], [82, 94], [66, 98]], l: 5, cor: 'agua', seco: 0.5, forca: 0.8 }
  ] },
  pentecostes: { lado: 900, traços: [
    ...remoinho(50, 46, 43, { gira: 40 }),
    ...varios(9, (i) => [{ p: [[46 - i * 0.6, 38 + i], [30 - i * 2.4, 24 + i * 3.2], [8 + i * 2.2, 20 + i * 5]], l: 4.6, cor: ['noite', 'cobalto', 'agua'][i % 3], seco: 0.45, forca: 0.9, pontas: [0.6, 0.05] }]),
    ...varios(9, (i) => [{ p: [[54 + i * 0.6, 38 + i], [70 + i * 2.4, 24 + i * 3.2], [92 - i * 2.2, 20 + i * 5]], l: 4.6, cor: ['noite', 'cobalto', 'agua'][i % 3], seco: 0.45, forca: 0.9, pontas: [0.6, 0.05] }]),
    ...varios(5, (i) => [{ p: [[50, 26], [44 + i * 3, 17], [38 + i * 6, 6 + Math.abs(i - 2) * 2]], l: 4, cor: i % 2 ? 'cobalto' : 'agua', seco: 0.4, forca: 0.85, pontas: [0.5, 0.1] }]),
    { p: [[50, 22], [50, 38], [50, 54]], l: 13, cor: 'nevoa', seco: 0.15, forca: 1, pontas: [0.4, 0.4], solto: 0 },
    { p: [[45, 24], [43.5, 40], [47, 55]], l: 2, cor: 'noite', seco: 0.25, forca: 1 },
    { p: [[55, 24], [56.5, 40], [53, 55]], l: 2, cor: 'noite', seco: 0.25, forca: 1 },
    { p: arco(50, 57, 4.4, 4.6, -80, 270, 10), l: 2, cor: 'noite', seco: 0.1, forca: 1, solto: 0 },
    { p: [[48.6, 61.5], [50, 66], [51.4, 61.5]], l: 1.8, cor: 'mel', seco: 0, forca: 1, solto: 0 },
    ...varios(7, (i) => { const x = 14 + i * 12; const y = 94 - Math.sin((i / 6) * Math.PI) * 10; return [
      { p: [[x, y], [x - 4, y - 7], [x + 1, y - 17]], l: 4.6, cor: 'mel', seco: 0.25, forca: 0.95, pontas: [0.7, 0.05], solto: 0 },
      { p: [[x, y], [x + 4, y - 6], [x + 1, y - 16]], l: 3.6, cor: 'palha', seco: 0.25, forca: 0.95, pontas: [0.7, 0.05], solto: 0 },
      { p: [[x - 2.6, y - 0.6], [x - 5, y - 7], [x + 1, y - 18]], l: 1.2, cor: 'noite', seco: 0.2, forca: 0.9, solto: 0 }]; })
  ] },

  /* ---------- As festas com pintura própria ---------- */
  'sao-joao': { lado: 900, traços: [
    ...remoinho(50, 44, 42, { gira: -40 }),
    /* A cruz de cana que João leva na mão */
    { p: [[27, 90], [23, 50], [20, 8]], l: 2.6, cor: 'mel', seco: 0.2, forca: 1, solto: 0 },
    { p: [[12, 20.5], [30, 18.5]], l: 2.4, cor: 'mel', seco: 0.2, forca: 1, solto: 0 },
    /* A concha: sete gomos com a beira recortada, a charneira em baixo e três gotas a cair */
    ...varios(7, (i) => {
      const g = 204 + i * 22;
      const beira = (graus, r) => arco(58, 50, 28 * r, 33 * r, g + graus, g + graus + 1, 2)[0];
      const [x, y] = beira(0, 1.1);
      return [
        { p: [[58 + (i - 3) * 1.6, 49], [(58 + x) / 2 + (i - 3) * 0.6, (50 + y) / 2], [x, y]], l: 12.6, cor: ['agua', 'cobalto'][i % 2], seco: 0.2, forca: 0.9, pontas: [0.16, 1], solto: 0 },
        { p: [beira(-11, 1), beira(-9, 1.09), beira(-4.5, 1.15), beira(0, 1.17), beira(4.5, 1.15), beira(9, 1.09), beira(11, 1)], l: 2.2, cor: 'noite', seco: 0.1, forca: 1, pontas: [0.8, 0.8], solto: 0 }];
    }),
    ...varios(8, (i) => { const g = 193 + i * 22; const [[x, y]] = arco(58, 50, 28, 33, g, g + 1, 2); return [{ p: [[58 + (i - 3.5) * 2.2, 48], [(58 + x) / 2 + (i - 3.5) * 0.6, (50 + y) / 2], [x, y]], l: 1.2, cor: 'noite', seco: 0.2, forca: 1, pontas: [0.4, 1], solto: 0 }]; }),
    { p: [[43, 54.5], [50, 50.5], [58, 49], [66, 50.5], [73, 54.5]], l: 5, cor: 'mel', seco: 0.15, forca: 1, pontas: [0.6, 0.6], solto: 0 },
    ...[[47, 59], [58, 62], [69, 59]].flatMap(([x, y]) => [
      { p: [[x, y], [x - 0.4, y + 6], [x, y + 11]], l: 6, cor: 'nevoa', seco: 0.05, forca: 1, pontas: [0.05, 1], solto: 0 },
      { p: [[x, y - 1], [x - 3.4, y + 8], [x, y + 13], [x + 3.4, y + 8], [x, y - 1]], l: 1.4, cor: 'cobalto', seco: 0.15, forca: 1, solto: 0 }]),
    /* O Jordão */
    { p: [[4, 82], [18, 78], [32, 84], [46, 79], [60, 84], [76, 78], [96, 83]], l: 6, cor: 'cobalto', seco: 0.5, forca: 0.9 },
    { p: [[2, 89], [16, 85], [30, 91], [46, 86], [62, 92], [80, 86], [98, 91]], l: 6, cor: 'agua', seco: 0.55, forca: 0.9 },
    { p: [[8, 96], [26, 93], [44, 98], [64, 94], [90, 98]], l: 5, cor: 'noite', seco: 0.6, forca: 0.75 }
  ] },
  'sao-pedro': { lado: 900, traços: [
    ...remoinho(50, 46, 43, { gira: 25 }),
    /* A rede, presa por boias */
    ...varios(8, (i) => [{ p: [[4 + i * 8, 70 + Math.sin(i / 7 * Math.PI) * 6], [16 + i * 9, 84], [30 + i * 10, 97]], l: 1.2, cor: 'agua', seco: 0.3, forca: 1, solto: 0 }]),
    ...varios(8, (i) => [{ p: [[96 - i * 8, 70 + Math.sin(i / 7 * Math.PI) * 6], [84 - i * 9, 84], [70 - i * 10, 97]], l: 1.2, cor: 'agua', seco: 0.3, forca: 1, solto: 0 }]),
    { p: [[3, 69], [24, 76], [50, 78.5], [76, 76], [97, 69]], l: 2.2, cor: 'noite', seco: 0.2, forca: 1, solto: 0 },
    ...varios(7, (i) => { const x = 8 + i * 14; const y = 78.4 - ((x - 50) ** 2) / 236; return [{ p: arco(x, y, 1.5, 1.5, 0, 340, 7), l: 2.8, cor: 'mel', seco: 0.05, forca: 1, solto: 0 }]; }),
    ...chave(-42, 'agua', 'noite', -1),
    ...chave(42, 'mel', 'noite', 1)
  ] },
  'nossa-senhora': { lado: 900, traços: [
    ...remoinho(50, 48, 43, { gira: 70 }),
    ...varios(8, (i) => [{ p: raio(50, 17, 2, i % 2 ? 7.5 : 14, i * 45 - 90), l: i % 2 ? 2.4 : 3.8, cor: i % 2 ? 'cobalto' : 'mel', seco: 0.15, forca: 1, pontas: [1, 0.05], solto: 0 }]),
    { p: [[50, 97], [48.5, 80], [50, 60]], l: 3, cor: 'cobalto', seco: 0.15, forca: 1, solto: 0 },
    { p: [[49, 88], [32, 84], [18, 68]], l: 7, cor: 'cobalto', seco: 0.3, forca: 1, pontas: [0.3, 0.05] },
    { p: [[49, 92], [68, 86], [83, 71]], l: 7, cor: 'noite', seco: 0.3, forca: 1, pontas: [0.3, 0.05] },
    /* Os botões */
    { p: [[49, 78], [37, 68], [30, 54]], l: 1.8, cor: 'cobalto', seco: 0.15, forca: 1, solto: 0 },
    { p: [[30, 55], [26, 47], [28, 37]], l: 7, cor: 'nevoa', seco: 0.1, forca: 1, pontas: [0.6, 0.1], solto: 0 },
    { p: [[30, 55], [25, 47], [28, 36]], l: 1.4, cor: 'noite', seco: 0.2, forca: 1, solto: 0 }, { p: [[31, 55], [32, 46], [28, 36]], l: 1.4, cor: 'cobalto', seco: 0.2, forca: 1, solto: 0 },
    { p: [[50, 74], [62, 66], [71, 54]], l: 1.8, cor: 'cobalto', seco: 0.15, forca: 1, solto: 0 },
    { p: [[71, 55], [75, 47], [74, 37]], l: 7, cor: 'nevoa', seco: 0.1, forca: 1, pontas: [0.6, 0.1], solto: 0 },
    { p: [[71, 55], [76.4, 47], [74, 36]], l: 1.4, cor: 'noite', seco: 0.2, forca: 1, solto: 0 }, { p: [[70, 55], [70, 46], [74, 36]], l: 1.4, cor: 'cobalto', seco: 0.2, forca: 1, solto: 0 },
    /* A flor aberta, com as pétalas a dobrar para fora */
    ...[[-1, 27, 47, 52], [1, 73, 47, 52], [-1, 34, 32, 38], [1, 66, 32, 38]].flatMap(([lado, x, topo, y], i) => [
      { p: [[50, 65], [50 + lado * 8, 54], [50 + lado * (i > 1 ? 10 : 15), topo + 2], [x, y]], l: 8.6, cor: i > 1 ? 'nevoa' : 'agua', seco: 0.15, forca: 1, pontas: [0.4, 0.05], solto: 0 },
      { p: [[50, 65], [50 + lado * 8.6, 55], [50 + lado * (i > 1 ? 11 : 16), topo + 3], [x, y]], l: 1.3, cor: 'noite', seco: 0.2, forca: 1, solto: 0 },
      { p: [[50 + lado * 2, 60], [50 + lado * (i > 1 ? 6 : 10), topo + 8], [50 + lado * (i > 1 ? 9 : 17), topo - 1.6], [x, y]], l: 1.2, cor: 'cobalto', seco: 0.3, forca: 1, solto: 0 }]),
    { p: [[50, 65], [49.6, 50], [50, 34]], l: 10, cor: 'nevoa', seco: 0.1, forca: 1, pontas: [0.4, 0.05], solto: 0 },
    { p: [[49, 64], [44.6, 50], [50, 33]], l: 1.4, cor: 'cobalto', seco: 0.2, forca: 1, solto: 0 }, { p: [[51, 64], [55.4, 50], [50, 33]], l: 1.4, cor: 'cobalto', seco: 0.2, forca: 1, solto: 0 },
    ...[41, 46, 54, 59].flatMap((x) => [
      { p: [[50, 62], [(50 + x) / 2, 54], [x, 47]], l: 1.1, cor: 'mel', seco: 0, forca: 1, solto: 0 },
      { p: [[x - 1.6, 46.6], [x + 1.6, 45.6]], l: 2, cor: 'mel', seco: 0, forca: 1, solto: 0 }])
  ] },
  'corpo-de-deus': { lado: 900, traços: [
    ...remoinho(50, 48, 43, { gira: 130 }),
    ...varios(20, (i) => [{ p: raio(50, 28, 17, i % 2 ? 22 : 26.5, i * 18, 4), l: i % 2 ? 2 : 3, cor: i % 2 ? 'palha' : 'mel', seco: 0.35, forca: 0.95, pontas: [1, 0.1], solto: 0 }]),
    ...espiga(27, 95, 14, 44, -1), ...espiga(34, 97, 27, 58, -1),
    ...espiga(73, 95, 86, 44, 1), ...espiga(66, 97, 73, 58, 1),
    { p: arco(50, 28, 7, 7, 60, 424, 14), l: 15, cor: 'nevoa', seco: 0, forca: 1, pontas: [1, 1], solto: 0 },
    { p: arco(50, 28, 14.4, 14.4, 60, 424, 18), l: 2, cor: 'noite', seco: 0.05, forca: 1, solto: 0 },
    { p: [[50, 19], [50, 37]], l: 2.6, cor: 'mel', seco: 0.15, forca: 1, solto: 0 }, { p: [[41.5, 26.5], [58.5, 26.5]], l: 2.6, cor: 'mel', seco: 0.15, forca: 1, solto: 0 },
    { p: [[31.5, 48], [34, 60], [50, 68], [66, 60], [68.5, 48]], l: 9, cor: 'cobalto', seco: 0.25, forca: 1, solto: 0.1 },
    { p: [[36, 51], [50, 60], [64, 51]], l: 12, cor: 'cobalto', seco: 0.45, forca: 0.9 },
    { p: [[40, 52], [50, 57], [60, 52]], l: 5, cor: 'agua', seco: 0.5, forca: 0.8 },
    { p: arco(50, 47, 20, 3.4, 0, 356, 16), l: 2.4, cor: 'noite', seco: 0.15, forca: 1, solto: 0 },
    { p: [[50, 67], [50, 88]], l: 5, cor: 'noite', seco: 0.15, forca: 1, solto: 0 },
    { p: arco(50, 76, 3.4, 2.6, 0, 340, 9), l: 4, cor: 'mel', seco: 0.1, forca: 1, solto: 0 },
    { p: [[34, 93], [50, 88], [66, 93]], l: 6, cor: 'noite', seco: 0.2, forca: 1, solto: 0 }
  ] },
  'santos-e-defuntos': { lado: 900, traços: [
    ...remoinho(50, 42, 42, { gira: 10 }),
    ...[[62, 24, 9], [31, 36, 9], [83, 47, 8], [14, 54, 7], [46.5, 51, 8]].map(([x, y, r]) => ({ p: arco(x, y - 7, r, r, 0, 350, 11), l: 6, cor: 'palha', seco: 0.75, forca: 0.6 })),
    ...vela(31, 41, 88, 8.6), ...vela(62, 29, 86, 9), ...vela(14, 59, 88, 7.4), ...vela(83, 52, 88, 8), ...vela(46.5, 56, 90, 8),
    ...chamaPintada(31.4, 38.6), ...chamaPintada(62.4, 26.6, 1.1), ...chamaPintada(14.4, 56.6, 0.85), ...chamaPintada(83.4, 49.6, 0.95), ...chamaPintada(46.9, 53.6, 0.9),
    { p: [[3, 92], [28, 87], [52, 89], [76, 87], [97, 92]], l: 6, cor: 'cobalto', seco: 0.5, forca: 0.85 },
    /* Crisântemos, as flores que se levam ao cemitério */
    ...[[10, 90, 7], [28, 93, 8], [50, 92, 9], [72, 93, 8], [90, 90, 7]].flatMap(([x, y, r], k) => [
      ...varios(14, (i) => [{ p: raio(x, y, 1, r * (i % 2 ? 0.75 : 1), i * 25.7 + k * 9, 12), l: 2.3, cor: k % 2 ? (i % 2 ? 'agua' : 'nevoa') : (i % 2 ? 'mel' : 'palha'), seco: 0.15, forca: 1, pontas: [0.4, 0.8], solto: 0 }]),
      { p: arco(x, y, 1.2, 1.2, 0, 340, 7), l: 2.2, cor: k % 2 ? 'noite' : 'cobalto', seco: 0.05, forca: 1, solto: 0 }])
  ] },

  /* ---------- Os azulejos pequenos, um por tema ---------- */
  calice: { lado: 1800, altura: 900, final: 640, traços: [
    { p: arco(76, 24, 20, 20, 150, 330), l: 6, cor: 'nevoa', seco: 0.7, forca: 0.6 },
    { p: arco(76, 25, 21, 19, -10, 130), l: 5, cor: 'palha', seco: 0.75, forca: 0.6 },
    ...varios(9, (i) => [{ p: raio(76, 12.5, 7.6, 11.5 + (i % 2) * 2.4, 180 + i * 22.5), l: 1.2, cor: 'mel', seco: 0.2, forca: 1, pontas: [1, 0.1], solto: 0 }]),
    { p: arco(76, 12.5, 3, 3, 0, 350, 9), l: 5.6, cor: 'nevoa', seco: 0.05, forca: 1, solto: 0 },
    { p: arco(76, 12.5, 5.8, 5.8, 0, 355, 11), l: 1, cor: 'noite', seco: 0.2, forca: 1, solto: 0 },
    { p: [[76, 9.4], [76, 15.6]], l: 0.9, cor: 'mel', forca: 1, seco: 0, solto: 0 }, { p: [[73, 12.4], [79, 12.4]], l: 0.9, cor: 'mel', forca: 1, seco: 0, solto: 0 },
    { p: [[66.5, 22.5], [68, 30], [76, 33.5], [84, 30], [85.5, 22.5]], l: 4.6, cor: 'cobalto', seco: 0.25, forca: 1, solto: 0.1 },
    { p: [[70, 24], [76, 28], [82, 24]], l: 6, cor: 'cobalto', seco: 0.5, forca: 0.8 },
    { p: [[65.5, 21.5], [76, 23], [86.5, 21.5]], l: 1.5, cor: 'noite', seco: 0.1, forca: 1, solto: 0 },
    { p: [[76, 33], [76, 43]], l: 2.8, cor: 'noite', seco: 0.15, forca: 1, solto: 0 },
    { p: arco(76, 37.4, 1.8, 1.4, 0, 340, 8), l: 2, cor: 'mel', forca: 1, seco: 0.1, solto: 0 },
    { p: [[67, 45.4], [76, 43], [85, 45.4]], l: 3, cor: 'noite', seco: 0.2, forca: 1, solto: 0 }
  ] },
  livro: { lado: 960, altura: 768, final: 320, traços: [
    ...remoinho(50, 40, 33, { gira: 30, forca: 0.45 }),
    ...varios(7, (i) => [{ p: raio(50, 31, 8, 20 + (i % 2) * 5, 198 + i * 24), l: 2.6, cor: 'mel', seco: 0.3, forca: 0.95, pontas: [0.8, 0.1], solto: 0 }]),
    { p: [[49, 40], [36, 32], [15, 36]], l: 4, cor: 'noite', seco: 0.2, forca: 1, solto: 0.1 },
    { p: [[51, 40], [64, 32], [85, 36]], l: 4, cor: 'noite', seco: 0.2, forca: 1, solto: 0.1 },
    { p: [[15, 35], [14, 60]], l: 3.6, cor: 'noite', seco: 0.25, forca: 1, solto: 0 },
    { p: [[85, 35], [86, 60]], l: 3.6, cor: 'noite', seco: 0.25, forca: 1, solto: 0 },
    { p: [[49, 67], [35, 58], [13, 61]], l: 5.4, cor: 'cobalto', seco: 0.3, forca: 1, solto: 0.1 },
    { p: [[51, 67], [65, 58], [87, 61]], l: 5.4, cor: 'cobalto', seco: 0.3, forca: 1, solto: 0.1 },
    { p: [[50, 39], [50, 68]], l: 3, cor: 'noite', seco: 0.15, forca: 1, solto: 0 },
    ...varios(3, (i) => [
      { p: [[44, 44.5 + i * 5.4], [33, 40 + i * 5.4], [21, 41.6 + i * 5.4]], l: 1.7, cor: 'agua', seco: 0.4, forca: 0.95 },
      { p: [[56, 44.5 + i * 5.4], [67, 40 + i * 5.4], [79, 41.6 + i * 5.4]], l: 1.7, cor: 'agua', seco: 0.4, forca: 0.95 }])
  ] },
  santo: { lado: 960, altura: 768, final: 320, traços: [
    { p: arco(50, 33, 24, 24, 100, 440, 14), l: 6, cor: 'mel', seco: 0.4, forca: 0.95 },
    { p: arco(50, 33, 17.5, 17.5, -40, 280, 12), l: 3, cor: 'palha', seco: 0.5, forca: 0.8 },
    { p: [[50, 74], [49, 56], [50, 40]], l: 2.4, cor: 'cobalto', seco: 0.15, forca: 1, solto: 0 },
    { p: [[50, 62], [38, 58], [30, 48]], l: 4.4, cor: 'cobalto', seco: 0.3, forca: 1, pontas: [0.3, 0.05] },
    { p: [[50, 67], [62, 61], [70, 50]], l: 4.4, cor: 'noite', seco: 0.3, forca: 1, pontas: [0.3, 0.05] },
    { p: [[50, 42], [40, 34], [31, 31]], l: 7.4, cor: 'agua', seco: 0.2, forca: 1, pontas: [0.5, 0.05], solto: 0.1 },
    { p: [[50, 42], [60, 34], [69, 31]], l: 7.4, cor: 'agua', seco: 0.2, forca: 1, pontas: [0.5, 0.05], solto: 0.1 },
    { p: [[50, 43], [44, 29], [40, 19]], l: 7, cor: 'nevoa', seco: 0.15, forca: 1, pontas: [0.5, 0.05], solto: 0.1 },
    { p: [[50, 43], [56, 29], [60, 19]], l: 7, cor: 'nevoa', seco: 0.15, forca: 1, pontas: [0.5, 0.05], solto: 0.1 },
    { p: [[50, 44], [49.5, 28], [50, 14]], l: 8.6, cor: 'cobalto', seco: 0.3, forca: 1, pontas: [0.5, 0.05], solto: 0.1 },
    ...[[40, 19], [60, 19], [31, 31], [69, 31]].map(([x, y]) => ({ p: [[50, 43], [(50 + x) / 2 + (x > 50 ? 2.6 : -2.6), (43 + y) / 2 - 2], [x, y]], l: 1.2, cor: 'noite', seco: 0.2, forca: 1, solto: 0 })),
    ...[46, 50, 54].map((x) => ({ p: [[50, 42], [x, 33], [x + (x - 50) * 0.4, 25]], l: 1.2, cor: 'mel', seco: 0, forca: 1, solto: 0 }))
  ] },
  vela: { lado: 960, altura: 768, final: 320, traços: [
    { p: arco(50, 30, 22, 22, 0, 350, 12), l: 9, cor: 'palha', seco: 0.75, forca: 0.55 },
    { p: arco(50, 32, 30, 27, 140, 320), l: 7, cor: 'nevoa', seco: 0.75, forca: 0.5 },
    ...vela(50, 40, 70, 13),
    { p: arco(50, 71, 18, 5, 0, 355, 12), l: 4, cor: 'noite', seco: 0.2, forca: 1, solto: 0 },
    { p: arco(71, 69, 5, 4.5, -90, 160, 8), l: 2, cor: 'noite', seco: 0.15, forca: 1, solto: 0 }
  ] },
  roda: { lado: 960, altura: 768, final: 320, traços: [
    ...varios(12, (i) => [{ p: arco(50, 38, 24, 24, i * 30 - 88, i * 30 - 64, 4), l: 9, cor: ['cobalto', 'cobalto', 'mel', 'agua', 'agua', 'noite', 'noite', 'palha', 'palha', 'mel', 'cobalto', 'agua'][i], seco: 0.3, forca: 1, pontas: [1, 0.9], solto: 0.05 }]),
    { p: arco(50, 38, 30.5, 30.5, 0, 356, 16), l: 1.7, cor: 'noite', seco: 0.25, forca: 1, solto: 0 },
    { p: arco(50, 38, 17.5, 17.5, 40, 396, 14), l: 1.5, cor: 'noite', seco: 0.25, forca: 1, solto: 0 },
    { p: [[50, 27], [50, 49]], l: 3.2, cor: 'noite', seco: 0.15, forca: 1, solto: 0 },
    { p: [[41.5, 34.6], [58.5, 34.6]], l: 3.2, cor: 'noite', seco: 0.15, forca: 1, solto: 0 }
  ] },
  sino: { lado: 960, altura: 768, final: 320, traços: [
    { p: arco(50, 38, 34, 28, 150, 215, 5), l: 3, cor: 'agua', seco: 0.4, forca: 0.9 }, { p: arco(50, 38, 41, 34, 155, 210, 5), l: 2.6, cor: 'nevoa', seco: 0.4, forca: 0.95 },
    { p: arco(50, 38, 34, 28, 30, -35, 5), l: 3, cor: 'agua', seco: 0.4, forca: 0.9 }, { p: arco(50, 38, 41, 34, 25, -30, 5), l: 2.6, cor: 'nevoa', seco: 0.4, forca: 0.95 },
    { p: [[49, 15], [39, 24], [36, 44], [27, 57]], l: 8, cor: 'noite', seco: 0.3, forca: 1, solto: 0.1 },
    { p: [[51, 15], [61, 24], [64, 44], [73, 57]], l: 8, cor: 'noite', seco: 0.3, forca: 1, solto: 0.1 },
    { p: [[45, 21], [43, 40], [36, 55]], l: 8, cor: 'cobalto', seco: 0.4, forca: 0.95 },
    { p: [[51, 18], [51, 38], [51, 56]], l: 10, cor: 'agua', seco: 0.4, forca: 0.9 },
    { p: [[56, 21], [58, 40], [64, 55]], l: 7, cor: 'cobalto', seco: 0.4, forca: 0.95 },
    { p: [[22, 58], [50, 62], [78, 58]], l: 5, cor: 'mel', seco: 0.2, forca: 1, solto: 0 },
    { p: arco(50, 67, 2.6, 2.6, 0, 340, 8), l: 4.4, cor: 'mel', seco: 0.05, forca: 1, solto: 0 },
    { p: arco(50, 11, 3.6, 3.6, 100, 440, 9), l: 2, cor: 'noite', seco: 0.1, forca: 1, solto: 0 }
  ] },
  coracao: { lado: 960, altura: 768, final: 320, traços: [
    { p: [[50, 66], [27, 48], [23, 31], [34, 21], [46, 25], [50, 34]], l: 9, cor: 'cobalto', seco: 0.3, forca: 1, solto: 0.1 },
    { p: [[50, 66], [73, 48], [77, 31], [66, 21], [54, 25], [50, 34]], l: 9, cor: 'noite', seco: 0.3, forca: 1, solto: 0.1 },
    { p: [[49, 57], [36, 44], [35, 33], [43, 32]], l: 8, cor: 'agua', seco: 0.5, forca: 0.85 },
    { p: [[52, 57], [64, 44], [65, 34], [58, 32]], l: 7, cor: 'palha', seco: 0.5, forca: 0.9 },
    { p: [[50, 22], [46, 14], [50, 7]], l: 4, cor: 'mel', seco: 0.15, forca: 1, pontas: [0.9, 0.1], solto: 0 },
    { p: [[51, 22], [56, 15], [54, 10]], l: 3, cor: 'mel', seco: 0.15, forca: 1, pontas: [0.9, 0.1], solto: 0 }
  ] },
  concha: { lado: 960, altura: 768, final: 320, traços: [
    ...varios(9, (i) => { const a = 205 + i * 16.25; const [x, y] = arco(50, 57, 32, 41, a, a + 1, 2)[0]; return [{ p: [[50 + (i - 4) * 0.9, 57], [(50 + x) / 2, (57 + y) / 2 - 1], [x, y]], l: 7.4, cor: ['cobalto', 'agua', 'noite'][i % 3], seco: 0.35, forca: 1, pontas: [0.3, 1], solto: 0.05 }]; }),
    { p: arco(50, 57, 34, 43, 200, 340, 10), l: 2.2, cor: 'mel', seco: 0.25, forca: 1, solto: 0 },
    { p: [[39, 60], [50, 57.5], [61, 60]], l: 4.6, cor: 'noite', seco: 0.15, forca: 1, solto: 0 },
    ...[[36, 66], [50, 65], [64, 66]].map(([x, y]) => ({ p: [[x, y], [x - 0.6, y + 4], [x, y + 8.6]], l: 3.6, cor: 'agua', seco: 0.05, forca: 1, pontas: [0.1, 0.9], solto: 0 }))
  ] },
  peixes: { lado: 960, altura: 768, final: 320, traços: [
    ...remoinho(50, 40, 34, { gira: 80, forca: 0.4 }),
    ...[[50, 20, 'cobalto'], [42, 40, 'noite'], [55, 60, 'cobalto']].flatMap(([x, y, cor], i) => { const s = i === 1 ? -1 : 1; return [
      { p: [[x - 20 * s, y], [x, y - 1], [x + 12 * s, y]], l: 7, cor: ['nevoa', 'palha', 'agua'][i], seco: 0.3, forca: 1, pontas: [0.2, 0.3] },
      { p: [[x - 23 * s, y], [x - 6 * s, y - 7.4], [x + 13 * s, y - 1.6], [x + 23 * s, y + 6]], l: 2.6, cor, seco: 0.15, forca: 1, solto: 0 },
      { p: [[x - 23 * s, y], [x - 6 * s, y + 7.4], [x + 13 * s, y + 1.6], [x + 23 * s, y - 6]], l: 2.6, cor, seco: 0.15, forca: 1, solto: 0 },
      { p: arco(x - 14 * s, y - 0.6, 0.7, 0.7, 0, 300, 5), l: 1.6, cor: 'mel', seco: 0, forca: 1, solto: 0 }]; })
  ] },
  farol: { lado: 1800, altura: 900, final: 640, traços: [
    { p: [[70, 14], [63, 10], [54, 8]], l: 7, cor: 'palha', seco: 0.6, forca: 0.85, pontas: [0.25, 1] },
    { p: [[70, 16], [62, 17], [53, 20]], l: 7, cor: 'mel', seco: 0.65, forca: 0.7, pontas: [0.25, 1] },
    { p: [[81, 14], [90, 10], [99, 8]], l: 5, cor: 'palha', seco: 0.6, forca: 0.85, pontas: [0.3, 1] },
    { p: [[76, 19], [76, 42]], l: 9.4, cor: 'nevoa', seco: 0.05, forca: 1, pontas: [0.8, 1], solto: 0 },
    { p: [[72.4, 19], [71, 42]], l: 1.5, cor: 'noite', seco: 0.15, forca: 1, solto: 0 },
    { p: [[79.6, 19], [81, 42]], l: 2.2, cor: 'noite', seco: 0.2, forca: 1, solto: 0 },
    { p: [[72, 26], [80, 26]], l: 4, cor: 'cobalto', seco: 0.25, forca: 1, solto: 0 }, { p: [[71.6, 35], [80.6, 35]], l: 4, cor: 'cobalto', seco: 0.25, forca: 1, solto: 0 },
    { p: [[70.4, 19], [81.6, 19]], l: 1.7, cor: 'noite', seco: 0.1, forca: 1, solto: 0 },
    { p: arco(76, 14.6, 1.4, 1.6, 0, 340, 7), l: 3.4, cor: 'mel', seco: 0, forca: 1, solto: 0 },
    { p: [[71.6, 11], [76, 6], [80.4, 11]], l: 2.2, cor: 'noite', seco: 0.1, forca: 1, solto: 0 },
    { p: [[76, 6.4], [76, 2]], l: 0.9, cor: 'noite', seco: 0, forca: 1, solto: 0 }, { p: [[74.4, 3.8], [77.6, 3.8]], l: 0.8, cor: 'noite', seco: 0, forca: 1, solto: 0 },
    { p: [[62, 44], [71, 41], [84, 42], [96, 45]], l: 4, cor: 'cobalto', seco: 0.4, forca: 1 },
    { p: [[55, 47], [62, 44.6], [71, 48], [83, 45], [98, 48]], l: 3, cor: 'agua', seco: 0.5, forca: 0.95 }
  ] },

  /* A vela grande vive numa sala escura: o fundo é o --azul-noite dessa sala */
  'vela-noite': { lado: 840, altura: 1120, final: 420, fundo: '#0E2236', traços: [
    { p: [[50, 52], [50.4, 114]], l: 20, cor: 'nevoa', seco: 0.05, forca: 1, pontas: [1, 1], solto: 0 },
    { p: [[41.4, 53], [41, 114]], l: 5, cor: 'agua', seco: 0.3, forca: 1, pontas: [0.8, 1], solto: 0 },
    { p: [[58, 54], [58.6, 114]], l: 4, cor: 'palha', seco: 0.45, forca: 0.9, pontas: [0.6, 1], solto: 0 },
    { p: arco(50, 52, 9.6, 2.6, 0, 355, 14), l: 1.6, cor: 'agua', seco: 0.1, forca: 1, solto: 0 },
    { p: [[43, 54], [42, 64], [43, 70]], l: 2.6, cor: 'nevoa', seco: 0, forca: 1, pontas: [0.9, 0.6], solto: 0 },
    { p: [[50, 52], [50.5, 46.5]], l: 1.2, cor: 'agua', seco: 0, forca: 1, solto: 0 },
    { p: arco(50, 115, 27, 8, 0, 358, 16), l: 5, cor: 'mel', seco: 0.2, forca: 1, solto: 0 },
    { p: arco(50, 114, 20, 5, 0, 358, 14), l: 4, cor: 'palha', seco: 0.4, forca: 0.9, solto: 0 },
    { p: arco(83, 112, 7, 6.4, -100, 160, 9), l: 2.6, cor: 'mel', seco: 0.15, forca: 1, solto: 0 }
  ] },

  /* Chama das velas: fica por cima das outras pinturas, por isso não leva fundo */
  chama: { lado: 360, altura: 600, final: 90, fundo: null, qualidade: 0.7, traços: [
    { p: [[50, 150], [20, 110], [34, 66], [54, 12]], l: 34, cor: 'mel', seco: 0.05, forca: 1, pontas: [0.7, 0.05], solto: 0 },
    { p: [[50, 150], [82, 112], [72, 72], [54, 14]], l: 32, cor: 'mel', seco: 0.05, forca: 1, pontas: [0.7, 0.05], solto: 0 },
    { p: [[50, 150], [48, 110], [53, 40]], l: 40, cor: 'palha', seco: 0.05, forca: 1, pontas: [0.8, 0.05], solto: 0 },
    { p: [[50, 152], [49, 126], [51, 92]], l: 20, cor: 'nevoa', seco: 0.05, forca: 1, pontas: [0.8, 0.05], solto: 0 }
  ] }
};
