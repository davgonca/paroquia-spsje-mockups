/* Regras inegociáveis do CLAUDE.md, verificadas em todos os ficheiros do site. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ficheiros, PAGINAS, RAIZ } from './apoio-paginas.js';

/* Só entram aqui contactos que o David confirmou que podem ser públicos */
const TELEFONES_PUBLICOS = ['214661819', '917427053'];
const EMAILS_PUBLICOS = ['geral@paroquiaspedroesjoao.pt', 'cartorio@paroquiaspedroesjoao.pt'];

const ler = (f) => readFileSync(join(RAIZ, f), 'utf8');
const semComentarios = (html) => html.replace(/<!--[\s\S]*?-->/g, '');

function semFalhas(lista, procurar, explicacao) {
  const falhas = lista.flatMap((f) => procurar(ler(f), f).map((achado) => `${f}: ${achado}`));
  assert.deepEqual(falhas, [], explicacao);
}

test('há páginas para verificar', () => {
  assert.ok(PAGINAS.includes('index.html') && PAGINAS.includes('cartorio/index.html'));
});

test('nenhuma página aparece nos motores de busca', () => {
  semFalhas(PAGINAS, (html) => (/<meta name="robots" content="noindex, nofollow">/.test(semComentarios(html)) ? [] : ['falta noindex, nofollow']));
  assert.match(ler('robots.txt'), /^User-agent: \*\s+Disallow: \/\s*$/);
});

test('todas as páginas estão em português de Portugal', () => {
  semFalhas(PAGINAS, (html) => (/<html lang="pt-PT"/.test(html) ? [] : ['falta lang="pt-PT"']));
});

test('sem scripts, estilos nem eventos escritos dentro do HTML', () => {
  semFalhas(PAGINAS, (html) => semComentarios(html).match(/<script(?![^>]*\ssrc=)[^>]*>|<style[\s>]|<[^>]+\s(?:style|on[a-z]+)=/gi) ?? []);
});

test('o código nunca escreve HTML a partir de texto', () => {
  semFalhas(ficheiros('.js', '.mjs'), (js) => js.match(/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval)\b/g) ?? []);
});

test('só há telefones e emails confirmados como públicos', () => {
  const explicacao = 'Contacto novo: confirmar com o David que pode ser público e só depois acrescentar à lista deste teste';
  /* Os documentos também ficam à vista: o GitHub Pages publica o repositório inteiro */
  semFalhas(ficheiros('.html', '.js', '.mjs', '.md'), (texto) => {
    const numeros = texto.replace(/&nbsp;/g, ' ').replace(/(?<=\d)[\s\u00a0.]+(?=\d)/g, '').match(/(?<!\d)(?:351)?[29]\d{8}(?!\d)/g) ?? [];
    const emails = texto.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [];
    return [
      ...numeros.filter((n) => !TELEFONES_PUBLICOS.includes(n.replace(/^351/, ''))),
      ...emails.filter((e) => !EMAILS_PUBLICOS.includes(e.toLowerCase()))
    ];
  }, explicacao);
});

test('todas as ligações e imagens locais existem', () => {
  const locais = (f, enderecos) => enderecos
    .filter((u) => u && !/^(?:[a-z]+:|\/\/|#)/i.test(u))
    .map((u) => u.split(/[?#]/)[0])
    .filter((u) => !existsSync(join(RAIZ, dirname(f), u)));
  semFalhas(PAGINAS, (html, f) => locais(f, [
    ...[...semComentarios(html).matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]),
    ...[...semComentarios(html).matchAll(/\ssrcset="([^"]*)"/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/\s+/)[0]))
  ]));
  semFalhas(ficheiros('.css'), (css, f) => locais(f, [...css.matchAll(/url\(\s*['"]?([^'")]+)/g)].map((m) => m[1])));
  semFalhas(ficheiros('.js', '.mjs'), (js, f) => locais(f, [...js.matchAll(/\bfrom\s+['"](\.[^'"]+)['"]/g)].map((m) => m[1])));
});
