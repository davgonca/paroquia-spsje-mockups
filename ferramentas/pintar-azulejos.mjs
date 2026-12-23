/* Pinta as imagens de img/painel/ com um pincel simulado (cerdas, aguada e falhas de tinta),
   inspirado no gesto do painel de azulejos da igreja. São desenhos originais, não fotografias.
   Só é preciso para mudar um desenho: node ferramentas/pintar-azulejos.mjs [nome…] */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { FIGURAS } from './figuras.mjs';

const DESTINO = join(dirname(fileURLToPath(import.meta.url)), '..', 'img', 'painel');

/* Corre dentro do navegador: desenha uma lista de pinceladas sobre o esmalte e devolve a imagem em WebP */
function pintar({ lado, altura = lado, traços, qualidade = 0.5, fundo = '#FAF8F4', final = lado }) {
  const tela = document.createElement('canvas');
  tela.width = lado;
  tela.height = altura;
  const ctx = tela.getContext('2d');
  if (fundo) {
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, lado, altura);
  }
  const u = lado / 100;
  let semente = 7;
  const sorte = () => {
    semente = (semente + 0x6D2B79F5) | 0;
    let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const CORES = {
    noite: [[16, 30, 74], [24, 44, 98], [30, 58, 118]],
    cobalto: [[27, 52, 112], [36, 72, 138], [52, 96, 162]],
    agua: [[96, 136, 184], [120, 158, 198], [84, 122, 176]],
    nevoa: [[168, 192, 216], [184, 204, 224], [152, 180, 208]],
    mel: [[184, 135, 53], [200, 152, 72], [166, 114, 38]],
    palha: [[218, 184, 116], [226, 198, 140], [208, 170, 98]],
    salva: [[122, 146, 132], [140, 160, 140], [104, 134, 128]]
  };

  const curva = (pontos, passos) => {
    if (pontos.length === 2) {
      const [a, b] = pontos;
      const meio = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      pontos = [a, meio, b];
    }
    const p = [pontos[0], ...pontos, pontos.at(-1)];
    const saida = [];
    const troços = p.length - 3;
    for (let k = 0; k < passos; k += 1) {
      const t = (k / (passos - 1)) * troços;
      const i = Math.min(Math.floor(t), troços - 1);
      const f = t - i;
      const [a, b, c, d] = [p[i], p[i + 1], p[i + 2], p[i + 3]];
      const eixo = (n) => 0.5 * ((2 * b[n]) + (-a[n] + c[n]) * f + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * f * f + (-a[n] + 3 * b[n] - 3 * c[n] + d[n]) * f ** 3);
      saida.push([eixo(0) * u, eixo(1) * u]);
    }
    return saida;
  };

  for (const { p, l, cor = 'cobalto', seco = 0.35, forca = 0.8, pontas = [0.25, 0.5], solto = 0.5 } of traços) {
    const comprimento = p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
    const passos = Math.max(16, Math.round(comprimento * u / 5));
    const linha = curva(p, passos);
    const largura = l * u;
    const cerdas = Math.max(7, Math.round(largura / 1.7));
    const paleta = CORES[cor];
    ctx.lineCap = 'round';
    for (let c = 0; c < cerdas; c += 1) {
      const lugar = (c / (cerdas - 1)) * 2 - 1 + (sorte() - 0.5) * 0.12;
      const tinta = 0.45 + sorte() * 0.55;
      const [r, g, b] = paleta[Math.floor(sorte() * paleta.length)];
      const entra = sorte() * 0.05 * (1 + Math.abs(lugar));
      const acaba = 1 - sorte() ** 1.6 * (0.08 + seco * 0.5);
      const fase = sorte() * 100;
      const espessura = (largura / cerdas) * (1.1 + sorte() * 1.5);
      const deriva = (sorte() - 0.5) * solto * largura * 0.5;
      for (let k = 1; k < passos; k += 1) {
        const t = k / (passos - 1);
        if (t < entra || t > acaba) continue;
        const [x0, y0] = linha[k - 1];
        const [x1, y1] = linha[k];
        const n = Math.hypot(x1 - x0, y1 - y0) || 1;
        const nx = -(y1 - y0) / n;
        const ny = (x1 - x0) / n;
        const abre = Math.min(1, pontas[0] + (t / 0.22) * (1 - pontas[0])) * Math.min(1, pontas[1] + ((1 - t) / 0.4) * (1 - pontas[1]));
        const d = (lugar * largura * 0.5 * abre) + deriva * t * t + Math.sin(fase + t * 9) * largura * 0.012;
        const falha = Math.sin(fase * 3 + t * 31) * 0.5 + Math.sin(fase * 7 + t * 77) * 0.5;
        if (falha > 1.25 - seco * (0.5 + t * 1.1) - (1 - tinta) * 0.3) continue;
        const alfa = forca * tinta * (1 - seco * t * 0.55) * (0.72 + 0.28 * Math.sin(fase + t * 17));
        ctx.strokeStyle = `rgba(${r},${g},${b},${Math.max(0.03, alfa)})`;
        ctx.lineWidth = espessura * (0.85 + 0.3 * abre);
        ctx.beginPath();
        ctx.moveTo(x0 + nx * d, y0 + ny * d);
        ctx.lineTo(x1 + nx * d, y1 + ny * d);
        ctx.stroke();
      }
    }
  }
  /* As pequenas pintam-se em grande e só depois se reduzem, para o pincel ter a mesma finura */
  const pronta = document.createElement('canvas');
  pronta.width = final;
  pronta.height = Math.round((altura / lado) * final);
  const saida = pronta.getContext('2d');
  saida.imageSmoothingQuality = 'high';
  saida.drawImage(tela, 0, 0, pronta.width, pronta.height);
  return pronta.toDataURL('image/webp', qualidade).split(',')[1];
}

const pedidas = process.argv.slice(2);
const navegador = await chromium.launch();
const pagina = await navegador.newPage();
await mkdir(DESTINO, { recursive: true });
for (const [nome, figura] of Object.entries(FIGURAS)) {
  if (pedidas.length && !pedidas.includes(nome)) continue;
  const imagem = Buffer.from(await pagina.evaluate(pintar, figura), 'base64');
  await writeFile(join(DESTINO, `${nome}.webp`), imagem);
  console.log(`${nome}.webp ${Math.round(imagem.length / 1024)} KB`);
}
await navegador.close();
