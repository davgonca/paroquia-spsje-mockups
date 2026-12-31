/* Os 17 movimentos da paróquia, os seus logótipos e quem já tinha a lista antiga guardada no navegador. */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ } from './apoio-paginas.js';
import * as m from '../shared/motor-paroquia.js';
import { LOGOTIPOS_MOVIMENTOS, MOVIMENTOS } from '../shared/paroquia-data.js';

const AGORA = new Date('2026-12-22T15:00:00Z');
const IDS = MOVIMENTOS.map((x) => x.id);

describe('lista de movimentos', () => {
  test('tem os 8 que já estavam confirmados e os 9 que o David confirmou a 30 de dezembro de 2026', () => {
    assert.deepEqual([...IDS].sort(), [
      'agrupamento-1246', 'fna', 'mar-solidario', 'conferencia-vicentina', 'ministros-da-palavra', 'acolitos', 'areias', 'catequese',
      'renovamento-carismatico', 'liam', 'geracoes-grupo-coral', 'fe-e-luz', 'familias-com-vida', 'apoio-a-doentes', 'grupos-biblicos', 'legiao-de-maria', 'grupos-de-vida'
    ].sort());
  });

  test('as descrições que ainda ninguém confirmou dizem que são exemplo', () => {
    for (const x of MOVIMENTOS.slice(8)) assert.match(x.resumo, /\(Exemplo\)\.$/, x.id);
  });

  test('cada logótipo é de um movimento da lista e o ficheiro existe; só três movimentos ainda não o têm', () => {
    for (const [id, logo] of Object.entries(LOGOTIPOS_MOVIMENTOS)) {
      assert.ok(IDS.includes(id), id);
      assert.ok(existsSync(join(RAIZ, logo.ficheiro)), logo.ficheiro);
      assert.ok(logo.largura > 0 && logo.altura > 0, id);
    }
    assert.deepEqual(IDS.filter((id) => !LOGOTIPOS_MOVIMENTOS[id]).sort(), ['agrupamento-1246', 'areias', 'catequese']);
  });
});

describe('quem já tinha a lista antiga guardada', () => {
  /* Como o navegador a guardou antes de 30 de dezembro de 2026: 8 movimentos e 4 exemplos, sem edição marcada */
  const antigo = (id, nome, resumo, exemplo = false) => ({ id, nome, resumo, categoria: 'Liturgia', exemplo, email: '' });
  const LISTA_ANTIGA = [
    antigo('agrupamento-1246', 'Agrupamento 1246 — Escuteiros (CNE)', 'Educação pelo escutismo dos 6 aos 22 anos.'),
    antigo('fna', 'FNA — Fraternidade de Nuno Álvares', 'Fraternidade de Nuno Álvares: serviço e fraternidade de antigos escuteiros.'),
    antigo('mar-solidario', 'Mar Solidário', 'Apoio próximo e solidariedade ativa na comunidade.'),
    antigo('conferencia-vicentina', 'Conferência Vicentina', 'Acompanhamento de famílias carenciadas da paróquia.'),
    antigo('ministros-da-palavra', 'Ministros da Palavra', 'Proclamação da Palavra nas celebrações litúrgicas.'),
    antigo('acolitos', 'Acólitos', 'Serviço ao altar nas Eucaristias e solenidades.'),
    antigo('areias', 'Areias', 'Núcleo das Areias (descrição a completar pelo núcleo).'),
    antigo('catequese', 'Catequese Paroquial', 'Acompanhamento de crianças e jovens na fé (1.º ao 10.º ano).'),
    antigo('coro-paroquial', 'Coro Paroquial', 'Animação litúrgica e canto nas celebrações dominicais e solenidades (exemplo a confirmar).', true),
    { ...antigo('grupo-de-jovens', 'Grupo de Jovens', 'Encontros de partilha, oração e serviço para jovens da paróquia (exemplo a confirmar).', true), categoria: 'Juventude e Escutismo' },
    antigo('ministros-comunhao', 'Ministros Extraordinários da Comunhão', 'Apoio na distribuição da Comunhão na igreja e visita a doentes (exemplo a confirmar).', true),
    { ...antigo('pastoral-familiar', 'Pastoral Familiar', 'Acompanhamento de casais, preparação para o Matrimónio e vida em família (exemplo a confirmar).', true), categoria: 'Formação e Comunidade' }
  ];
  const lerGuardado = (mudar = () => {}) => {
    const { movimentosEdicao, ...estado } = m.estadoInicial(AGORA);
    estado.movimentos = structuredClone(LISTA_ANTIGA);
    mudar(estado);
    const mapa = new Map([[m.CHAVE, JSON.stringify(estado)]]);
    const armazem = m.criarArmazem({ getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) }, () => AGORA);
    return { armazem, estado: armazem.ler() };
  };
  const ids = (estado) => estado.movimentos.map((x) => x.id);

  test('passa a ver os 17, sem os quatro exemplos e sem perder os pedidos', () => {
    const { estado } = lerGuardado();
    assert.deepEqual(ids(estado), IDS);
    assert.equal(estado.movimentos.find((x) => x.id === 'ministros-da-palavra').nome, 'Ministros da Palavra e Extraordinários da Comunhão');
    assert.equal(estado.pedidos.length, m.estadoInicial(AGORA).pedidos.length);
  });

  test('o que o Cartório tinha escrito fica como estava', () => {
    const { estado } = lerGuardado((e) => {
      Object.assign(e.movimentos.find((x) => x.id === 'mar-solidario'), { nome: 'Mar Solidário (Exemplo)', email: 'mar@exemplo.invalid' });
      Object.assign(e.movimentos.find((x) => x.id === 'ministros-da-palavra'), { nome: 'Leitores (Exemplo)' });
      Object.assign(e.movimentos.find((x) => x.id === 'coro-paroquial'), { exemplo: false });
      e.movimentos.push(antigo('movimento-13', 'Grupo novo (Exemplo)', 'Criado no Cartório.', true));
    });
    const de = (id) => estado.movimentos.find((x) => x.id === id);
    assert.deepEqual([de('mar-solidario').nome, de('mar-solidario').email], ['Mar Solidário (Exemplo)', 'mar@exemplo.invalid']);
    assert.equal(de('ministros-da-palavra').nome, 'Leitores (Exemplo)');
    assert.deepEqual(ids(estado), [...IDS, 'coro-paroquial', 'movimento-13']);
  });

  test('um exemplo que já tenha um pedido fica, para o pedido não perder o nome do grupo', () => {
    const { estado } = lerGuardado((e) => { e.pedidos[0] = { ...e.pedidos[0], tipo: 'movimento', movimentoId: 'grupo-de-jovens' }; });
    assert.deepEqual(ids(estado), [...IDS, 'grupo-de-jovens']);
  });

  test('um exemplo que o Cartório já tenha editado fica, mesmo com a caixa «exemplo por confirmar» marcada', () => {
    for (const mudanca of [
      { nome: 'Jovens do Estoril (Exemplo)' },
      { resumo: 'Encontros às sextas à noite (Exemplo).' },
      { email: 'jovens@exemplo.invalid' },
      { categoria: 'Formação e Comunidade' }
    ]) {
      const { estado } = lerGuardado((e) => Object.assign(e.movimentos.find((x) => x.id === 'grupo-de-jovens'), mudanca));
      assert.deepEqual(ids(estado), [...IDS, 'grupo-de-jovens'], JSON.stringify(mudanca));
      const grupo = estado.movimentos.find((x) => x.id === 'grupo-de-jovens');
      assert.deepEqual({ ...grupo, ...mudanca }, grupo);
      assert.equal(grupo.exemplo, true, 'continua marcado como exemplo');
    }
  });

  test('a atualização faz-se uma vez: depois de guardar, manda o que está guardado', () => {
    const { armazem, estado } = lerGuardado();
    const editado = m.guardarMovimento(estado, { id: 'ministros-da-palavra', nome: 'Ministros da Palavra', resumo: 'Editado.' });
    armazem.guardar(editado);
    assert.deepEqual(armazem.ler(), editado);
  });

  test('um grupo criado depois da atualização não fica com o número de outro', () => {
    const { estado } = lerGuardado((e) => { e.movimentos.push(antigo('movimento-13', 'Grupo novo (Exemplo)', 'Criado no Cartório.', true)); });
    const depois = m.guardarMovimento(estado, { id: '', nome: 'Outro (Exemplo)', resumo: 'Mais um.' });
    assert.equal(new Set(ids(depois)).size, depois.movimentos.length);
  });
});
