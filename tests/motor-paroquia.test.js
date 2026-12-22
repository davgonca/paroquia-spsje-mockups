import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../shared/motor-paroquia.js';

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
  let e = m.guardarEspecial({ ...novo(), especiais: [] }, { data: '2027-01-06', nome: 'A', missas: '10h00' });
  assert.equal(m.especiaisEmDestaque(e, '2026-12-21').length, 0);
  assert.equal(m.especiaisEmDestaque(e, '2026-12-22').length, 1);
  assert.equal(m.especiaisEmDestaque(e, '2027-01-06').length, 1);
  assert.equal(m.especiaisEmDestaque(e, '2027-01-07').length, 0);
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
  assert.throws(() => m.guardarMissasDaSemana(e, 1, '19:00'), /10h00/);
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
