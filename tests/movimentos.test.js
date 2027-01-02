/* Os 24 grupos da paróquia, os seus logótipos, a organização da paróquia e quem já tinha uma lista antiga guardada no navegador. */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ } from './apoio-paginas.js';
import * as m from '../shared/motor-paroquia.js';
import { LOGOTIPOS_MOVIMENTOS, MOVIMENTOS, ORGANIZACAO, SACRAMENTOS } from '../shared/paroquia-data.js';

const AGORA = new Date('2026-12-22T15:00:00Z');
const IDS = MOVIMENTOS.map((x) => x.id);
const DO_ORGANOGRAMA = ['preparacao-batismo', 'catequese-de-adultos', 'deus-e-eu', 'grupo-de-jovens', 'equipa-de-acolhimento', 'biblioteca', 'passeios-e-peregrinacoes'];
const daLista = (id) => MOVIMENTOS.find((x) => x.id === id);

describe('lista de movimentos', () => {
  test('tem os 17 confirmados em dezembro de 2026 e os 7 que faltavam, do organograma da paróquia', () => {
    assert.deepEqual([...IDS].sort(), [
      'agrupamento-1246', 'fna', 'mar-solidario', 'conferencia-vicentina', 'ministros-da-palavra', 'acolitos', 'areias', 'catequese',
      'renovamento-carismatico', 'liam', 'geracoes-grupo-coral', 'fe-e-luz', 'familias-com-vida', 'apoio-a-doentes', 'grupos-biblicos', 'legiao-de-maria', 'grupos-de-vida',
      ...DO_ORGANOGRAMA
    ].sort());
  });

  test('as descrições que ainda ninguém confirmou dizem que são exemplo', () => {
    for (const x of MOVIMENTOS.slice(8)) assert.match(x.resumo, /\(Exemplo\)\.$/, x.id);
    for (const id of DO_ORGANOGRAMA) assert.match(daLista(id).resumo, /a confirmar/, id);
  });

  test('os nomes e os dias são os do organograma', () => {
    assert.equal(daLista('conferencia-vicentina').nome, 'Conferência Vicentina N.ª Sr.ª das Graças');
    assert.equal(daLista('areias').nome, 'Associação Cultural das Areias');
    assert.match(daLista('grupos-biblicos').resumo, /Frei Miguel Negreiros, à 3\.ª feira, e Grupo I, à 6\.ª feira/);
  });

  test('cada logótipo é de um movimento da lista e o ficheiro existe; só estes ainda não o têm', () => {
    for (const [id, logo] of Object.entries(LOGOTIPOS_MOVIMENTOS)) {
      assert.ok(IDS.includes(id), id);
      assert.ok(existsSync(join(RAIZ, logo.ficheiro)), logo.ficheiro);
      assert.ok(logo.largura > 0 && logo.altura > 0, id);
    }
    assert.deepEqual(IDS.filter((id) => !LOGOTIPOS_MOVIMENTOS[id]).sort(), ['agrupamento-1246', 'areias', 'catequese', ...DO_ORGANOGRAMA].sort());
  });
});

describe('organização da paróquia', () => {
  /* O organograma em texto: «>» quer dizer «dentro de» */
  const nomeDe = (g) => g.nome ?? g.movimento;
  const caminhos = (grupos, antes) => grupos.flatMap((g) => [`${antes} > ${nomeDe(g)}`, ...caminhos(g.grupos ?? [], `${antes} > ${nomeDe(g)}`)]);
  const todos = ORGANIZACAO.partes.flatMap((p) => p.areas.flatMap((a) => caminhos(a.grupos, a.nome)));

  test('segue o organograma afixado na paróquia', () => {
    assert.deepEqual(ORGANIZACAO.conselhos, ['Conselho Pastoral', 'Secretariado Permanente', 'Conselho Económico']);
    assert.deepEqual(ORGANIZACAO.partes.map((p) => [p.titulo, p.areas.map((a) => a.nome)]), [
      ['Pastorais', ['Evangelização', 'Litúrgica', 'Sócio-caritativa', 'Cultural', 'Comunicação']],
      ['Movimentos e associações', ['Movimentos apostólicos', 'Associações']]
    ]);
    assert.deepEqual(todos, [
      'Evangelização > Familiar', 'Evangelização > Familiar > familias-com-vida', 'Evangelização > Familiar > preparacao-batismo',
      'Evangelização > catequese', 'Evangelização > grupos-de-vida',
      'Evangelização > Adultos', 'Evangelização > Adultos > catequese-de-adultos', 'Evangelização > Adultos > deus-e-eu',
      'Evangelização > Juvenil', 'Evangelização > Juvenil > agrupamento-1246', 'Evangelização > Juvenil > grupo-de-jovens',
      'Litúrgica > ministros-da-palavra', 'Litúrgica > acolitos', 'Litúrgica > equipa-de-acolhimento',
      'Litúrgica > Grupos Corais', 'Litúrgica > Grupos Corais > geracoes-grupo-coral',
      'Sócio-caritativa > Centro Social Paroquial', 'Sócio-caritativa > mar-solidario', 'Sócio-caritativa > conferencia-vicentina', 'Sócio-caritativa > apoio-a-doentes',
      'Cultural > biblioteca', 'Cultural > passeios-e-peregrinacoes',
      'Comunicação > Redes Sociais',
      'Movimentos apostólicos > grupos-biblicos', 'Movimentos apostólicos > grupos-biblicos > Frei Miguel Negreiros (3.ª feira)', 'Movimentos apostólicos > grupos-biblicos > Grupo I (6.ª feira)',
      'Movimentos apostólicos > legiao-de-maria', 'Movimentos apostólicos > liam', 'Movimentos apostólicos > renovamento-carismatico', 'Movimentos apostólicos > fe-e-luz',
      'Associações > areias', 'Associações > fna'
    ]);
  });

  test('cada grupo da lista aparece uma só vez, para nenhum ficar de fora', () => {
    const usados = todos.map((c) => c.split(' > ').at(-1)).filter((id) => IDS.includes(id));
    assert.deepEqual(usados.sort(), [...IDS].sort());
  });

  test('o guia do Batismo aponta para a equipa que prepara os pais e os padrinhos', () => {
    const batismo = SACRAMENTOS.find((s) => s.id === 'batismo');
    assert.equal(batismo.equipa.movimento, 'preparacao-batismo');
    assert.match(batismo.passos.at(-1), /Preparação para o Batismo \(CPB\)/);
    for (const s of SACRAMENTOS) assert.ok(!s.equipa || IDS.includes(s.equipa.movimento), s.id);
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
  const textos = (lista) => lista.map(({ id, nome, resumo }) => ({ id, nome, resumo }));

  test('passa a ver a lista de hoje, sem os exemplos e sem perder os pedidos', () => {
    const { estado } = lerGuardado();
    assert.deepEqual(textos(estado.movimentos), textos(MOVIMENTOS));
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
    const { estado } = lerGuardado((e) => { e.pedidos[0] = { ...e.pedidos[0], tipo: 'movimento', movimentoId: 'coro-paroquial' }; });
    assert.deepEqual(ids(estado), [...IDS, 'coro-paroquial']);
  });

  test('o Grupo de Jovens, que era exemplo e afinal existe, não aparece duas vezes nem perde o que já tinha', () => {
    const comPedido = lerGuardado((e) => { e.pedidos[0] = { ...e.pedidos[0], tipo: 'movimento', movimentoId: 'grupo-de-jovens' }; }).estado;
    assert.deepEqual(textos(comPedido.movimentos), textos(MOVIMENTOS));
    assert.deepEqual(comPedido.movimentos.find((x) => x.id === 'grupo-de-jovens'), daLista('grupo-de-jovens'));
    assert.equal(comPedido.pedidos[0].movimentoId, 'grupo-de-jovens');
    const editado = lerGuardado((e) => Object.assign(e.movimentos.find((x) => x.id === 'grupo-de-jovens'), { resumo: 'Encontros às sextas à noite (Exemplo).' })).estado;
    assert.deepEqual(ids(editado), IDS);
    const grupo = editado.movimentos.find((x) => x.id === 'grupo-de-jovens');
    assert.deepEqual([grupo.resumo, grupo.exemplo], ['Encontros às sextas à noite (Exemplo).', true]);
  });

  test('um exemplo que o Cartório já tenha editado fica, mesmo com a caixa «exemplo por confirmar» marcada', () => {
    for (const mudanca of [
      { nome: 'Coro das onze e meia (Exemplo)' },
      { resumo: 'Ensaios às sextas à noite (Exemplo).' },
      { email: 'coro@exemplo.invalid' },
      { categoria: 'Formação e Comunidade' }
    ]) {
      const { estado } = lerGuardado((e) => Object.assign(e.movimentos.find((x) => x.id === 'coro-paroquial'), mudanca));
      assert.deepEqual(ids(estado), [...IDS, 'coro-paroquial'], JSON.stringify(mudanca));
      const grupo = estado.movimentos.find((x) => x.id === 'coro-paroquial');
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

describe('quem já tinha a lista de 30 de dezembro de 2026 guardada', () => {
  /* Os 17 como estavam no site até 2 de janeiro de 2027, com os textos que o organograma veio corrigir */
  const ANTES = {
    'conferencia-vicentina': { nome: 'Conferência Vicentina' },
    areias: { nome: 'Areias', resumo: 'Núcleo das Areias (descrição a completar pelo núcleo).' },
    'grupos-biblicos': { resumo: 'Leitura e partilha da Bíblia em pequenos grupos (Exemplo).' }
  };
  const lerGuardado = (mudar = () => {}) => {
    const estado = m.estadoInicial(AGORA);
    estado.movimentosEdicao = 2;
    estado.movimentos = structuredClone(MOVIMENTOS.slice(0, 17)).map((x) => ({ ...x, ...ANTES[x.id] }));
    mudar(estado);
    return m.criarArmazem({ getItem: () => JSON.stringify(estado), setItem: () => {} }, () => AGORA).ler();
  };
  const de = (estado, id) => estado.movimentos.find((x) => x.id === id);

  test('passa a ver os 7 grupos novos e os nomes certos', () => {
    assert.deepEqual(lerGuardado().movimentos, MOVIMENTOS);
  });

  test('o que o Cartório mudou ou criou fica como estava', () => {
    const estado = lerGuardado((e) => {
      Object.assign(de(e, 'areias'), { nome: 'Areias em festa (Exemplo)', email: 'areias@exemplo.invalid' });
      Object.assign(de(e, 'grupos-biblicos'), { resumo: 'Editado no Cartório.' });
      e.movimentos.push({ id: 'movimento-18', nome: 'Grupo novo (Exemplo)', resumo: 'Criado no Cartório.', categoria: 'Liturgia', exemplo: false, email: '' });
    });
    assert.deepEqual([de(estado, 'areias').nome, de(estado, 'areias').email], ['Areias em festa (Exemplo)', 'areias@exemplo.invalid']);
    assert.equal(de(estado, 'grupos-biblicos').resumo, 'Editado no Cartório.');
    assert.deepEqual(estado.movimentos.map((x) => x.id), [...IDS, 'movimento-18']);
  });
});
