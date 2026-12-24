import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../shared/motor-paroquia.js';
import * as dados from '../shared/paroquia-data.js';
import { estadoCapelaDomingo, formatarProximaMissa, textoPorConfirmar } from '../shared/horarios-texto.js';
import { criarTransporte } from '../shared/transporte.js';

const AGORA = new Date('2026-12-22T15:00:00Z'); // terça-feira, 15h00 em Lisboa
const HOJE = '2026-12-22';
const novo = () => m.estadoInicial(AGORA);
const porTipo = (e, tipo) => e.pedidos.find((p) => p.tipo === tipo);
const missa = (extra = {}) => ({
  tipo: 'missa', origem: 'telefone', nome: 'Teste (Exemplo)', contacto: '000',
  tipoIntencao: 'Sufrágio', intencao: 'Intenção de teste', data: '2026-12-27', hora: '10h00', local: 'Igreja Paroquial', ...extra
});

test('hoje usa a data de Lisboa, também no horário de verão', () => {
  assert.equal(m.hojeEmLisboa(new Date('2027-07-04T23:30:00Z')), '2027-07-05');
  assert.equal(m.hojeEmLisboa(new Date('2026-12-22T23:30:00Z')), '2026-12-22');
});

test('Missas: horário semanal, 1.º sábado e Capela do Livramento ao domingo', () => {
  const e = { ...novo(), especiais: [] };
  const horas = (d) => m.missasDoDia(e, d).map((x) => x.hora);
  assert.deepEqual(horas('2026-12-22'), ['19h00']);
  assert.deepEqual(horas('2026-12-23'), ['10h00', '19h00']);
  assert.deepEqual(horas('2027-01-02'), ['10h00', '19h00']);
  assert.deepEqual(horas('2027-01-09'), ['19h00']);
  assert.deepEqual(horas('2026-12-27'), ['10h00', '10h30', '11h30', '19h00']);
  assert.match(m.missasDoDia(e, '2026-12-27')[1].local, /Livramento/);
});

test('horário especial substitui o semanal nesse dia e só nesse dia', () => {
  const e = m.guardarEspecial({ ...novo(), especiais: [] }, { data: '2026-12-27', nome: 'Festa (Exemplo)', missas: '12h00', lausperene: '', cartorioFechado: true });
  assert.deepEqual(m.missasDoDia(e, '2026-12-27').map((x) => x.hora), ['12h00']);
  assert.equal(m.missasDoDia(e, '2026-12-28').length, 1);
  assert.equal(m.horarioDoDia(e, '2026-12-27').cartorio, 'Fechado');
});

test('horário especial recusa horas mal escritas e data em falta', () => {
  assert.throws(() => m.guardarEspecial(novo(), { data: '2026-12-27', nome: 'X', missas: 'às dez' }), /10h00/);
  assert.throws(() => m.guardarEspecial(novo(), { data: '2026-12-27', nome: 'X', missas: '25h00' }), /10h00/);
  assert.throws(() => m.guardarEspecial(novo(), { data: '', nome: 'X', missas: '10h00' }), /data/);
});

test('horários especiais aparecem desde 15 dias antes e saem depois da data', () => {
  let e = m.guardarEspecial({ ...novo(), especiais: [] }, { data: '2027-05-20', nome: 'A', missas: '10h00' });
  assert.equal(m.especiaisEmDestaque(e, '2027-05-04').length, 0);
  assert.equal(m.especiaisEmDestaque(e, '2027-05-05').length, 1);
  assert.equal(m.especiaisEmDestaque(e, '2027-05-20').length, 1);
  assert.equal(m.especiaisEmDestaque(e, '2027-05-21').length, 0);
});

test('dias úteis não contam fins de semana nem dias com o Cartório fechado', () => {
  const e = { ...novo(), especiais: [] };
  assert.equal(m.diasUteisDesde(e, '2026-12-18', '2026-12-22'), 2);
  const f = m.guardarEspecial(e, { data: '2026-12-21', nome: 'Feriado', missas: '10h00', cartorioFechado: true });
  assert.equal(m.diasUteisDesde(f, '2026-12-18', '2026-12-22'), 1);
});

test('sem resposta: só depois de 3 dias úteis, e deixa de estar quando se responde', () => {
  let e = { ...novo(), especiais: [], pedidos: [] };
  e = m.registarPedido(e, { tipo: 'batizado', origem: 'balcao', nome: 'N', contacto: 'C' }, 'secretariado', new Date('2026-12-16T11:00:00Z')); // quarta
  const p = () => e.pedidos[0];
  assert.equal(m.estaSemResposta(e, p(), '2026-12-21'), false); // 3 dias úteis
  assert.equal(m.estaSemResposta(e, p(), '2026-12-22'), true); // 4 dias úteis
  e = m.responder(e, p().id, 'Bom dia', 'secretariado', AGORA);
  assert.equal(m.estaSemResposta(e, p(), '2026-12-30'), false);
});

test('dados de exemplo: 7 pedidos, todos os tipos e nomes marcados (Exemplo)', () => {
  const e = novo();
  assert.equal(e.pedidos.length, 7);
  assert.deepEqual([...new Set(e.pedidos.map((p) => p.tipo))].sort(), ['batizado', 'casamento', 'catequese', 'certidao', 'funeral', 'missa']);
  e.pedidos.forEach((p) => assert.match(p.nome, /\(Exemplo\)$/));
  assert.equal(porTipo(e, 'funeral').origem, 'telefone');
  assert.ok(e.pedidos.some((p) => m.estaSemResposta(e, p, HOJE)));
});

test('dados de exemplo ficam coerentes em qualquer dia do ano', () => {
  for (let d = 0; d < 366; d += 1) {
    const agora = new Date(Date.UTC(2026, 11, 1 + d, 12));
    const e = m.estadoInicial(agora);
    const hoje = m.hojeEmLisboa(agora);
    assert.ok(e.pedidos.some((p) => m.estaSemResposta(e, p, hoje)), hoje);
    e.pedidos.filter((p) => p.tipo === 'missa').forEach((p) => {
      assert.ok(p.data > hoje, hoje);
      assert.ok(m.missasDoDia(e, p.data).some((x) => x.hora === p.hora && x.local === p.local), hoje);
    });
    e.pedidos.forEach((p) => assert.ok(p.criadoEm.slice(0, 10) < hoje, hoje));
  }
});

test('funeral aberto fica no topo; os concluídos ficam no fim', () => {
  let e = novo();
  assert.equal(m.ordenarPedidos(e.pedidos)[0].tipo, 'funeral');
  assert.equal(m.ordenarPedidos(e.pedidos).at(-1).estado, 'concluido');
  e = m.mudarEstado(e, porTipo(e, 'funeral').id, 'concluido', 'secretariado', AGORA);
  assert.notEqual(m.ordenarPedidos(e.pedidos)[0].tipo, 'funeral');
});

test('registar pedido: código seguinte, origem, estado novo e histórico', () => {
  const e = m.registarPedido(novo(), { tipo: 'funeral', origem: 'balcao', nome: 'Família (Exemplo)', contacto: '000', pormenores: 'x' }, 'secretariado', AGORA);
  const p = e.pedidos.at(-1);
  assert.equal(p.id, 'PED-2026-008');
  assert.equal(p.origem, 'balcao');
  assert.equal(p.estado, 'novo');
  assert.equal(p.historico.length, 1);
  assert.equal(m.contarPorEstado(e.pedidos).novo, m.contarPorEstado(novo().pedidos).novo + 1);
});

test('registar pedido: diz o que falta e recusa uma Missa que não existe', () => {
  assert.throws(() => m.registarPedido(novo(), { tipo: 'batizado', origem: 'telefone', nome: ' ', contacto: '' }, 'secretariado', AGORA), (erro) => Boolean(erro.campos.nome && erro.campos.contacto));
  assert.throws(() => m.registarPedido(novo(), missa({ hora: '15h00' }), 'secretariado', AGORA), (erro) => Boolean(erro.campos.hora));
  assert.throws(() => m.registarPedido(novo(), missa({ data: '2026-12-20' }), 'secretariado', AGORA), (erro) => Boolean(erro.campos.data));
  assert.throws(() => m.registarPedido(novo(), missa({ intencao: '' }), 'secretariado', AGORA), (erro) => Boolean(erro.campos.intencao));
  assert.throws(() => m.registarPedido(novo(), { ...missa(), tipo: 'outro' }, 'secretariado', AGORA));
});

test('filtros por tipo, estado, sem resposta e «Os meus pedidos»', () => {
  let e = novo();
  assert.ok(m.filtrarPedidos(e, { tipo: 'missa' }, 'secretariado', HOJE).every((p) => p.tipo === 'missa'));
  assert.ok(m.filtrarPedidos(e, { estado: 'novo' }, 'secretariado', HOJE).every((p) => p.estado === 'novo'));
  assert.ok(m.filtrarPedidos(e, { semResposta: true }, 'secretariado', HOJE).every((p) => m.estaSemResposta(e, p, HOJE)));
  const id = porTipo(e, 'certidao').id;
  assert.equal(m.filtrarPedidos(e, { meus: true }, 'secretariado', HOJE).some((p) => p.id === id), false);
  e = m.atribuir(e, id, m.PAPEIS.secretariado.pessoa, 'secretariado', AGORA);
  assert.equal(m.filtrarPedidos(e, { meus: true }, 'secretariado', HOJE).some((p) => p.id === id), true);
});

test('folha de intenções: só confirmadas, dessa Missa, sem nome nem contacto', () => {
  let e = { ...novo(), especiais: [], pedidos: [] };
  e = m.registarPedido(e, missa(), 'secretariado', AGORA);
  e = m.registarPedido(e, missa({ hora: '11h30', intencao: 'Outra' }), 'secretariado', AGORA);
  const folha = () => m.intencoesDaMissa(e, '2026-12-27', '10h00', 'Igreja Paroquial');
  assert.deepEqual(folha(), { confirmadas: [], porConfirmar: 1 });
  e = m.mudarEstado(e, e.pedidos[0].id, 'confirmado', 'secretariado', AGORA);
  assert.deepEqual(folha(), { confirmadas: [{ tipo: 'Sufrágio', intencao: 'Intenção de teste' }], porConfirmar: 0 });
  e = m.mudarEstado(e, e.pedidos[0].id, 'concluido', 'secretariado', AGORA);
  assert.equal(folha().confirmadas.length, 1);
});

test('nota reservada: só o pároco a escreve e lê; o Secretariado sabe que existe', () => {
  let e = novo();
  const id = e.pedidos[0].id;
  assert.throws(() => m.acrescentarNota(e, id, 'segredo', true, 'secretariado', AGORA), /pároco/);
  e = m.acrescentarNota(e, id, 'segredo', true, 'paroco', AGORA);
  const p = e.pedidos[0];
  assert.equal(m.historicoVisivel(p, 'paroco').at(-1).texto, 'segredo');
  const visto = m.historicoVisivel(p, 'secretariado').at(-1);
  assert.equal(JSON.stringify(visto).includes('segredo'), false);
  assert.match(visto.texto, /reservada/i);
});

test('Boletim: o Secretariado só publica com delegação, que termina sozinha', () => {
  let e = m.guardarRascunho(novo(), { titulo: 'T', texto: 'X' });
  assert.throws(() => m.publicarBoletim(e, 'secretariado', AGORA), /pároco/i);
  assert.throws(() => m.delegar(e, '2026-12-24', 'secretariado', AGORA), /pároco/i);
  assert.throws(() => m.delegar(e, '2026-12-21', 'paroco', AGORA), /data/i);
  e = m.delegar(e, '2026-12-24', 'paroco', AGORA);
  assert.equal(m.podePublicar(e, 'secretariado', '2026-12-24'), true);
  assert.equal(m.podePublicar(e, 'secretariado', '2026-12-25'), false);
  e = m.publicarBoletim(e, 'secretariado', AGORA);
  assert.equal(e.boletim.publicado.titulo, 'T');
  e = m.terminarDelegacao(e, 'paroco');
  assert.equal(m.podePublicar(e, 'secretariado', HOJE), false);
  assert.equal(m.podePublicar(e, 'paroco', HOJE), true);
});

test('Boletim sem título ou texto não é publicado', () => {
  assert.throws(() => m.publicarBoletim(m.guardarRascunho(novo(), { titulo: '', texto: 'X' }), 'paroco', AGORA), /título/);
});

test('as operações não alteram o estado anterior', () => {
  const e = novo();
  const antes = JSON.stringify(e);
  m.mudarEstado(e, e.pedidos[0].id, 'concluido', 'paroco', AGORA);
  m.registarPedido(e, missa(), 'secretariado', AGORA);
  assert.equal(JSON.stringify(e), antes);
});

test('armazenamento: guarda, recupera, e resiste a dados estragados ou bloqueio', () => {
  const mapa = new Map();
  const memoria = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) };
  const a = m.criarArmazem(memoria, () => AGORA);
  a.guardar(m.mudarEstado(a.ler(), a.ler().pedidos[0].id, 'concluido', 'paroco', AGORA));
  assert.equal(m.criarArmazem(memoria, () => AGORA).ler().pedidos[0].estado, 'concluido');
  assert.equal(a.repor().pedidos[0].estado, novo().pedidos[0].estado);
  for (const lixo of ['{', 'null', '{"pedidos":3}', '[]']) {
    mapa.set(m.CHAVE, lixo);
    assert.equal(m.criarArmazem(memoria, () => AGORA).ler().pedidos.length, 7);
  }
  const bloqueado = { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } };
  const b = m.criarArmazem(bloqueado, () => AGORA);
  b.guardar({ ...b.ler(), marca: 1 });
  assert.equal(b.ler().marca, 1);
});

test('registar pedido: recusa uma Missa de hoje que já passou', () => {
  const as20h = new Date('2026-12-22T20:00:00Z');
  const deHoje = missa({ data: HOJE, hora: '19h00' });
  assert.throws(() => m.registarPedido(novo(), deHoje, 'secretariado', as20h), (erro) => Boolean(erro.campos.hora));
  assert.equal(m.registarPedido(novo(), deHoje, 'secretariado', AGORA).pedidos.length, 8);
});

test('Capela do Livramento: desligar um domingo não mexe nos outros', () => {
  const temCapela = (e, d) => m.missasDoDia(e, d).some((x) => /Livramento/.test(x.local));
  let e = m.mudarCapela(novo(), '2026-12-27', false);
  assert.equal(temCapela(e, '2026-12-27'), false);
  assert.equal(temCapela(e, '2027-01-03'), true);
  e = m.mudarCapela(e, '2026-12-27', true);
  assert.equal(temCapela(e, '2026-12-27'), true);
});

test('horário semanal: muda só o dia escolhido e ordena as horas', () => {
  const e = m.guardarMissasDaSemana({ ...novo(), especiais: [] }, 1, '19h00 e 9h30, 19h00');
  assert.deepEqual(m.missasDoDia(e, '2026-12-28').map((x) => x.hora), ['9h30', '19h00']);
  assert.deepEqual(m.missasDoDia(e, '2026-12-29').map((x) => x.hora), ['19h00']);
  const comDoisPontos = m.guardarMissasDaSemana(e, 1, '19:00');
  assert.deepEqual(m.missasDoDia(comDoisPontos, '2026-12-28').map((x) => x.hora), ['19h00']);
  assert.throws(() => m.guardarMissasDaSemana(e, 1, '25:00'), /10h00/);
  assert.throws(() => m.guardarMissasDaSemana(e, 1, '19m00'), /10h00/);
});

test('horário do Cartório: aceita períodos válidos e recusa os trocados', () => {
  const e = m.guardarHorarioCartorio({ ...novo(), especiais: [] }, '9h30-12h00, 15h00 – 18h00');
  assert.equal(m.horarioDoDia(e, '2026-12-28').cartorio, '9h30–12h00 e 15h00–18h00');
  for (const mau of ['', '18h00–16h00', '10h00', '10h00–12h00, 11h00–13h00', 'manhã']) {
    assert.throws(() => m.guardarHorarioCartorio(e, mau), /10h00–12h00/, mau);
  }
});

test('intenção marcada para uma Missa que deixou de existir é assinalada', () => {
  let e = m.registarPedido({ ...novo(), especiais: [], pedidos: [] }, missa(), 'secretariado', AGORA);
  assert.equal(m.perdeuMissa(e, e.pedidos[0], HOJE), false);
  e = m.guardarEspecial(e, { data: '2026-12-27', nome: 'Festa', missas: '12h00' });
  assert.equal(m.perdeuMissa(e, e.pedidos[0], HOJE), true);
  assert.equal(m.perdeuMissa(e, e.pedidos[0], '2026-12-28'), false);
  e = m.removerEspecial(e, '2026-12-27');
  assert.equal(m.perdeuMissa(e, e.pedidos[0], HOJE), false);
});

test('a folha abre na próxima Missa com intenções', () => {
  let e = { ...novo(), pedidos: [] };
  assert.equal(m.proximaMissaComIntencoes(e, HOJE), null);
  e = m.registarPedido(e, missa({ data: '2027-01-03' }), 'secretariado', AGORA);
  e = m.registarPedido(e, missa(), 'secretariado', AGORA);
  assert.deepEqual(m.proximaMissaComIntencoes(e, HOJE), { data: '2026-12-27', hora: '10h00', local: 'Igreja Paroquial' });
  assert.equal(m.proximaMissaComIntencoes(e, '2026-12-28').data, '2027-01-03');
});

test('aviso de destaque: não se liga sem texto', () => {
  assert.throws(() => m.guardarAviso(novo(), { ativo: true, texto: '  ' }), /texto/);
  assert.deepEqual(m.guardarAviso(novo(), { ativo: true, texto: ' Olá ' }).aviso, { ativo: true, texto: 'Olá' });
  assert.deepEqual(m.guardarAviso(novo(), { ativo: false, texto: '' }).aviso, { ativo: false, texto: '' });
});

test('movimentos: editar um não cria outro, e um novo fica no fim', () => {
  const antes = novo().movimentos;
  let e = m.guardarMovimento(novo(), { id: antes[0].id, nome: antes[0].nome, resumo: 'Novo resumo' });
  assert.equal(e.movimentos.length, antes.length);
  assert.equal(e.movimentos[0].resumo, 'Novo resumo');
  e = m.guardarMovimento(e, { id: '', nome: 'Coro (Exemplo)', resumo: 'Canta' });
  assert.equal(e.movimentos.at(-1).nome, 'Coro (Exemplo)');
  assert.equal(new Set(e.movimentos.map((x) => x.id)).size, antes.length + 1);
  assert.throws(() => m.guardarMovimento(e, { id: '', nome: '', resumo: '' }), (erro) => Boolean(erro.campos.nome && erro.campos.resumo));
});

test('email de aviso ao Cartório não leva dados de quem pede', () => {
  novo().pedidos.forEach((p) => {
    const email = JSON.stringify(m.emailDeAviso(p));
    assert.ok(email.includes(p.id));
    [p.nome, p.contacto, p.pormenores, p.intencao].filter(Boolean).forEach((dado) => assert.equal(email.includes(dado), false));
  });
});

test('o pedido simulado do site é aceite como os outros', () => {
  const p = m.registarPedido(novo(), m.PEDIDO_DO_SITE, 'secretariado', AGORA).pedidos.at(-1);
  assert.equal(p.origem, 'site');
  assert.equal(p.historico[0].autor, 'Site');
});

test('dados guardados por uma versão incompleta voltam aos exemplos', () => {
  const { movimentos, ...incompleto } = novo();
  const a = m.criarArmazem({ getItem: () => JSON.stringify(incompleto), setItem() {} }, () => AGORA);
  assert.equal(a.ler().movimentos.length, movimentos.length);
});

test('remarcar uma Missa: aceita só Missas que existem e fica no histórico', () => {
  let e = m.registarPedido({ ...novo(), especiais: [], pedidos: [] }, missa(), 'secretariado', AGORA);
  const { id } = e.pedidos[0];
  const nova = { data: '2026-12-28', hora: '19h00', local: 'Igreja Paroquial' };
  assert.throws(() => m.remarcarMissa(e, id, { ...nova, hora: '15h00' }, 'secretariado', AGORA), (erro) => Boolean(erro.campos.hora));
  e = m.remarcarMissa(e, id, nova, 'secretariado', AGORA);
  assert.equal(e.pedidos[0].data, '2026-12-28');
  assert.match(e.pedidos[0].historico.at(-1).texto, /28\/12\/2026.*19h00/);
  assert.equal(m.intencoesDaMissa(e, '2026-12-27', '10h00', 'Igreja Paroquial').porConfirmar, 0);
});

test('quem ainda espera resposta aparece antes de quem já a teve', () => {
  let e = { ...novo(), pedidos: [] };
  e = m.registarPedido(e, { tipo: 'batizado', origem: 'balcao', nome: 'Antigo', contacto: 'C' }, 'secretariado', new Date('2026-12-14T11:00:00Z'));
  e = m.registarPedido(e, { tipo: 'certidao', origem: 'balcao', nome: 'Recente', contacto: 'C' }, 'secretariado', AGORA);
  const nomes = () => m.ordenarPedidos(e.pedidos).map((p) => p.nome);
  assert.deepEqual(nomes(), ['Antigo', 'Recente']);
  e = m.responder(e, e.pedidos[0].id, 'Bom dia', 'secretariado', AGORA);
  assert.deepEqual(nomes(), ['Recente', 'Antigo']);
});

test('dados oficiais: contactos, 6 Sacramentos (+ nota Ordem), movimentos, áreas, boletins e rotas', () => {
  assert.equal(dados.CONTACTOS.telefone, '+351 21 466 1819');
  assert.equal(dados.CONTACTOS.mbway, '91 742 70 53');
  assert.equal(dados.CONTACTOS.emailCartorio, 'cartorio@paroquiaspedroesjoao.pt');
  assert.equal(dados.CONTACTOS.emailGeral, 'geral@paroquiaspedroesjoao.pt');
  assert.equal(dados.CONTACTOS.centroSocial.url, 'https://cspspsje.pt/inicio/');

  assert.equal(dados.SACRAMENTOS.length, 6);
  assert.deepEqual(
    dados.SACRAMENTOS.map((s) => s.id),
    ['batismo', 'eucaristia', 'crisma', 'reconciliacao', 'uncao', 'matrimonio']
  );
  const reconciliacao = dados.SACRAMENTOS.find((s) => s.id === 'reconciliacao');
  assert.equal(reconciliacao.tipoPedido, null);
  const uncao = dados.SACRAMENTOS.find((s) => s.id === 'uncao');
  assert.equal(uncao.tipoPedido, null);
  assert.equal(uncao.urgenciaTelefonica, true);
  assert.match(dados.NOTA_ORDEM.titulo, /Ordem/);

  assert.equal(dados.CATEGORIAS_MOVIMENTOS.length, 4);
  assert.equal(dados.MOVIMENTOS.length, 12);
  assert.equal(dados.MOVIMENTOS.filter((x) => x.exemplo === false).length, 8);
  assert.equal(dados.MOVIMENTOS.filter((x) => x.exemplo === true).length, 4);
  dados.MOVIMENTOS.forEach((x) => {
    assert.ok(dados.CATEGORIAS_MOVIMENTOS.includes(x.categoria), x.id);
    assert.equal(typeof x.exemplo, 'boolean', x.id);
    assert.equal(x.email, '', x.id);
  });

  assert.equal(dados.AREAS_PASTORAIS.length, 4);
  assert.equal(dados.BOLETINS_ARQUIVO.length, 3);
  Object.keys(m.TIPOS).forEach((tipo) => {
    assert.ok(Object.hasOwn(dados.ROTAS_REENCAMINHAMENTO, tipo), tipo);
  });
});

test('lerHora aceita formatos humanos (10:00, 10h, 09:30, 9h) e recusa horas inválidas', () => {
  assert.equal(m.lerHora('10h00'), '10h00');
  assert.equal(m.lerHora('10:00'), '10h00');
  assert.equal(m.lerHora('10h'), '10h00');
  assert.equal(m.lerHora('9h30'), '9h30');
  assert.equal(m.lerHora('09:30'), '9h30');
  assert.equal(m.lerHora('9:30'), '9h30');
  assert.equal(m.lerHora('9h'), '9h00');
  assert.equal(m.lerHora('00:05'), '0h05');

  for (const invalida of ['25:00', '24h00', '10h75', '10:60', '19m00', 'às dez', '10', '10:', '10h5', '']) {
    assert.equal(m.lerHora(invalida), null, invalida);
  }

  const e = m.guardarMissasDaSemana({ ...novo(), especiais: [] }, 1, '10:00, 9h, 09:30');
  assert.deepEqual(m.missasDoDia(e, '2026-12-28').map((x) => x.hora), ['9h00', '9h30', '10h00']);
  const c = m.guardarHorarioCartorio(e, '09:30-12h, 16:00-18h00');
  assert.equal(m.horarioDoDia(c, '2026-12-28').cartorio, '9h30–12h00 e 16h00–18h00');
});

test('proximaMissa devolve a próxima de hoje, avança para amanhã, respeita 1.º sábado e salta dias sem Missa', () => {
  const base = { ...novo(), especiais: [] };

  // Terça-feira 15h00 -> ainda há Missa hoje às 19h00
  assert.deepEqual(m.proximaMissa(base, AGORA), {
    data: '2026-12-22', hora: '19h00', local: dados.IGREJA, hoje: true, amanha: false, especial: ''
  });

  // Terça-feira às 19h00 (já começou) ou 20h00 -> avança para quarta-feira às 10h00
  assert.deepEqual(m.proximaMissa(base, new Date('2026-12-22T19:00:00Z')), {
    data: '2026-12-23', hora: '10h00', local: dados.IGREJA, hoje: false, amanha: true, especial: ''
  });

  // 1.º sábado do mês (2027-01-02 às 09h00) -> inclui 10h00; 2.º sábado (2027-01-09) -> só 19h00
  assert.deepEqual(m.proximaMissa(base, new Date('2027-01-02T09:00:00Z')), {
    data: '2027-01-02', hora: '10h00', local: dados.IGREJA, hoje: true, amanha: false, especial: ''
  });
  assert.equal(m.proximaMissa(base, new Date('2027-01-09T09:00:00Z')).hora, '19h00');

  // Domingo às 10h15 -> Igreja Paroquial às 11h30 (não mistura Capela quinzenal no cálculo automático)
  assert.deepEqual(m.proximaMissa(base, new Date('2026-12-27T10:15:00Z')), {
    data: '2026-12-27', hora: '11h30', local: dados.IGREJA, hoje: true, amanha: false, especial: ''
  });

  // Horário especial sem Missas na quarta-feira -> salta para quinta-feira 19h00
  const semQuarta = m.guardarEspecial(base, { data: '2026-12-16', nome: 'Sem Missa (Exemplo)', missas: '' });
  assert.deepEqual(m.proximaMissa(semQuarta, new Date('2026-12-15T20:00:00Z')), {
    data: '2026-12-17', hora: '19h00', local: dados.IGREJA, hoje: false, amanha: false, especial: ''
  });

  // Horário especial com Missa própria -> devolve hora e nome do dia especial
  const comFesta = m.guardarEspecial(base, { data: '2026-12-23', nome: 'Festa (Exemplo)', missas: '12:00' });
  assert.deepEqual(m.proximaMissa(comFesta, new Date('2026-12-22T20:00:00Z')), {
    data: '2026-12-23', hora: '12h00', local: dados.IGREJA, hoje: false, amanha: true, especial: 'Festa (Exemplo)'
  });

  // Horário de verão em Lisboa (UTC+1): 18:30Z = 19h30 em Lisboa -> passa a quarta-feira 10h00
  assert.equal(m.proximaMissa(base, new Date('2027-07-06T18:30:00Z')).data, '2027-07-07');

  // Sem nenhuma Missa nos próximos 14 dias -> devolve null
  const vazio = { ...base, semanal: { ...base.semanal, missas: [[], [], [], [], [], [], []], primeiroSabado: [] } };
  assert.equal(m.proximaMissa(vazio, new Date('2027-03-05T15:00:00Z')), null);
});

test('estadoCartorio deteta aberto, fechado entre períodos, fim de semana e dia especial fechado', () => {
  const base = { ...novo(), especiais: [] };

  // Dia útil (terça-feira) às 10h30 e às 16h30 -> aberto
  assert.deepEqual(m.estadoCartorio(base, new Date('2026-12-22T10:30:00Z')), {
    aberto: true, horarioHoje: '10h00–12h00 e 16h00–18h00', especial: '', proximoDia: null, proximoHorario: ''
  });
  assert.equal(m.estadoCartorio(base, new Date('2026-12-22T16:30:00Z')).aberto, true);

  // Dia útil às 13h00 (pausa de almoço) -> fechado, próxima abertura ainda hoje às 16h00–18h00
  assert.deepEqual(m.estadoCartorio(base, new Date('2026-12-22T13:00:00Z')), {
    aberto: false, horarioHoje: '10h00–12h00 e 16h00–18h00', especial: '', proximoDia: '2026-12-22', proximoHorario: '16h00–18h00'
  });

  // Dia útil depois das 18h00 -> fechado, próxima abertura amanhã 10h00–12h00
  assert.deepEqual(m.estadoCartorio(base, new Date('2026-12-22T18:30:00Z')), {
    aberto: false, horarioHoje: '10h00–12h00 e 16h00–18h00', especial: '', proximoDia: '2026-12-23', proximoHorario: '10h00–12h00'
  });

  // Sábado às 11h00 -> fechado, salta domingo e abre segunda-feira 2026-12-28
  assert.deepEqual(m.estadoCartorio(base, new Date('2026-12-26T11:00:00Z')), {
    aberto: false, horarioHoje: 'Fechado', especial: '', proximoDia: '2026-12-28', proximoHorario: '10h00–12h00'
  });

  // Dia especial com cartorioFechado: true -> fechado às 10h30 e assinala o nome especial
  const feriado = m.guardarEspecial(base, { data: '2026-12-22', nome: 'Feriado (Exemplo)', missas: '10h00', cartorioFechado: true });
  assert.deepEqual(m.estadoCartorio(feriado, new Date('2026-12-22T10:30:00Z')), {
    aberto: false, horarioHoje: 'Fechado', especial: 'Feriado (Exemplo)', proximoDia: '2026-12-23', proximoHorario: '10h00–12h00'
  });

  // Horário de verão em Lisboa (UTC+1): 09:30Z = 10h30 em Lisboa (segunda-feira) -> aberto
  assert.equal(m.estadoCartorio(base, new Date('2027-07-05T09:30:00Z')).aberto, true);

  // Fronteiras exatas (10h00 aberto, 12h00 já fechado) e horário editado pelo Cartório
  assert.equal(m.estadoCartorio(base, new Date('2026-12-22T10:00:00Z')).aberto, true);
  assert.equal(m.estadoCartorio(base, new Date('2026-12-22T12:00:00Z')).aberto, false);
  const editado = m.guardarHorarioCartorio(base, '09:30-13:00');
  assert.equal(m.estadoCartorio(editado, new Date('2026-12-22T12:30:00Z')).aberto, true);
});

test('registarPedido exige consentimento RGPD no site, aceita novos tipos, rejeita Unção pelo site e prioriza Unção urgente', () => {
  const base = { ...novo(), pedidos: [] };

  // Site sem consentimento RGPD é recusado
  assert.throws(
    () => m.registarPedido(base, { tipo: 'crisma', origem: 'site', nome: 'João (Exemplo)', contacto: '000 000 010' }, 'secretariado', AGORA),
    (erro) => Boolean(erro.campos.consentimentoRgpd)
  );

  // Unção dos Doentes não tem formulário no site (decisão PR #9) — apenas telefone ou balcão
  assert.throws(
    () => m.registarPedido(base, {
      tipo: 'uncao', origem: 'site', nome: 'Teresa (Exemplo)', contacto: '000 000 019', consentimentoRgpd: true
    }, 'secretariado', AGORA),
    (erro) => Boolean(erro.campos.tipo)
  );

  const uncaoSac = dados.SACRAMENTOS.find((s) => s.id === 'uncao');
  assert.equal(uncaoSac.tipoPedido, null);
  assert.equal(uncaoSac.urgenciaTelefonica, true);

  // Telefone e balcão não exigem consentimentoRgpd
  let e = m.registarPedido(base, {
    tipo: 'uncao', origem: 'telefone', nome: 'Família Silva (Exemplo)', contacto: '000 000 011',
    urgente: true, subtipo: 'Casa', pormenores: 'Visita hoje ao fim da tarde.'
  }, 'secretariado', new Date('2026-12-22T15:05:00Z'));

  e = m.registarPedido(e, {
    tipo: 'crisma', origem: 'site', nome: 'Inês (Exemplo)', contacto: '000 000 012',
    emailContacto: 'ines@exemplo.invalid', subtipo: 'Adultos', consentimentoRgpd: true
  }, 'secretariado', new Date('2026-12-22T15:00:00Z'));

  e = m.registarPedido(e, {
    tipo: 'acolhimento', origem: 'site', nome: 'Carlos (Exemplo)', contacto: '000 000 013', consentimentoRgpd: true
  }, 'secretariado', new Date('2026-12-22T15:02:00Z'));

  e = m.registarPedido(e, {
    tipo: 'movimento', origem: 'site', nome: 'Beatriz (Exemplo)', contacto: '000 000 014',
    movimentoId: 'agrupamento-1246', consentimentoRgpd: true
  }, 'secretariado', new Date('2026-12-22T15:03:00Z'));

  e = m.registarPedido(e, {
    tipo: 'uncao', origem: 'balcao', nome: 'Manuel (Exemplo)', contacto: '000 000 015', urgente: false
  }, 'secretariado', new Date('2026-12-22T14:50:00Z'));

  // Email inválido em emailContacto é recusado
  assert.throws(
    () => m.registarPedido(e, { tipo: 'batizado', origem: 'site', nome: 'A', contacto: '000', emailContacto: 'nao-e-email', consentimentoRgpd: true }, 'secretariado', AGORA),
    (erro) => Boolean(erro.campos.emailContacto)
  );

  // Unção urgente sobe ao topo junto aos funerais (mesmo sendo mais recente); Unção não urgente fica na ordem normal
  const ordenados = m.ordenarPedidos(e.pedidos);
  assert.equal(ordenados[0].tipo, 'uncao');
  assert.equal(ordenados[0].urgente, true);
  assert.equal(m.eUrgente(ordenados[0]), true);
  assert.equal(m.eUrgente(e.pedidos.find((p) => p.nome === 'Manuel (Exemplo)')), false);

  // Depois de concluída, a Unção urgente deixa de ser urgente
  const concluido = m.mudarEstado(e, ordenados[0].id, 'concluido', 'paroco', AGORA);
  assert.equal(m.eUrgente(concluido.pedidos.find((p) => p.id === ordenados[0].id)), false);
  assert.equal(m.ordenarPedidos(concluido.pedidos).at(-1).id, ordenados[0].id);
});

test('reencaminharPedido: resumo_estruturado por tipo e movimento, e aviso_minimo sem dados pessoais', () => {
  let e = { ...novo(), pedidos: [] };

  // 1. Batizado com emailContacto
  e = m.registarPedido(e, {
    tipo: 'batizado', origem: 'site', nome: 'Sofia Teste (Exemplo)', contacto: '910 000 111',
    emailContacto: 'sofia.teste@exemplo.invalid', pormenores: 'Batismo em maio.', consentimentoRgpd: true
  }, 'secretariado', AGORA);
  const pBatizado = e.pedidos.at(-1);
  const mailBatizado = m.reencaminharPedido(e, pBatizado);
  assert.equal(mailBatizado.para, dados.EMAIL_CARTORIO);
  assert.equal(mailBatizado.cc, '');
  assert.equal(mailBatizado.assunto, `[Batizado] ${pBatizado.id}`);
  assert.equal(mailBatizado.responderA, 'sofia.teste@exemplo.invalid');
  assert.equal(mailBatizado.prioridade, 'normal');
  assert.equal(mailBatizado.modo, 'resumo_estruturado');
  assert.match(mailBatizado.corpo, /Sofia Teste \(Exemplo\)/);
  assert.match(mailBatizado.corpo, /910 000 111/);
  assert.match(mailBatizado.corpo, /Batismo em maio\./);
  assert.match(mailBatizado.avisoRgpd, /RGPD/);
  assert.ok(mailBatizado.rotaLabel);

  // 2. Movimento Agrupamento 1246 -> encaminha para o Cartório (decisão PR #8: sem email externo público)
  e = m.registarPedido(e, {
    tipo: 'movimento', origem: 'site', nome: 'Tiago (Exemplo)', contacto: '910 000 222',
    movimentoId: 'agrupamento-1246', pormenores: 'Inscrição nos Lobitos.', consentimentoRgpd: true
  }, 'secretariado', AGORA);
  const pEscut = e.pedidos.at(-1);
  const mailEscut = m.reencaminharPedido(e, pEscut);
  assert.equal(mailEscut.para, dados.EMAIL_CARTORIO);
  assert.equal(mailEscut.cc, '');
  assert.match(mailEscut.assunto, /\[Movimento: Agrupamento 1246/);
  assert.ok(mailEscut.assunto.includes(pEscut.id));

  // 3. Movimento sem email próprio -> encaminha para o Cartório; movimento com email configurado -> email próprio + CC Cartório
  e = m.registarPedido(e, {
    tipo: 'movimento', origem: 'site', nome: 'Rita (Exemplo)', contacto: '910 000 333',
    movimentoId: 'mar-solidario', pormenores: 'Quero ajudar.', consentimentoRgpd: true
  }, 'secretariado', AGORA);
  const pMar = e.pedidos.at(-1);
  const mailMar = m.reencaminharPedido(e, pMar);
  assert.equal(mailMar.para, dados.EMAIL_CARTORIO);
  assert.equal(mailMar.cc, '');
  assert.equal(mailMar.assunto, `[Movimento: Mar Solidário] ${pMar.id}`);

  const comEmailProprio = m.guardarMovimento(e, {
    id: 'mar-solidario', nome: 'Mar Solidário', resumo: 'Apoio próximo.', email: 'movimento.teste@exemplo.invalid'
  });
  const mailMarProprio = m.reencaminharPedido(comEmailProprio, pMar);
  assert.equal(mailMarProprio.para, 'movimento.teste@exemplo.invalid');
  assert.equal(mailMarProprio.cc, dados.EMAIL_CARTORIO);

  // 4. Unção urgente e não urgente (registadas por telefone/balcão), acolhimento (com email no campo contacto) e funeral
  e = m.registarPedido(e, {
    tipo: 'uncao', origem: 'telefone', nome: 'Família Costa (Exemplo)', contacto: '910 000 444',
    urgente: true, pormenores: 'Pedido de visita ao lar.'
  }, 'secretariado', AGORA);
  const pUncao = e.pedidos.at(-1);
  const mailUncao = m.reencaminharPedido(e, pUncao);
  assert.equal(mailUncao.para, dados.EMAIL_CARTORIO);
  assert.equal(mailUncao.cc, dados.EMAIL_GERAL);
  assert.equal(mailUncao.prioridade, 'alta');
  assert.equal(mailUncao.assunto, `[URGENTE · Unção dos Doentes] ${pUncao.id}`);
  assert.match(mailUncao.avisoRgpd, /clínicos/i);

  e = m.registarPedido(e, {
    tipo: 'uncao', origem: 'balcao', nome: 'Teresa (Exemplo)', contacto: '910 000 445',
    urgente: false
  }, 'secretariado', AGORA);
  const mailUncaoNormal = m.reencaminharPedido(e, e.pedidos.at(-1));
  assert.equal(mailUncaoNormal.cc, '');
  assert.equal(mailUncaoNormal.prioridade, 'normal');
  assert.match(mailUncaoNormal.assunto, /^\[Unção dos Doentes\]/);

  e = m.registarPedido(e, {
    tipo: 'acolhimento', origem: 'site', nome: 'Jorge (Exemplo)', contacto: 'jorge@exemplo.invalid',
    consentimentoRgpd: true
  }, 'secretariado', AGORA);
  const mailAcolhimento = m.reencaminharPedido(e, e.pedidos.at(-1));
  assert.equal(mailAcolhimento.para, dados.EMAIL_GERAL);
  assert.equal(mailAcolhimento.responderA, 'jorge@exemplo.invalid');

  e = m.registarPedido(e, {
    tipo: 'funeral', origem: 'telefone', nome: 'Família (Exemplo)', contacto: '910 000 446'
  }, 'secretariado', AGORA);
  const mailFuneral = m.reencaminharPedido(e, e.pedidos.at(-1));
  assert.equal(mailFuneral.para, dados.EMAIL_CARTORIO);
  assert.equal(mailFuneral.cc, dados.EMAIL_GERAL);
  assert.equal(mailFuneral.prioridade, 'alta');
  assert.match(mailFuneral.assunto, /^\[URGENTE · Funeral\]/);

  // 5. Crisma com subtipo e Missa em resumo_estruturado antes de alternar para aviso_minimo
  e = m.registarPedido(e, {
    tipo: 'crisma', origem: 'site', nome: 'Mariana (Exemplo)', contacto: '910 000 447',
    subtipo: 'Adultos', pormenores: 'Interesse no grupo de adultos.', consentimentoRgpd: true
  }, 'secretariado', AGORA);
  const pCrisma = e.pedidos.at(-1);
  const mailCrisma = m.reencaminharPedido(e, pCrisma);
  assert.equal(mailCrisma.para, dados.EMAIL_CARTORIO);
  assert.equal(mailCrisma.assunto, `[Crisma] ${pCrisma.id}`);
  assert.match(mailCrisma.corpo, /Tipo: Crisma \(Adultos\)/);

  e = m.registarPedido(e, missa({
    origem: 'site', nome: 'Helena Privada (Exemplo)', contacto: '910 000 555',
    emailContacto: 'helena@exemplo.invalid', intencao: 'Intenção muito confidencial',
    pormenores: 'Nota reservada pessoal', consentimentoRgpd: true
  }), 'secretariado', AGORA);
  const pMissa = e.pedidos.at(-1);
  const mailMissa = m.reencaminharPedido(e, pMissa);
  assert.equal(mailMissa.para, dados.EMAIL_CARTORIO);
  assert.equal(mailMissa.assunto, `[Missa] ${pMissa.id}`);
  assert.equal(mailMissa.responderA, 'helena@exemplo.invalid');
  assert.match(mailMissa.corpo, /Missa: 27\/12\/2026, 10h00 — Igreja Paroquial/);
  assert.match(mailMissa.corpo, /Tipo de intenção: Sufrágio/);
  assert.match(mailMissa.corpo, /Intenção: Intenção muito confidencial/);

  // 6. Modo aviso_minimo -> ZERO dados pessoais nem responderA pessoal
  const eMinimo = m.mudarModoEmail(e, 'aviso_minimo', 'paroco');
  for (const p of eMinimo.pedidos) {
    const mail = m.reencaminharPedido(eMinimo, p);
    assert.equal(mail.modo, 'aviso_minimo');
    assert.equal(mail.responderA, '');
    assert.ok(mail.corpo.includes(p.id));
    const serializado = `${mail.assunto}\n${mail.corpo}\n${mail.responderA}`;
    [p.nome, p.contacto, p.emailContacto, p.intencao, p.pormenores, p.subtipo].filter(Boolean).forEach((segredo) => {
      assert.equal(serializado.includes(segredo), false, `Expôs "${segredo}" em aviso_minimo`);
    });
  }
});

test('mudarModoEmail é reservado ao pároco, valida modo e mantém imutabilidade', () => {
  const e = novo();
  assert.equal(e.reencaminhamento.modoEmail, 'resumo_estruturado');
  assert.throws(() => m.mudarModoEmail(e, 'aviso_minimo', 'secretariado'), /pároco/);
  assert.throws(() => m.mudarModoEmail(e, 'desconhecido', 'paroco'), /modo/i);

  const antes = JSON.stringify(e);
  const atualizado = m.mudarModoEmail(e, 'aviso_minimo', 'paroco');
  assert.equal(atualizado.reencaminhamento.modoEmail, 'aviso_minimo');
  assert.equal(JSON.stringify(e), antes);
});

test('armazenamento migra automaticamente estado versao: 1 para versao: 2 preservando pedidos', () => {
  const estadoV1 = {
    versao: 1,
    pedidos: [
      {
        id: 'PED-2026-042',
        tipo: 'batizado',
        origem: 'site',
        estado: 'analise',
        nome: 'Pedido Antigo (Exemplo)',
        contacto: '000 000 042',
        pormenores: 'Guardado na versão 1.',
        responsavel: 'Ana (Exemplo)',
        criadoEm: '2026-12-10T10:00:00.000Z',
        historico: [{ em: '2026-12-10T10:00:00.000Z', autor: 'Site', tipo: 'registo', texto: 'Pedido recebido (Site)' }]
      }
    ],
    semanal: structuredClone(dados.SEMANAL),
    capelaSem: ['2026-12-27'],
    aviso: { ativo: true, texto: 'Aviso antigo' },
    movimentos: [
      { id: 'agrupamento-1246', nome: 'Agrupamento 1246', resumo: 'Resumo editado pelo Cartório.' },
      { id: 'movimento-personalizado', nome: 'Grupo Teste (Exemplo)', resumo: 'Criado na v1.' }
    ],
    especiais: [],
    boletim: {
      delegadoAte: '',
      rascunho: { titulo: 'T', texto: 'X' },
      publicado: null
    }
  };

  const mapa = new Map([[m.CHAVE, JSON.stringify(estadoV1)]]);
  const armazem = m.criarArmazem({
    getItem: (k) => mapa.get(k) ?? null,
    setItem: (k, v) => mapa.set(k, v)
  }, () => AGORA);

  const migrado = armazem.ler();
  assert.equal(migrado.versao, 2);
  assert.equal(migrado.pedidos.length, 1);
  assert.equal(migrado.pedidos[0].id, 'PED-2026-042');
  assert.equal(migrado.pedidos[0].nome, 'Pedido Antigo (Exemplo)');
  assert.deepEqual(migrado.reencaminhamento, { modoEmail: 'resumo_estruturado' });
  assert.deepEqual(migrado.emailsSimulados, []);
  assert.equal(migrado.aviso.texto, 'Aviso antigo');
  assert.deepEqual(migrado.capelaSem, ['2026-12-27']);

  const escuteiros = migrado.movimentos.find((x) => x.id === 'agrupamento-1246');
  assert.equal(escuteiros.resumo, 'Resumo editado pelo Cartório.');
  assert.equal(escuteiros.categoria, 'Juventude e Escutismo');
  assert.equal(escuteiros.exemplo, false);
  assert.equal(escuteiros.email, '');

  const personalizado = migrado.movimentos.find((x) => x.id === 'movimento-personalizado');
  assert.ok(dados.CATEGORIAS_MOVIMENTOS.includes(personalizado.categoria));
  assert.equal(personalizado.exemplo, false);

  // Estado v1 corrompido (sem boletim) continua a cair nos exemplos (versao 2)
  const { boletim, ...corrompidoV1 } = estadoV1;
  mapa.set(m.CHAVE, JSON.stringify(corrompidoV1));
  const fallback = m.criarArmazem({ getItem: (k) => mapa.get(k) ?? null, setItem() {} }, () => AGORA).ler();
  assert.equal(fallback.versao, 2);
  assert.equal(fallback.pedidos.length, 7);
});

test('guardarMovimento valida email, preserva ou atualiza exemplo e persiste categoria/email', () => {
  const base = novo();

  // Rejeita email inválido ao criar e ao editar
  assert.throws(
    () => m.guardarMovimento(base, { id: '', nome: 'Grupo (Exemplo)', resumo: 'Resumo', email: 'email-invalido' }),
    (erro) => Boolean(erro.campos.email)
  );
  assert.throws(
    () => m.guardarMovimento(base, { id: 'mar-solidario', nome: 'Mar Solidário', resumo: 'Resumo', email: 'sem-arroba' }),
    (erro) => Boolean(erro.campos.email)
  );

  // Criar movimento com categoria, email válido e exemplo: true
  let e = m.guardarMovimento(base, {
    id: '',
    nome: 'Grupo Coral (Exemplo)',
    resumo: 'Canto litúrgico.',
    categoria: 'Liturgia',
    email: 'coro@exemplo.invalid',
    exemplo: true
  });
  const criado = e.movimentos.at(-1);
  assert.equal(criado.categoria, 'Liturgia');
  assert.equal(criado.email, 'coro@exemplo.invalid');
  assert.equal(criado.exemplo, true);

  // Editar sem passar exemplo nem email preserva ambos os valores anteriores
  e = m.guardarMovimento(e, { id: criado.id, nome: criado.nome, resumo: 'Canto dominical.', categoria: 'Formação e Comunidade' });
  const aposPreservar = e.movimentos.find((x) => x.id === criado.id);
  assert.equal(aposPreservar.categoria, 'Formação e Comunidade');
  assert.equal(aposPreservar.email, 'coro@exemplo.invalid');
  assert.equal(aposPreservar.exemplo, true);

  // Confirmar movimento de exemplo (exemplo: false) e limpar email (email: '')
  e = m.guardarMovimento(e, { id: 'coro-paroquial', nome: 'Coro Paroquial', resumo: 'Confirmado.', exemplo: false, email: 'coro.oficial@exemplo.invalid' });
  const coro = e.movimentos.find((x) => x.id === 'coro-paroquial');
  assert.equal(coro.exemplo, false);
  assert.equal(coro.email, 'coro.oficial@exemplo.invalid');

  e = m.guardarMovimento(e, { id: 'coro-paroquial', nome: 'Coro Paroquial', resumo: 'Confirmado.', email: '' });
  assert.equal(e.movimentos.find((x) => x.id === 'coro-paroquial').email, '');
  const comPedido = m.registarPedido(e, {
    tipo: 'movimento', origem: 'site', nome: 'Rui (Exemplo)', contacto: '910 000 666',
    movimentoId: 'coro-paroquial', consentimentoRgpd: true
  }, 'secretariado', AGORA);
  assert.equal(m.reencaminharPedido(comPedido, comPedido.pedidos.at(-1)).para, dados.EMAIL_CARTORIO);
});

function armazemMemoria(agoraFn = () => AGORA) {
  const mapa = new Map();
  return m.criarArmazem({
    getItem: (k) => mapa.get(k) ?? null,
    setItem: (k, v) => mapa.set(k, v)
  }, agoraFn);
}

test('transporte em modo demo: grava pedido, gera email reencaminhado, regista histórico (máx. 30) e respeita aviso_minimo', async () => {
  let instante = new Date('2026-12-22T15:00:00Z');
  const armazem = armazemMemoria(() => instante);
  const transporte = criarTransporte({ modo: 'demo', armazem, agora: () => instante });

  const estadoAntes = armazem.ler();
  const snapshotAntes = JSON.stringify(estadoAntes);
  assert.equal(estadoAntes.pedidos.length, 7);
  assert.deepEqual(transporte.listarEmailsSimulados(), []);

  // 1. Submissão de Batismo pelo site com honeypot vazio
  const res1 = await transporte.submeterPedido({
    tipo: 'batizado',
    origem: 'site',
    nome: 'Sofia Demo (Exemplo)',
    contacto: '910 000 701',
    emailContacto: 'sofia.demo@exemplo.invalid',
    pormenores: 'Batismo no próximo mês.',
    consentimentoRgpd: true,
    website: '   '
  });

  assert.equal(res1.bloqueado, false);
  assert.equal(res1.entregueVia, 'demo');
  assert.equal(res1.pedido.id, 'PED-2026-008');
  assert.equal('website' in res1.pedido, false);
  assert.equal(res1.email.para, dados.EMAIL_CARTORIO);
  assert.equal(res1.email.assunto, '[Batizado] PED-2026-008');
  assert.equal(res1.email.responderA, 'sofia.demo@exemplo.invalid');
  assert.equal(res1.email.modo, 'resumo_estruturado');
  assert.equal(JSON.stringify(estadoAntes), snapshotAntes);

  assert.equal(armazem.ler().pedidos.length, 8);
  const historico1 = transporte.listarEmailsSimulados();
  assert.equal(historico1.length, 1);
  assert.deepEqual(historico1[0], {
    idPedido: 'PED-2026-008',
    enviadoEm: '2026-12-22T15:00:00.000Z',
    para: dados.EMAIL_CARTORIO,
    cc: '',
    assunto: '[Batizado] PED-2026-008',
    responderA: 'sofia.demo@exemplo.invalid',
    prioridade: 'normal',
    modo: 'resumo_estruturado',
    rotaLabel: 'Cartório Paroquial',
    corpo: res1.email.corpo
  });

  // Cópia devolvida por listarEmailsSimulados não muta o estado guardado
  historico1.push({ idPedido: 'FALSO' });
  assert.equal(transporte.listarEmailsSimulados().length, 1);

  // 2. Segunda submissão (Movimento Agrupamento 1246 -> via Cartório) fica no topo (mais recente primeiro)
  instante = new Date('2026-12-22T15:05:00Z');
  const res2 = await transporte.submeterPedido({
    tipo: 'movimento',
    origem: 'site',
    nome: 'Diogo Demo (Exemplo)',
    contacto: '910 000 702',
    movimentoId: 'agrupamento-1246',
    pormenores: 'Inscrição nos Escuteiros.',
    consentimentoRgpd: true
  });
  assert.equal(res2.email.para, dados.EMAIL_CARTORIO);
  assert.equal(res2.email.cc, '');
  const historico2 = transporte.listarEmailsSimulados();
  assert.equal(historico2.length, 2);
  assert.equal(historico2[0].idPedido, res2.pedido.id);
  assert.equal(historico2[1].idPedido, res1.pedido.id);

  // 3. Limite máximo de 30 entradas no histórico de emails simulados
  for (let i = 0; i < 30; i += 1) {
    instante = new Date(Date.UTC(2026, 11, 22, 16, i, 0));
    await transporte.submeterPedido({
      tipo: 'acolhimento',
      origem: 'site',
      nome: `Pessoa ${i} (Exemplo)`,
      contacto: `910 000 ${String(100 + i)}`,
      consentimentoRgpd: true
    });
  }
  const historicoCheio = transporte.listarEmailsSimulados();
  assert.equal(historicoCheio.length, 30);
  assert.equal(historicoCheio[0].idPedido, 'PED-2026-039');
  assert.equal(historicoCheio.some((e) => e.idPedido === res1.pedido.id), false);
  assert.equal(historicoCheio.some((e) => e.idPedido === res2.pedido.id), false);

  // 4. Modo aviso_minimo no estado também é respeitado pelo transporte
  armazem.guardar(m.mudarModoEmail(armazem.ler(), 'aviso_minimo', 'paroco'));
  instante = new Date('2026-12-22T17:00:00Z');
  const resMin = await transporte.submeterPedido({
    tipo: 'certidao',
    origem: 'site',
    nome: 'Clara Privada (Exemplo)',
    contacto: '910 000 999',
    emailContacto: 'clara@exemplo.invalid',
    pormenores: 'Certidão confidencial',
    consentimentoRgpd: true
  });
  assert.equal(resMin.email.modo, 'aviso_minimo');
  assert.equal(resMin.email.responderA, '');
  const topo = transporte.listarEmailsSimulados()[0];
  assert.equal(topo.modo, 'aviso_minimo');
  assert.equal(topo.corpo.includes('Clara Privada'), false);
  assert.equal(topo.corpo.includes('910 000 999'), false);
});

test('transporte bloqueia silenciosamente honeypot preenchido sem alterar armazém nem chamar fetchFn', async () => {
  const armazem = armazemMemoria();
  const demo = criarTransporte({ modo: 'demo', armazem, agora: () => AGORA });

  const bloqueadoDemo = await demo.submeterPedido({
    tipo: 'batizado',
    origem: 'site',
    nome: 'Bot Spam (Exemplo)',
    contacto: 'spam@exemplo.invalid',
    consentimentoRgpd: false,
    website: 'http://spam.invalid'
  });

  assert.deepEqual(bloqueadoDemo, {
    bloqueado: true,
    pedido: null,
    email: null,
    entregueVia: 'honeypot'
  });
  assert.equal(armazem.ler().pedidos.length, 7);
  assert.equal(demo.listarEmailsSimulados().length, 0);

  let chamadasFetch = 0;
  const prod = criarTransporte({
    modo: 'producao',
    armazem,
    endpoint: 'https://paroquiaspedroesjoao.pt/api/pedidos',
    fetchFn: async () => {
      chamadasFetch += 1;
      return { ok: true, status: 202 };
    },
    agora: () => AGORA
  });

  const bloqueadoProd = await prod.submeterPedido({
    tipo: 'batizado',
    origem: 'site',
    nome: 'Bot Spam 2 (Exemplo)',
    contacto: '000',
    consentimentoRgpd: true,
    website: '  https://bot.invalid  '
  });

  assert.deepEqual(bloqueadoProd, {
    bloqueado: true,
    pedido: null,
    email: null,
    entregueVia: 'honeypot'
  });
  assert.equal(chamadasFetch, 0);
  assert.equal(armazem.ler().pedidos.length, 7);
});

test('transporte em modo producao envia POST JSON sem segredos, valida localmente e trata erros HTTP', async () => {
  const armazem = armazemMemoria();
  const pedidosRecebidos = [];
  const fetchMock = async (url, init) => {
    pedidosRecebidos.push({ url, init });
    return { ok: true, status: 202 };
  };

  const prod = criarTransporte({
    modo: 'producao',
    armazem,
    endpoint: 'https://paroquiaspedroesjoao.pt/api/pedidos',
    fetchFn: fetchMock,
    agora: () => AGORA
  });

  // 1. Submissão válida envia POST JSON { pedido, reencaminhamento } sem cabeçalhos de segredo
  const res = await prod.submeterPedido({
    tipo: 'batizado',
    origem: 'site',
    nome: 'Miguel Produção (Exemplo)',
    contacto: '910 000 801',
    emailContacto: 'miguel@exemplo.invalid',
    pormenores: 'Batismo em julho.',
    consentimentoRgpd: true,
    website: ''
  });

  assert.equal(res.bloqueado, false);
  assert.equal(res.entregueVia, 'http');
  assert.equal(res.pedido.id, 'PED-2026-008');
  assert.equal('website' in res.pedido, false);
  assert.equal(res.email.para, dados.EMAIL_CARTORIO);
  assert.equal(armazem.ler().pedidos.length, 7);

  assert.equal(pedidosRecebidos.length, 1);
  const { url, init } = pedidosRecebidos[0];
  assert.equal(url, 'https://paroquiaspedroesjoao.pt/api/pedidos');
  assert.equal(init.method, 'POST');
  assert.deepEqual(init.headers, {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  });
  assert.equal(
    Object.keys(init.headers).some((h) => /auth|key|token|secret|cookie/i.test(h)),
    false
  );
  const corpo = JSON.parse(init.body);
  assert.deepEqual(Object.keys(corpo).sort(), ['pedido', 'reencaminhamento']);
  assert.equal(corpo.pedido.id, 'PED-2026-008');
  assert.equal('website' in corpo.pedido, false);
  assert.equal(corpo.reencaminhamento.para, dados.EMAIL_CARTORIO);
  assert.equal(corpo.reencaminhamento.responderA, 'miguel@exemplo.invalid');

  // 2. Endpoint relativo (/api/pedidos) também é aceite e funciona sem passar armazem explícito
  const prodRelativo = criarTransporte({
    modo: 'producao',
    endpoint: '/api/pedidos',
    fetchFn: fetchMock,
    agora: () => AGORA
  });
  const resRel = await prodRelativo.submeterPedido({
    tipo: 'acolhimento',
    origem: 'site',
    nome: 'Luísa (Exemplo)',
    contacto: '910 000 802',
    consentimentoRgpd: true
  });
  assert.equal(resRel.entregueVia, 'http');
  assert.equal(pedidosRecebidos[1].url, '/api/pedidos');

  // 3. Validação local falha antes de chamar fetchFn (preservando erro.campos)
  let chamadasInvalido = 0;
  const prodValidacao = criarTransporte({
    modo: 'producao',
    armazem,
    endpoint: '/api/pedidos',
    fetchFn: async () => {
      chamadasInvalido += 1;
      return { ok: true, status: 200 };
    },
    agora: () => AGORA
  });
  await assert.rejects(
    () => prodValidacao.submeterPedido({
      tipo: 'batizado',
      origem: 'site',
      nome: '',
      contacto: '910 000 803',
      consentimentoRgpd: false
    }),
    (erro) => Boolean(erro.campos?.nome && erro.campos?.consentimentoRgpd)
  );
  assert.equal(chamadasInvalido, 0);

  // 4. Endpoint em falta ou inválido falha com mensagem clara em pt-PT
  const prodSemEndpoint = criarTransporte({ modo: 'producao', armazem, endpoint: '', fetchFn: fetchMock, agora: () => AGORA });
  await assert.rejects(
    () => prodSemEndpoint.submeterPedido({ tipo: 'acolhimento', origem: 'site', nome: 'A', contacto: '000', consentimentoRgpd: true }),
    /endereço|configurado/i
  );

  const prodEndpointMau = criarTransporte({ modo: 'producao', armazem, endpoint: 'javascript:alert(1)', fetchFn: fetchMock, agora: () => AGORA });
  await assert.rejects(
    () => prodEndpointMau.submeterPedido({ tipo: 'acolhimento', origem: 'site', nome: 'A', contacto: '000', consentimentoRgpd: true }),
    /endereço|inválido/i
  );

  // 5. Respostas HTTP não-OK (500, 429) e falha de rede devolvem erro legível em pt-PT
  const prod500 = criarTransporte({
    modo: 'producao',
    armazem,
    endpoint: '/api/pedidos',
    fetchFn: async () => ({ ok: false, status: 500 }),
    agora: () => AGORA
  });
  await assert.rejects(
    () => prod500.submeterPedido({ tipo: 'acolhimento', origem: 'site', nome: 'A', contacto: '000', consentimentoRgpd: true }),
    /não foi possível enviar.*500/i
  );

  const prod429 = criarTransporte({
    modo: 'producao',
    armazem,
    endpoint: '/api/pedidos',
    fetchFn: async () => ({ ok: false, status: 429 }),
    agora: () => AGORA
  });
  await assert.rejects(
    () => prod429.submeterPedido({ tipo: 'acolhimento', origem: 'site', nome: 'A', contacto: '000', consentimentoRgpd: true }),
    /demasiados pedidos/i
  );

  const prodRede = criarTransporte({
    modo: 'producao',
    armazem,
    endpoint: '/api/pedidos',
    fetchFn: async () => { throw new TypeError('Failed to fetch'); },
    agora: () => AGORA
  });
  await assert.rejects(
    () => prodRede.submeterPedido({ tipo: 'acolhimento', origem: 'site', nome: 'A', contacto: '000', consentimentoRgpd: true }),
    /não foi possível contactar/i
  );

  // 6. Modo aviso_minimo em produção envia reencaminhamento sem dados pessoais no corpo do email
  const armazemMin = armazemMemoria();
  armazemMin.guardar(m.mudarModoEmail(armazemMin.ler(), 'aviso_minimo', 'paroco'));
  let corpoMinRecebido = null;
  const prodMin = criarTransporte({
    modo: 'producao',
    armazem: armazemMin,
    endpoint: '/api/pedidos',
    fetchFn: async (_url, init) => {
      corpoMinRecebido = JSON.parse(init.body);
      return { ok: true, status: 202 };
    },
    agora: () => AGORA
  });
  await prodMin.submeterPedido({
    tipo: 'batizado',
    origem: 'site',
    nome: 'Duarte Privado (Exemplo)',
    contacto: '910 000 888',
    emailContacto: 'duarte@exemplo.invalid',
    pormenores: 'Informação pessoal reservada.',
    consentimentoRgpd: true
  });
  assert.equal(corpoMinRecebido.reencaminhamento.modo, 'aviso_minimo');
  assert.equal(corpoMinRecebido.reencaminhamento.responderA, '');
  assert.equal(corpoMinRecebido.reencaminhamento.corpo.includes('Duarte Privado'), false);
  assert.equal(corpoMinRecebido.reencaminhamento.corpo.includes('910 000 888'), false);

  // 7. Validação falhada em modo demo não altera armazém nem emails simulados
  const demoVal = criarTransporte({ modo: 'demo', armazem: armazemMemoria(), agora: () => AGORA });
  await assert.rejects(
    () => demoVal.submeterPedido({ tipo: 'batizado', origem: 'site', nome: 'Sem RGPD', contacto: '000', consentimentoRgpd: false }),
    (erro) => Boolean(erro.campos?.consentimentoRgpd)
  );
  assert.equal(demoVal.listarEmailsSimulados().length, 0);

  // 8. Modo de transporte desconhecido é recusado
  assert.throws(() => criarTransporte({ modo: 'smtp-direto', armazem }), /modo de transporte/i);
});


/* ---------- Correções da revisão do PR #11 ---------- */

test('Cartório fecha nos feriados nacionais, fixos e móveis, sem ser preciso criar um horário especial', () => {
  const base = { ...novo(), especiais: [] };
  const cartorio = (d) => m.horarioDoDia(base, d).cartorio;
  for (const feriado of ['2026-12-25', '2027-01-01', '2027-03-26', '2027-05-27', '2027-06-10', '2028-04-14', '2028-04-25', '2028-06-15']) {
    assert.equal(cartorio(feriado), 'Fechado', feriado);
  }
  for (const util of ['2026-12-24', '2027-03-25', '2027-05-26', '2028-04-17']) {
    assert.notEqual(cartorio(util), 'Fechado', util);
  }

  /* Sexta-feira de Natal às 11h00: fechado, e só reabre na segunda */
  const natal = m.estadoCartorio(base, new Date('2026-12-25T11:00:00Z'));
  assert.equal(natal.aberto, false);
  assert.equal(natal.proximoDia, '2026-12-28');

  /* Criar o horário especial de Natal sem assinalar «Cartório fechado» não o reabre */
  const comMissas = m.guardarEspecial(base, { data: '2026-12-25', nome: 'Natal', missas: '12h00', cartorioFechado: false });
  assert.equal(m.horarioDoDia(comMissas, '2026-12-25').cartorio, 'Fechado');
});

test('dias úteis não contam feriados', () => {
  assert.equal(m.diasUteisDesde({ ...novo(), especiais: [] }, '2026-12-24', '2026-12-28'), 1);
});

test('nenhum guia de Sacramento tem horas escritas à mão', () => {
  const comHoras = dados.SACRAMENTOS.filter((s) => /\d{1,2}h\d{2}/.test(JSON.stringify(s))).map((s) => s.id);
  assert.deepEqual(comHoras, []);
});

test('o armazém e o transporte dizem se o pedido ficou mesmo guardado', async () => {
  const mapa = new Map();
  const normal = m.criarArmazem({ getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) }, () => AGORA);
  const bloqueado = m.criarArmazem({ getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } }, () => AGORA);
  assert.equal(normal.guardar(normal.ler()), true);
  assert.equal(bloqueado.guardar(bloqueado.ler()), false);

  const pedido = { tipo: 'certidao', origem: 'site', nome: 'A (Exemplo)', contacto: '000', consentimentoRgpd: true };
  for (const [armazem, guardado] of [[normal, true], [bloqueado, false]]) {
    const resultado = await criarTransporte({ armazem, agora: () => AGORA }).submeterPedido(pedido);
    assert.equal(resultado.guardado, guardado);
  }
});

test('produção recusa enviar dados pessoais por http:// e não chega a contactar o servidor', async () => {
  const chamadas = [];
  const enviar = (endpoint) => criarTransporte({
    modo: 'producao',
    endpoint,
    agora: () => AGORA,
    fetchFn: async (url) => { chamadas.push(url); return { ok: true, status: 202 }; }
  }).submeterPedido({ tipo: 'certidao', origem: 'site', nome: 'A (Exemplo)', contacto: '000', consentimentoRgpd: true });
  await assert.rejects(() => enviar('http://exemplo.invalid/api'), /https:\/\//);
  assert.deepEqual(chamadas, []);
  await enviar('https://exemplo.invalid/api');
  assert.deepEqual(chamadas, ['https://exemplo.invalid/api']);
});

test('Capela do Livramento: sem calendário confirmado, os textos não prometem Missa numa data', () => {
  const textos = (e, hoje) => Object.values(estadoCapelaDomingo(e, hoje)).join(' | ');
  for (const hoje of [HOJE, '2026-12-27']) {
    const texto = textos(novo(), hoje);
    assert.match(texto, /10h30, de 15 em 15 dias/);
    assert.match(texto, /confirme no Cartório/);
    assert.doesNotMatch(texto, /27|dezembro|Hoje/);
  }
  const semMissa = m.mudarCapela(novo(), '2026-12-27', false);
  assert.match(textos(semMissa, HOJE), /Sem Missa em dom\. 27\/12/);
  assert.match(textos(semMissa, '2026-12-27'), /Sem Missa hoje/);
});

/* ---------- Natal e Ano Novo por confirmar ---------- */

test('Natal, Ano Novo e as vésperas não prometem as horas da semana enquanto não houver horário especial', () => {
  const base = { ...novo(), especiais: [] };
  for (const [dia, nome] of [['2026-12-25', 'Natal'], ['2027-01-01', 'Ano Novo'], ['2027-12-25', 'Natal']]) {
    assert.equal(m.diaPorConfirmar(base, dia), nome);
    assert.deepEqual(m.missasDoDia(base, dia), [], dia);
    assert.equal(m.horarioDoDia(base, dia).porConfirmar, nome);
    assert.equal(m.horarioDoDia(base, dia).lausperene, 'A confirmar com a paróquia');
    assert.equal(m.horarioDoDia(base, dia).cartorio, 'Fechado');
  }
  for (const [dia, nome] of [['2026-12-24', 'Véspera de Natal'], ['2026-12-31', 'Véspera de Ano Novo']]) {
    assert.equal(m.diaPorConfirmar(base, dia), nome);
    assert.deepEqual(m.missasDoDia(base, dia), [], dia);
    assert.equal(m.horarioDoDia(base, dia).lausperene, 'A confirmar com a paróquia');
    assert.equal(m.horarioDoDia(base, dia).cartorio, 'A confirmar com a paróquia');
  }
  for (const dia of ['2026-12-23', '2026-12-26', '2026-12-30', '2027-01-02', '2026-12-08']) {
    assert.equal(m.diaPorConfirmar(base, dia), '', dia);
    assert.ok(m.missasDoDia(base, dia).length > 0, dia);
  }
});

test('criar o horário especial no Cartório confirma o dia de Natal', () => {
  const e = m.guardarEspecial({ ...novo(), especiais: [] }, { data: '2026-12-25', nome: 'Natal', missas: '11h30', lausperene: '' });
  assert.equal(m.diaPorConfirmar(e, '2026-12-25'), '');
  assert.deepEqual(m.missasDoDia(e, '2026-12-25').map((x) => x.hora), ['11h30']);
  assert.equal(m.horarioDoDia(e, '2026-12-25').lausperene, '');
  assert.deepEqual(m.especiaisEmDestaque(e, '2026-12-24').map((x) => [x.data, Boolean(x.porConfirmar)]), [['2026-12-24', true], ['2026-12-25', false], ['2026-12-31', true], ['2027-01-01', true]]);
  assert.equal(formatarProximaMissa(m.proximaMissa(e, new Date('2026-12-25T09:00:00Z'))), 'Hoje às 11h30 (Natal)');
});

test('a próxima Missa anuncia o Natal por confirmar em vez de o saltar', () => {
  const base = { ...novo(), especiais: [] };
  const texto = (instante) => formatarProximaMissa(m.proximaMissa(base, new Date(instante)));
  assert.equal(texto('2026-12-23T12:00:00Z'), 'Hoje às 19h00');
  assert.equal(texto('2026-12-23T20:00:00Z'), 'Amanhã, Véspera de Natal: horário a confirmar');
  assert.equal(texto('2026-12-24T20:00:00Z'), 'Hoje, Véspera de Natal: horário a confirmar');
  assert.equal(texto('2026-12-25T11:00:00Z'), 'Hoje, Natal: horário a confirmar');
  assert.equal(texto('2026-12-26T00:10:00Z'), 'Hoje às 19h00');
  assert.equal(texto('2027-01-01T09:00:00Z'), 'Hoje, Ano Novo: horário a confirmar');
  assert.equal(m.proximaMissa(base, new Date('2026-12-24T20:00:00Z'), { soConfirmadas: true }).data, '2026-12-26');

  /* Versão curta, para o azulejo: sem o nome do dia, que pode ser comprido */
  const curto = (estado, instante) => formatarProximaMissa(m.proximaMissa(estado, new Date(instante)), { curto: true });
  assert.equal(curto(base, '2026-12-30T20:00:00Z'), 'Amanhã: horário a confirmar');
  assert.equal(curto(base, '2026-12-23T12:00:00Z'), 'Hoje às 19h00');
  const festa = m.guardarEspecial(base, { data: '2027-02-02', nome: 'Festa com um nome muito comprido (Exemplo)', missas: '12h00' });
  assert.equal(curto(festa, '2027-02-02T09:00:00Z'), 'Hoje às 12h00');
});

test('os dias por confirmar aparecem nos avisos desde 15 dias antes e saem depois da data', () => {
  const base = { ...novo(), especiais: [] };
  const nomes = (dia) => m.especiaisEmDestaque(base, dia).map((x) => x.nome);
  assert.deepEqual(nomes('2026-12-08'), []);
  assert.deepEqual(nomes('2026-12-09'), ['Véspera de Natal']);
  assert.deepEqual(nomes('2026-12-24'), ['Véspera de Natal', 'Natal', 'Véspera de Ano Novo', 'Ano Novo']);
  assert.deepEqual(nomes('2026-12-26'), ['Véspera de Ano Novo', 'Ano Novo']);
  assert.deepEqual(nomes('2027-01-02'), []);
});

test('não se marca uma intenção para um dia por confirmar, e o erro diz porquê', () => {
  assert.throws(
    () => m.registarPedido({ ...novo(), especiais: [] }, missa({ data: '2026-12-25', hora: '19h00' }), 'secretariado', AGORA),
    (e) => /horário deste dia \(Natal\) ainda está por confirmar/i.test(e.campos.data)
  );
});

test('nas vésperas o Cartório não aparece aberto nem fechado: está por confirmar', () => {
  const base = { ...novo(), especiais: [] };
  const vespera = m.estadoCartorio(base, new Date('2026-12-24T11:00:00Z'));
  assert.equal(vespera.aberto, false);
  assert.equal(vespera.porConfirmar, true);
  assert.equal(vespera.horarioHoje, 'A confirmar com a paróquia');

  /* Na noite anterior, a próxima abertura é anunciada sem horas */
  const noiteAntes = m.estadoCartorio(base, new Date('2026-12-23T19:00:00Z'));
  assert.deepEqual([noiteAntes.proximoDia, noiteAntes.proximoHorario], ['2026-12-24', 'a confirmar']);

  /* Com horário especial, volta a dizer se está aberto */
  const comHorario = m.guardarEspecial(base, { data: '2026-12-24', nome: 'Véspera de Natal', missas: '18h00', cartorioFechado: false });
  assert.equal(m.estadoCartorio(comHorario, new Date('2026-12-24T11:00:00Z')).aberto, true);
});

test('num domingo por confirmar, a Capela não aparece como «sem Missa»', () => {
  const base = { ...novo(), especiais: [] };
  assert.equal(estadoCapelaDomingo(base, '2028-12-22').etiqueta, 'A confirmar no Cartório');
  assert.equal(estadoCapelaDomingo(m.mudarCapela(base, '2028-12-24', false), '2028-12-22').etiqueta, 'Domingo sem Missa na Capela');
});

test('Tríduo Pascal (Quinta, Sexta e Sábado Santo) está por confirmar no motor até haver horário especial', () => {
  const base = { ...novo(), especiais: [] };
  /* Em 2027, a Páscoa é a 28 de março */
  for (const [dia, nome, cartorioEsperado] of [
    ['2027-03-25', 'Quinta-feira Santa', 'A confirmar com a paróquia'],
    ['2027-03-26', 'Sexta-feira Santa', 'Fechado'],
    ['2027-03-27', 'Sábado Santo', 'Fechado']
  ]) {
    assert.equal(m.diaPorConfirmar(base, dia), nome, dia);
    assert.deepEqual(m.missasDoDia(base, dia), [], dia);
    assert.equal(m.horarioDoDia(base, dia).lausperene, 'A confirmar com a paróquia', dia);
    assert.equal(m.horarioDoDia(base, dia).cartorio, cartorioEsperado, dia);
  }
  /* Não se marca intenção de Missa em Sexta-feira Santa sem horário especial */
  assert.throws(
    () => m.registarPedido(base, missa({ data: '2027-03-26', hora: '10h00' }), 'secretariado', new Date('2027-03-20T10:00:00Z')),
    (e) => /Sexta-feira Santa/.test(e.campos.data)
  );
  /* Criar horário especial para a Vigília Pascal substitui o aviso */
  const vigilia = m.guardarEspecial(base, { data: '2027-03-27', nome: 'Vigília Pascal', missas: '21h30', lausperene: '', cartorioFechado: true });
  assert.equal(m.diaPorConfirmar(vigilia, '2027-03-27'), '');
  assert.deepEqual(m.missasDoDia(vigilia, '2027-03-27').map((x) => x.hora), ['21h30']);
});

test('estadoInicial nunca cria pedidos sem Missa nem sobrescreve dias por confirmar (2026–2033)', () => {
  const semEspeciais = { especiais: [] };
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2034, 0, 1); t += 86400000) {
    const agora = new Date(t + 12 * 3600000);
    const hoje = m.hojeEmLisboa(agora);
    const e = m.estadoInicial(agora);
    assert.deepEqual(
      e.pedidos.filter((p) => m.perdeuMissa(e, p, hoje)),
      [],
      `pedido inicial sem Missa em ${hoje}`
    );
    assert.equal(
      m.diaPorConfirmar(semEspeciais, e.especiais[0].data),
      '',
      `especial de exemplo sobrescreve dia por confirmar em ${hoje} (${e.especiais[0].data})`
    );
  }
});

test('na Sexta-feira Santa diz-se que não há Missa, em vez de prometer um horário', () => {
  const base = { ...novo(), especiais: [] };
  assert.equal(m.celebracaoSemMissa(base, '2027-03-26'), 'Celebração da Paixão');
  for (const dia of ['2027-03-25', '2027-03-27', '2026-12-25', '2027-03-24']) assert.equal(m.celebracaoSemMissa(base, dia), '', dia);
  assert.equal(textoPorConfirmar(m.horarioDoDia(base, '2027-03-26').semMissa), 'Não há Missa. Celebração da Paixão a confirmar com a paróquia');
  assert.equal(textoPorConfirmar(m.horarioDoDia(base, '2027-03-27').semMissa), 'Horário a confirmar com a paróquia');
  assert.deepEqual(m.especiaisEmDestaque(base, '2027-03-25').map((x) => x.semMissa), ['', 'Celebração da Paixão', '']);

  /* A próxima Missa salta a Sexta-feira e anuncia o Sábado Santo */
  const texto = (instante) => formatarProximaMissa(m.proximaMissa(base, new Date(instante)));
  assert.equal(texto('2027-03-25T12:00:00Z'), 'Hoje, Quinta-feira Santa: horário a confirmar');
  assert.equal(texto('2027-03-26T09:00:00Z'), 'Amanhã, Sábado Santo: horário a confirmar');
  assert.throws(
    () => m.registarPedido(base, missa({ data: '2027-03-26', hora: '10h00' }), 'secretariado', new Date('2027-03-20T10:00:00Z')),
    (e) => /Sexta-feira Santa\) não há Missa/.test(e.campos.data)
  );

  /* O horário especial do Cartório tem sempre a última palavra */
  const paixao = m.guardarEspecial(base, { data: '2027-03-26', nome: 'Paixão do Senhor', missas: '', lausperene: '', cartorioFechado: true });
  assert.equal(m.celebracaoSemMissa(paixao, '2027-03-26'), '');
});

test('um ano a meio de escrever, ou só com dois algarismos, não rebenta as páginas', () => {
  const base = { ...novo(), especiais: [] };
  assert.match(m.pascoa(27), /^0027-0[34]-\d\d$/);
  for (const dia of ['0002-12-02', '0020-05-26', '0027-12-02', '0202-01-10']) {
    assert.equal(m.diaPorConfirmar(base, dia), '', dia);
    assert.doesNotThrow(() => m.missasDoDia(base, dia), dia);
    assert.doesNotThrow(() => m.horarioDoDia(base, dia), dia);
    assert.throws(() => m.registarPedido(base, missa({ data: dia, hora: '10h00' }), 'secretariado', AGORA), (e) => /a partir de hoje/.test(e.campos.data));
  }
});

test('datas impossíveis no calendário (ex.: 31 de fevereiro ou 31 de abril) são recusadas', () => {
  const base = novo();
  for (const invalida of ['2027-02-31', '2027-04-31', '2027-02-29']) {
    assert.throws(() => m.guardarEspecial(base, { data: invalida, nome: 'Teste', missas: '10h00' }), /data/, invalida);
    assert.throws(() => m.delegar(base, invalida, 'paroco', AGORA), /data/, invalida);
    assert.throws(() => m.registarPedido(base, missa({ data: invalida, hora: '10h00' }), 'secretariado', AGORA), (e) => /a partir de hoje/.test(e.campos.data), invalida);
  }
  assert.doesNotThrow(() => m.guardarEspecial(base, { data: '2028-02-29', nome: 'Ano bissexto', missas: '10h00' }));
});

test('armazém rejeita estado semanal incompleto em localStorage e proximoCodigo ignora códigos malformados', () => {
  const estragado = {
    getItem: () => JSON.stringify({
      versao: 2,
      pedidos: [],
      especiais: [],
      capelaSem: [],
      movimentos: [],
      semanal: { missas: [[], [], [], [], [], [], []] },
      aviso: { ativo: false, texto: '' },
      boletim: { rascunho: { titulo: '', texto: '' }, publicado: null, delegadoAte: '' },
      reencaminhamento: { modoEmail: 'resumo_estruturado' },
      emailsSimulados: []
    }),
    setItem: () => {}
  };
  const lido = m.criarArmazem(estragado, () => AGORA).ler();
  assert.doesNotThrow(() => m.horarioDoDia(lido, '2026-12-22'));
  assert.equal(lido.semanal.lausperene.length, 7);

  const comIdEstranho = novo();
  comIdEstranho.pedidos.push({ ...comIdEstranho.pedidos[0], id: 'PED-2026-ABC' });
  const depois = m.registarPedido(
    comIdEstranho,
    { tipo: 'certidao', origem: 'balcao', nome: 'Teste (Exemplo)', contacto: '000 000 099' },
    'secretariado',
    AGORA
  );
  assert.match(depois.pedidos.at(-1).id, /^PED-2026-\d{3}$/);
});

