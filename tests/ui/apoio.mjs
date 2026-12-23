/* Servidor local, navegador e verificações comuns aos testes de interface.
   UI_URL=https://… corre os mesmos testes contra um site já publicado. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { RAIZ } from '../apoio-paginas.js';

/* Terça-feira, 22 de dezembro de 2026, 15h00 em Lisboa */
export const AGORA = '2026-12-22T15:00:00Z';

const TIPOS = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };

const servidor = createServer(async (pedido, resposta) => {
  const caminho = decodeURIComponent(new URL(pedido.url, 'http://local').pathname);
  try {
    const ficheiro = join(RAIZ, caminho.endsWith('/') ? `${caminho}index.html` : caminho);
    const conteudo = await readFile(ficheiro);
    resposta.writeHead(200, { 'content-type': `${TIPOS[extname(ficheiro)] ?? 'application/octet-stream'}; charset=utf-8` }).end(conteudo);
  } catch {
    resposta.writeHead(404).end();
  }
});
await new Promise((pronto) => { servidor.listen(0, '127.0.0.1', pronto); });
const navegador = await chromium.launch();
after(async () => {
  await navegador.close();
  servidor.close();
});

export const BASE = process.env.UI_URL ?? `http://127.0.0.1:${servidor.address().port}/`;

/* Na proposta 5 cada parte vive numa sala fechada: abre a que tem o elemento. Nas outras páginas não faz nada */
export const abrirSalaDe = async (pagina, seletor) => {
  const sala = await pagina.evaluate((s) => document.querySelector(s)?.closest('.sala')?.id, seletor);
  if (!sala) return;
  await pagina.evaluate((id) => { window.location.hash = id; }, sala);
  await pagina.locator(`#${sala} h1`).waitFor();
};

/* Abre a página e, no fim, exige que não tenha havido erros nem pedidos para fora */
export async function comPagina({ caminho = '', largura = 1280, altura = 844, agora = AGORA, preparar, ...contexto }, usar) {
  const ctx = await navegador.newContext({ viewport: { width: largura, height: altura }, locale: 'pt-PT', ...contexto });
  const problemas = [];
  ctx.on('page', (p) => {
    p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => problemas.push(`erro: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error') problemas.push(`consola: ${m.text()}`); });
    p.on('response', (r) => { if (r.status() >= 400) problemas.push(`${r.status()}: ${r.url()}`); });
    p.on('request', (r) => { if (!r.url().startsWith(new URL(BASE).origin) && !/^(?:data|blob|about):/.test(r.url())) problemas.push(`pedido para fora: ${r.url()}`); });
  });
  const pagina = await ctx.newPage();
  try {
    if (preparar) await pagina.addInitScript(preparar);
    await pagina.clock.setFixedTime(new Date(agora));
    await pagina.goto(BASE + caminho, { waitUntil: 'networkidle' });
    await usar(pagina, ctx);
    assert.deepEqual(problemas, []);
  } finally {
    await ctx.close();
  }
}

/* O que se vê: leitores de ecrã e contraste, texto cortado e tamanho dos botões */
export async function verificarVista(pagina, onde) {
  const { violations } = await new AxeBuilder({ page: pagina }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
  const medidas = await pagina.evaluate(() => {
    const visivel = (e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 1;
    const nome = (e) => `${e.tagName.toLowerCase()} «${(e.textContent.trim() || e.id).slice(0, 40)}»`;
    const desliza = (e) => { for (let p = e; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return true; return false; };
    /* Valores do código que foram parar à página, como «false» no lugar de um título */
    const textosSemSentido = () => {
      const achados = [];
      const nos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (nos.nextNode()) if (/^\s*(?:true|false|null)\s*$|\bundefined\b|\bNaN\b|\[object /.test(nos.currentNode.data)) achados.push(nos.currentNode.data.trim());
      return achados;
    };
    const comTexto = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    return {
      transborda: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      cortados: [...document.querySelectorAll('body *')].filter((e) => visivel(e) && comTexto(e) && e.getBoundingClientRect().right > innerWidth + 1 && !desliza(e)).map(nome),
      pequenos: [...document.querySelectorAll('button, summary, select, textarea, input:not([type="checkbox"], [type="radio"]), a')]
        .filter((e) => visivel(e) && e.getBoundingClientRect().bottom > 0 && e.getBoundingClientRect().height < 43.5).map((e) => `${nome(e)} ${Math.round(e.getBoundingClientRect().height)}px`),
      titulos: [...document.querySelectorAll('h1')].filter(visivel).length,
      semSentido: textosSemSentido()
    };
  });
  assert.deepEqual({
    acessibilidade: violations.map((v) => `${v.id}: ${v.nodes[0].target}`), ...medidas
  }, { acessibilidade: [], transborda: 0, cortados: [], pequenos: [], titulos: 1, semSentido: [] }, onde);
}
