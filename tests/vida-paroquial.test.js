/* Leituras do dia, agenda, notícias e símbolos do painel de azulejos */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ } from './apoio-paginas.js';
import { diaLiturgico } from '../shared/calendario-liturgico.js';
import { leiturasDoDia, LEITURAS, ligacaoOficial } from '../shared/leituras.js';
import { acontecimentosDoDia, AJUDAS, CORES, NOTICIAS, ORACOES, proximosAcontecimentos, SIMBOLOS } from '../shared/vida-paroquial.js';
import { MOVIMENTOS } from '../shared/paroquia-data.js';
import { somarDias } from '../shared/motor-paroquia.js';

describe('leituras', () => {
  test('todos os dias de 23 de dezembro a 30 de junho têm leituras, resumo e pergunta', () => {
    for (let iso = '2026-12-23'; iso <= '2027-06-30'; iso = somarDias(iso, 1)) {
      const l = leiturasDoDia(iso);
      assert.ok(l?.primeira && l.salmo && l.evangelho, iso);
      assert.ok(l.resumo.length > 40 && l.pergunta.endsWith('?'), iso);
    }
  });

  test('todos os domingos e grandes dias têm leituras até ao fim do ano litúrgico', () => {
    for (let iso = '2026-12-27'; iso < '2027-11-28'; iso = somarDias(iso, 7)) {
      assert.ok(leiturasDoDia(iso)?.segunda, iso);
    }
    for (const iso of ['2027-08-06', '2027-08-15', '2027-09-14', '2027-11-01', '2027-11-02']) assert.ok(leiturasDoDia(iso), iso);
  });

  test('cada dia está na ordem certa, com um resumo e uma pergunta que não se repetem', () => {
    const datas = Object.keys(LEITURAS);
    assert.deepEqual(datas, [...datas].sort());
    for (const campo of ['resumo', 'pergunta']) {
      const vistos = new Map();
      for (const [iso, l] of Object.entries(LEITURAS)) {
        assert.ok(l[campo], `${iso} sem ${campo}`);
        assert.equal(vistos.get(l[campo]), undefined, `${campo} de ${iso} repetido`);
        vistos.set(l[campo], iso);
      }
    }
  });

  test('na Páscoa lê-se todos os dias os Atos dos Apóstolos, e nas férias só há uma leitura antes do Evangelho', () => {
    for (let iso = '2027-03-29'; iso < '2027-05-16'; iso = somarDias(iso, 1)) {
      const { grau } = diaLiturgico(iso);
      if (['féria', 'memória', 'domingo'].includes(grau)) assert.match(leiturasDoDia(iso).primeira, /^At /, iso);
    }
    for (let iso = '2027-02-01'; iso <= '2027-06-30'; iso = somarDias(iso, 1)) {
      const { grau, nome } = diaLiturgico(iso);
      if (['féria', 'memória'].includes(grau) && !/Cinzas$|Ceia|Paixão|Sábado Santo/.test(nome)) assert.equal(leiturasDoDia(iso).segunda, '', iso);
    }
  });

  test('as referências têm a forma de uma citação bíblica portuguesa', () => {
    const citacao = /^(?:[1-3] )?[A-Z][a-z]{0,2} \d+(?:, ?\d[\d a-c.;,–-]*)?/;
    for (const [iso, l] of Object.entries(LEITURAS)) {
      assert.match(l.salmo, /^(?:Sl \d+|Is 12|Lc 1|Dn 3|Jr 31|1 Sm 2)/, iso);
      assert.match(l.evangelho, /^(?:Mt|Mc|Lc|Jo) \d+, /, iso);
      for (const parte of [l.primeira, l.segunda].filter(Boolean)) assert.match(parte, citacao, iso);
    }
  });

  test('ao domingo do Ano B, o Evangelho é o do domingo certo', () => {
    assert.match(leiturasDoDia('2027-01-24').evangelho, /^Mc 1, 14-20/);
    assert.match(leiturasDoDia('2027-06-29').evangelho, /^Mt 16, 13-19/);
    assert.match(leiturasDoDia('2027-08-08').evangelho, /^Jo 6, 41-51/);
    assert.match(leiturasDoDia('2027-11-21').evangelho, /^Jo 18, 33b-37/);
  });

  test('nas festas próprias de Portugal, as leituras são as do Lecionário português', () => {
    const so = (iso) => { const { primeira, salmo, evangelho } = leiturasDoDia(iso); return [primeira, salmo, evangelho]; };
    assert.deepEqual(so('2027-05-13'), ['Ap 11, 19a; 12, 1-6a.10ab', 'Sl 44', 'Lc 11, 27-28']);
    assert.deepEqual(so('2027-06-05'), ['Is 61, 9-11', '1 Sm 2, 1.4-8', 'Lc 2, 41-51']);
    assert.deepEqual(so('2027-06-10'), ['Dn 10, 2a.5-6.12-14ab', 'Sl 90', 'Lc 2, 8-14']);
  });

  test('um dia sem leituras carregadas devolve null, e a ligação oficial leva a data', () => {
    assert.equal(leiturasDoDia('2027-09-08'), null);
    assert.equal(ligacaoOficial('2027-01-05'), 'https://www.liturgia.pt/liturgiadiaria/dia.php?data=2027-1-5');
  });
});

describe('agenda', () => {
  test('todos os acontecimentos são exemplos assumidos e de movimentos que existem', () => {
    const ids = new Set(MOVIMENTOS.map((m) => m.id));
    const vistos = proximosAcontecimentos('2026-12-22', 200);
    assert.ok(vistos.length > 60);
    for (const a of vistos) {
      assert.match(a.titulo, /\(Exemplo\)$/);
      assert.match(a.hora, /^\d{1,2}h\d{2}$/);
      if (a.movimento) assert.ok(ids.has(a.movimento), a.movimento);
    }
  });

  test('há sempre próximos acontecimentos, em qualquer dia do ano', () => {
    for (let iso = '2026-12-22'; iso < '2027-12-22'; iso = somarDias(iso, 9)) {
      assert.equal(proximosAcontecimentos(iso, 3).length, 3, iso);
    }
  });

  test('a catequese para no Natal, na Semana Santa e em agosto', () => {
    const temCatequese = (iso) => acontecimentosDoDia(iso).some((a) => a.movimento === 'catequese');
    assert.equal(temCatequese('2027-01-09'), true);
    assert.equal(temCatequese('2026-12-26'), false);
    assert.equal(temCatequese('2027-03-27'), false);
    assert.equal(temCatequese('2027-08-14'), false);
  });

  test('«segunda terça-feira do mês» calha no dia certo', () => {
    const dias = proximosAcontecimentos('2027-01-01', 200).filter((a) => a.movimento === 'ministros-da-palavra').map((a) => a.data);
    assert.deepEqual(dias.slice(0, 2), ['2027-01-12', '2027-02-09']);
  });
});

describe('conteúdos', () => {
  test('cada tempo e cada festa com pintura têm símbolo, explicação e imagem', () => {
    const vistas = new Set();
    for (let iso = '2026-11-29'; iso < '2027-11-28'; iso = somarDias(iso, 1)) {
      const { tempo, figura, cor } = diaLiturgico(iso);
      assert.ok(SIMBOLOS[tempo].tempo, tempo);
      assert.ok(SIMBOLOS[figura], figura);
      assert.ok(CORES[cor].texto, cor);
      vistas.add(tempo).add(figura);
    }
    assert.deepEqual([...vistas].sort(), Object.keys(SIMBOLOS).sort());
    for (const [figura, s] of Object.entries(SIMBOLOS)) {
      assert.ok(existsSync(join(RAIZ, 'img', 'painel', `${figura}.webp`)), figura);
      assert.ok(s.nome && s.alt && s.texto.length > 60, figura);
    }
  });

  test('as notícias são exemplos assumidos', () => {
    assert.ok(NOTICIAS.length >= 3);
    for (const n of NOTICIAS) assert.match(n.titulo, /\(Exemplo\)$/);
  });

  test('há formas de ajudar e orações para rezar', () => {
    assert.ok(AJUDAS.length >= 4 && ORACOES.length >= 4);
    for (const o of ORACOES) assert.ok(o.intencao && o.titulo && o.linhas.length >= 2);
  });
});
