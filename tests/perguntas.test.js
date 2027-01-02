/* Perguntas frequentes, lista «Por fazer» e morada da igreja */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ficheiros, RAIZ } from './apoio-paginas.js';
import { estadoInicial } from '../shared/motor-paroquia.js';
import { CONTACTOS, LIGACOES_MAPA, ROTAS_REENCAMINHAMENTO } from '../shared/paroquia-data.js';
import { perguntasFrequentes, POR_FAZER } from '../shared/perguntas.js';

const ler = (f) => readFileSync(join(RAIZ, f), 'utf8');
const estado = () => estadoInicial(new Date('2026-12-22T15:00:00Z'));
const resposta = (id, e = estado()) => perguntasFrequentes(e).find((p) => p.id === id).resposta.join(' ');

describe('perguntas frequentes', () => {
  test('são as dez que o David aprovou, pela ordem combinada', () => {
    const perguntas = perguntasFrequentes(estado());
    assert.deepEqual(perguntas.map((p) => p.id), [
      'missas', 'chegar', 'confissoes', 'intencao', 'batismo', 'catequese', 'casamento', 'falecimento', 'doentes', 'donativo'
    ]);
    for (const p of perguntas) {
      assert.match(p.pergunta, /\?$/, p.id);
      assert.ok(p.resposta.length > 0 && p.resposta.every((r) => /[.!]$/.test(r)), p.id);
    }
  });

  test('os horários e os contactos vêm da fonte única e mudam com o Cartório', () => {
    const e = estado();
    assert.match(resposta('missas', e), /Domingo: 10h00, 11h30 e 19h00/);
    e.semanal.missas[0] = ['09h15'];
    e.semanal.cartorio = '09h00–11h00';
    assert.match(resposta('missas', e), /Domingo: 09h15/);
    assert.match(resposta('falecimento', e), /09h00–11h00/);
    assert.ok(resposta('chegar').includes(CONTACTOS.moradaIgreja) && resposta('chegar').includes(CONTACTOS.moradaCapela));
    /* Espaços que não se partem: o número fica inteiro na mesma linha */
    assert.ok(resposta('donativo').includes(CONTACTOS.mbway.replaceAll(' ', '\u00A0')));
  });

  test('a hora da Capela vem sempre com o aviso para confirmar antes de ir; sem Missa na Capela, não há aviso', () => {
    const e = estado();
    assert.match(resposta('missas', e), /domingo às 10h30 \(de 15 em 15 dias\)\. Antes de ir, confirme no Cartório se há Missa\./);
    e.semanal.capela = [];
    assert.match(resposta('missas', e), /Livramento: Sem Missa habitual\./);
    assert.doesNotMatch(resposta('missas', e), /Antes de ir/);
  });

  test('o que a paróquia ainda não confirmou diz-se que está a confirmar', () => {
    for (const id of ['chegar', 'confissoes', 'intencao', 'batismo', 'catequese', 'casamento', 'falecimento', 'doentes', 'donativo']) {
      assert.match(resposta(id), /a confirmar com (?:a paróquia|o Cartório)/, id);
    }
  });

  test('cada botão leva a uma sala, a um pedido, ao telefone ou ao mapa que existem', () => {
    const pagina = ler('propostas/painel-de-azulejos/index.html');
    for (const p of perguntasFrequentes(estado())) {
      assert.ok(p.acoes.length > 0, p.id);
      for (const a of p.acoes) {
        const destinos = [
          a.sala && pagina.includes(`id="sala-${a.sala}"`),
          a.pedido && !['uncao', 'funeral'].includes(a.pedido) && Object.hasOwn(ROTAS_REENCAMINHAMENTO, a.pedido),
          a.href && [CONTACTOS.telefoneHref, ...Object.values(LIGACOES_MAPA)].includes(a.href)
        ].filter(Boolean);
        assert.equal(destinos.length, 1, `${p.id}: ${a.texto}`);
      }
    }
  });
});

test('a lista «Por fazer» tem os treze pontos, cada um com quem pode responder', () => {
  assert.equal(POR_FAZER.length, 13);
  assert.equal(new Set(POR_FAZER.map((p) => p.titulo)).size, 13);
  assert.ok(POR_FAZER.some((p) => p.titulo === 'O que faz cada grupo'));
  for (const p of POR_FAZER) assert.ok(p.texto.endsWith('.') && p.quem, p.titulo);
});

describe('morada da igreja', () => {
  test('é a que o David indicou, igual em todo o projeto', () => {
    assert.equal(CONTACTOS.moradaIgreja, 'Praceta Padre João Cabeçadas, 60, 2765-486 Estoril');
    const antiga = ficheiros('.html', '.js', '.mjs', '.md').filter((f) => /Soares(?: |%20)Cabe/.test(ler(f)));
    assert.deepEqual(antiga, []);
  });

  test('os mapas dão o caminho até à morada, e a página das propostas usa o mesmo', () => {
    for (const [local, morada] of [['igreja', CONTACTOS.moradaIgreja], ['capela', CONTACTOS.moradaCapela]]) {
      const url = new URL(LIGACOES_MAPA[local]);
      assert.equal(url.origin + url.pathname, 'https://www.google.com/maps/dir/');
      assert.equal(url.searchParams.get('api'), '1');
      assert.ok(url.searchParams.get('destination').endsWith(morada), local);
    }
    const indice = ler('index.html').replaceAll('&amp;', '&');
    assert.deepEqual(indice.match(/https:\/\/www\.google\.com\/maps[^"]*/g), [LIGACOES_MAPA.igreja]);
  });
});
