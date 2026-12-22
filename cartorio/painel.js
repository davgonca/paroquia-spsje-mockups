/* Interface do Painel do Cartório. As regras estão em shared/motor-paroquia.js. */
import * as motor from '../shared/motor-paroquia.js';
import { CAPELA } from '../shared/paroquia-data.js';

const { TIPOS, ESTADOS, INTENCOES, EQUIPA, PAPEIS } = motor;
const $ = (id) => document.getElementById(id);
const agora = () => new Date();
const hoje = () => motor.hojeEmLisboa(agora());

const armazem = motor.criarArmazem({
  getItem: (chave) => window.localStorage.getItem(chave),
  setItem: (chave, valor) => window.localStorage.setItem(chave, valor)
}, agora);

let estado = armazem.ler();
const vista = { papel: 'secretariado', mostrar: 'todos', tipo: '', meus: false, pedido: null };
const rascunhos = new Map();

/* ---------- Texto e datas ---------- */

const CHEGOU = { site: 'pelo site', telefone: 'por telefone', balcao: 'ao balcão' };
const DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const HISTORICO = { registo: '', estado: '', responsavel: '', missa: '', nota: 'Nota interna: ', resposta: 'Resposta: ' };

const formato = (opcoes, timeZone) => {
  const f = new Intl.DateTimeFormat('pt-PT', { ...opcoes, timeZone });
  return (data) => f.format(data);
};
const diaPorExtenso = formato({ weekday: 'long', day: 'numeric', month: 'long' }, 'UTC');
const momentoDia = formato({ day: 'numeric', month: 'short' }, 'Europe/Lisbon');
const momento = formato({ day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }, 'Europe/Lisbon');
const dia = (iso) => diaPorExtenso(new Date(iso + 'T00:00:00Z'));
const diaTitulo = (iso) => dia(iso).replace(/^./, (letra) => letra.toUpperCase());
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const listar = (partes) => new Intl.ListFormat('pt-PT').format(partes);
const missaValor = (m) => `${m.hora}|${m.local}`;
const missaTexto = (m) => `${m.hora}, ${m.local}`;
const deMissaValor = (valor) => {
  const [hora = '', local = ''] = valor.split('|');
  return { hora, local };
};

/* ---------- Construção da página: só texto, nunca HTML ---------- */

function h(tag, props = {}, ...filhos) {
  const el = document.createElement(tag);
  Object.entries(props).forEach(([nome, valor]) => {
    if (valor === false || valor === undefined) return;
    if (nome.startsWith('on')) el.addEventListener(nome.slice(2), valor);
    else if (nome in el && !nome.includes('-')) el[nome] = valor;
    else el.setAttribute(nome, valor === true ? '' : valor);
  });
  el.append(...filhos.flat().filter((f) => f !== null && f !== undefined && f !== false));
  return el;
}

const opcoes = (pares, escolhida) => pares.map(([value, texto]) => h('option', { value, selected: value === escolhida }, texto));

function campo(id, rotulo, controlo, dica) {
  controlo.id = id;
  return h('div', { className: 'campo' }, h('label', { htmlFor: id }, rotulo), controlo, dica && h('p', { className: 'dica' }, dica));
}

function opcoesDeMissa(data, escolhida, lista = motor.missasDisponiveis(estado, data, agora())) {
  if (!data) return opcoes([['', 'Escolha primeiro o dia']]);
  if (!lista.length) return opcoes([['', 'Não há Missa neste dia']]);
  return opcoes(lista.map((m) => [missaValor(m), missaTexto(m) + (m.local === CAPELA ? ' (de 15 em 15 dias)' : '')]), escolhida);
}

/* ---------- Mensagens e erros ---------- */

let relogio = 0;
function anunciar(mensagem) {
  $('anuncio').textContent = mensagem;
  clearTimeout(relogio);
  relogio = setTimeout(() => { $('anuncio').textContent = ''; }, 8000);
}

function limparErros(form) {
  form.querySelectorAll('.erro').forEach((el) => el.remove());
  form.querySelectorAll('[aria-invalid]').forEach((el) => {
    el.removeAttribute('aria-invalid');
    const resto = (el.getAttribute('aria-describedby') ?? '').split(' ').filter((id) => id && !id.startsWith('erro-'));
    if (resto.length) el.setAttribute('aria-describedby', resto.join(' '));
    else el.removeAttribute('aria-describedby');
  });
}

function mostrarErros(form, falha) {
  const errados = [...form.elements].filter((el) => el.name && falha.campos[el.name]);
  errados.forEach((el) => {
    const id = `erro-${el.id}`;
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', `${id} ${el.getAttribute('aria-describedby') ?? ''}`.trim());
    (el.closest('.campo') ?? el.parentElement).append(h('p', { className: 'erro', id }, falha.campos[el.name]));
  });
  if (errados.length) errados[0].focus();
  else anunciar(falha.message);
}

/* Lê sempre o estado mais recente: outro separador do navegador pode tê-lo mudado */
function executar(form, operacao, mensagem) {
  if (form) limparErros(form);
  try {
    estado = operacao(armazem.ler());
  } catch (falha) {
    if (!falha.campos) throw falha;
    if (form) mostrarErros(form, falha);
    else anunciar(falha.message);
    return false;
  }
  armazem.guardar(estado);
  desenhar();
  if (mensagem) anunciar(mensagem);
  return true;
}

function aoSubmeter(form, acao) {
  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    acao(Object.fromEntries(new FormData(form)), evento.submitter);
  });
}

/* ---------- Separador 1: lista ---------- */

function desenharContadores() {
  const contagem = motor.contarPorEstado(estado.pedidos);
  const parados = estado.pedidos.filter((p) => motor.estaSemResposta(estado, p, hoje())).length;
  const botoes = [
    ['todos', 'Todos', estado.pedidos.length],
    ...Object.entries(ESTADOS).map(([chave, nome]) => [chave, nome, contagem[chave]]),
    ['parados', 'Sem resposta', parados]
  ];
  $('contadores').replaceChildren(...botoes.map(([chave, nome, total]) => h('button', {
    type: 'button', id: `mostrar-${chave}`, 'aria-pressed': String(vista.mostrar === chave),
    onclick: () => { vista.mostrar = chave; desenhar(); }
  }, `${nome} `, h('strong', {}, String(total)))));
  $('total-novos').textContent = contagem.novo ? plural(contagem.novo, 'novo', 'novos') : '';
}

function alertasDe(pedido) {
  const criado = motor.hojeEmLisboa(new Date(pedido.criadoEm));
  return [
    motor.eUrgente(pedido) && h('span', { className: 'alerta alerta--urgente' }, 'Urgente'),
    motor.estaSemResposta(estado, pedido, hoje()) && h('span', { className: 'alerta' },
      `Sem resposta há ${motor.diasUteisDesde(estado, criado, hoje())} dias úteis`),
    motor.perdeuMissa(estado, pedido, hoje()) && h('span', { className: 'alerta' }, 'A Missa mudou')
  ].filter(Boolean);
}

function desenharLista() {
  const filtros = {
    tipo: vista.tipo, meus: vista.meus,
    semResposta: vista.mostrar === 'parados',
    estado: Object.hasOwn(ESTADOS, vista.mostrar) ? vista.mostrar : ''
  };
  const pedidos = motor.filtrarPedidos(estado, filtros, vista.papel, hoje());
  $('lista').replaceChildren(...pedidos.map((p) => {
    const [, ano, numero] = p.id.split('-');
    return h('li', {}, h('button', {
      type: 'button', id: `linha-${p.id}`, className: 'assento',
      'data-urgente': motor.eUrgente(p), 'aria-current': p.id === vista.pedido ? 'true' : undefined,
      onclick: () => abrirPedido(p.id)
    },
    h('span', { className: 'assento-margem' }, h('span', { className: 'so-leitor' }, 'Pedido '), numero, h('small', {}, ano)),
    h('span', { className: 'assento-corpo' },
      h('strong', {}, p.nome),
      h('span', {}, `${TIPOS[p.tipo]}, ${CHEGOU[p.origem]}, ${momentoDia(new Date(p.criadoEm))}`),
      alertasDe(p)),
    h('span', { className: 'estado', 'data-estado': p.estado }, ESTADOS[p.estado])));
  }));
  $('lista-vazia').hidden = pedidos.length > 0;
}

/* ---------- Separador 1: pedido aberto ---------- */

function mostrarDetalhe(oQue) {
  $('pedidos').dataset.vista = oQue === 'lista' ? 'lista' : 'detalhe';
  $('form-registo').hidden = oQue !== 'registo';
  $('detalhe').hidden = oQue === 'registo';
}

function abrirPedido(id) {
  vista.pedido = id;
  mostrarDetalhe('pedido');
  desenhar();
  $('pedido-nome').focus();
}

/* O que se está a escrever não se perde quando a página se atualiza */
function caixaDeTexto(pedido, nome) {
  const chave = `${vista.papel} ${pedido.id} ${nome}`;
  return h('textarea', { name: nome, rows: 3, value: rascunhos.get(chave) ?? '', oninput: (e) => rascunhos.set(chave, e.target.value) });
}

function fichaDoPedido(p) {
  const linhas = [
    ['Pedido', `${TIPOS[p.tipo]}, recebido ${CHEGOU[p.origem]} a ${momento(new Date(p.criadoEm))}`],
    p.tipo === 'missa' && ['Missa', `${diaTitulo(p.data)}, ${missaTexto(p)}`],
    p.tipo === 'missa' && ['Intenção', `${p.intencao} (${p.tipoIntencao.toLowerCase()})`],
    ['Contacto', p.contacto],
    p.pormenores && ['Pormenores', p.pormenores]
  ].filter(Boolean);
  return h('dl', {}, linhas.map(([termo, valor]) => h('div', {}, h('dt', {}, termo), h('dd', {}, valor))));
}

function formTratar(p) {
  const form = h('form', { id: 'form-tratar', noValidate: true },
    h('div', { className: 'campo-duplo' },
      campo('t-estado', 'Estado', h('select', { name: 'estado' }, opcoes(Object.entries(ESTADOS), p.estado))),
      campo('t-responsavel', 'Responsável', h('select', { name: 'responsavel' },
        opcoes([['', 'Ninguém'], ...EQUIPA.map((nome) => [nome, nome])], p.responsavel)))),
    h('button', { type: 'submit', id: 't-guardar', className: 'botao botao--forte' }, 'Guardar'));
  aoSubmeter(form, (dados) => {
    const atual = estado.pedidos.find((x) => x.id === p.id);
    if (dados.estado === atual.estado && dados.responsavel === atual.responsavel) {
      anunciar('Não havia nada para mudar');
      return;
    }
    executar(form, (e) => {
      let novo = e;
      if (dados.estado !== atual.estado) novo = motor.mudarEstado(novo, p.id, dados.estado, vista.papel, agora());
      if (dados.responsavel !== atual.responsavel) novo = motor.atribuir(novo, p.id, dados.responsavel, vista.papel, agora());
      return novo;
    }, 'Pedido guardado');
  });
  return form;
}

function formRemarcar(p) {
  const selecao = h('select', { name: 'hora' }, opcoesDeMissa(p.data));
  const data = h('input', { type: 'date', name: 'data', value: p.data, min: hoje(), oninput: () => selecao.replaceChildren(...opcoesDeMissa(data.value)) });
  const form = h('form', { id: 'form-remarcar', noValidate: true },
    h('p', {}, 'Esta Missa já não está no horário desse dia. Fale com quem pediu e escolha outra.'),
    h('div', { className: 'campo-duplo' }, campo('x-data', 'Dia', data), campo('x-hora', 'Missa', selecao)),
    h('button', { type: 'submit', id: 'x-guardar', className: 'botao botao--forte' }, 'Remarcar Missa'));
  aoSubmeter(form, (dados) => executar(form,
    (e) => motor.remarcarMissa(e, p.id, { data: dados.data, ...deMissaValor(dados.hora) }, vista.papel, agora()), 'Missa remarcada'));
  return form;
}

function formTexto(p, { id, nome, rotulo, dica, botao, operacao, mensagem, reservada }) {
  const form = h('form', { id, noValidate: true },
    campo(`${id}-texto`, rotulo, caixaDeTexto(p, nome), dica),
    reservada && h('label', { className: 'opcao' }, h('input', { type: 'checkbox', name: 'reservada', id: `${id}-reservada` }), ' Reservada ao pároco'),
    h('button', { type: 'submit', id: `${id}-guardar`, className: 'botao' }, botao));
  aoSubmeter(form, (dados) => {
    const chave = `${vista.papel} ${p.id} ${nome}`;
    const escrito = rascunhos.get(chave);
    rascunhos.delete(chave);
    if (!executar(form, (e) => operacao(e, dados), mensagem)) rascunhos.set(chave, escrito ?? '');
  });
  return form;
}

function desenharDetalhe() {
  const p = estado.pedidos.find((x) => x.id === vista.pedido);
  if (!p) {
    $('detalhe').replaceChildren(h('p', { className: 'vazio' }, 'Escolha um pedido da lista para o ver e tratar.'));
    return;
  }
  const historico = motor.historicoVisivel(p, vista.papel).toReversed();
  $('detalhe').replaceChildren(h('article', { className: 'ficha' },
    h('p', { className: 'codigo' }, p.id),
    h('h2', { id: 'pedido-nome', tabIndex: -1 }, p.nome),
    h('p', { className: 'alertas' }, alertasDe(p)),
    fichaDoPedido(p),
    motor.perdeuMissa(estado, p, hoje()) && formRemarcar(p),
    formTratar(p),
    formTexto(p, {
      id: 'form-resposta', nome: 'resposta', rotulo: 'Responder a quem pediu', botao: 'Registar resposta',
      dica: 'Nesta demonstração a resposta não é enviada. Fica só no histórico.',
      operacao: (e, d) => motor.responder(e, p.id, d.resposta, vista.papel, agora()), mensagem: 'Resposta registada'
    }),
    formTexto(p, {
      id: 'form-nota', nome: 'nota', rotulo: 'Nota interna', botao: 'Guardar nota', dica: 'Só a equipa vê.',
      reservada: vista.papel === 'paroco',
      operacao: (e, d) => motor.acrescentarNota(e, p.id, d.nota, d.reservada === 'on', vista.papel, agora()), mensagem: 'Nota guardada'
    }),
    h('h3', {}, 'Histórico'),
    h('ol', { className: 'historico' }, historico.map((x) => h('li', { 'data-reservada': x.reservada },
      h('p', {}, x.reservada && vista.papel === 'paroco' ? 'Nota reservada: ' : (x.reservada ? '' : HISTORICO[x.tipo]), x.texto),
      h('p', { className: 'dica' }, `${x.autor}, ${momento(new Date(x.em))}`))))));
}

/* ---------- Separador 1: registo e simulação ---------- */

const formRegisto = $('form-registo');

function atualizarRegisto() {
  const tipo = formRegisto.elements.tipo.value;
  $('registo-missa').hidden = tipo !== 'missa';
  $('registo-funeral').hidden = tipo !== 'funeral';
}

function abrirRegisto() {
  formRegisto.reset();
  limparErros(formRegisto);
  formRegisto.elements.data.min = hoje();
  formRegisto.elements.hora.replaceChildren(...opcoesDeMissa(''));
  atualizarRegisto();
  mostrarDetalhe('registo');
  $('registo-titulo').focus();
}

function fecharDetalhe() {
  const linha = $(`linha-${vista.pedido}`);
  const focar = formRegisto.hidden && linha ? linha : $('btn-registar');
  mostrarDetalhe('lista');
  focar.focus();
}

aoSubmeter(formRegisto, (dados) => {
  const criado = executar(formRegisto,
    (e) => motor.registarPedido(e, { ...dados, ...(dados.tipo === 'missa' && deMissaValor(dados.hora)) }, vista.papel, agora()));
  if (!criado) return;
  const { id } = estado.pedidos.at(-1);
  Object.assign(vista, { mostrar: 'todos', tipo: '', meus: false });
  abrirPedido(id);
  anunciar(`Pedido ${id} registado`);
});

function simularPedidoDoSite() {
  if (!executar(null, (e) => motor.registarPedido(e, motor.PEDIDO_DO_SITE, vista.papel, agora()))) return;
  const pedido = estado.pedidos.at(-1);
  const email = motor.emailDeAviso(pedido);
  $('email-aviso').replaceChildren(
    h('h2', { id: 'email-titulo', tabIndex: -1 }, 'Email que o Cartório receberia'),
    h('p', { className: 'dica' }, 'Simulação: não foi enviado. O email não leva o nome nem o contacto de quem pede.'),
    h('dl', {}, [['Para', email.para], ['Assunto', email.assunto], ['Texto', email.texto]]
      .map(([t, v]) => h('div', {}, h('dt', {}, t), h('dd', {}, v)))),
    h('div', { className: 'acoes' },
      h('button', { type: 'button', id: 'email-ver', className: 'botao botao--forte', onclick: () => { $('email-aviso').hidden = true; abrirPedido(pedido.id); } }, 'Ver este pedido'),
      h('button', { type: 'button', id: 'email-fechar', className: 'botao', onclick: () => { $('email-aviso').hidden = true; $('btn-simular').focus(); } }, 'Fechar')));
  $('email-aviso').hidden = false;
  $('email-titulo').focus();
}

/* ---------- Separador 2: folha de intenções ---------- */

function escolherMissaDaFolha(missa) {
  const data = missa?.data ?? $('i-data').value;
  $('i-data').value = data;
  const antes = missa ? missaValor(missa) : $('i-missa').value;
  $('i-missa').replaceChildren(...opcoesDeMissa(data, antes, data ? motor.missasDoDia(estado, data) : []));
}

function desenharFolha() {
  escolherMissaDaFolha();
  const data = $('i-data').value;
  const { hora, local } = deMissaValor($('i-missa').value);
  $('btn-imprimir').disabled = !hora;
  if (!hora) {
    $('por-confirmar').hidden = true;
    $('folha').replaceChildren(h('h2', { id: 'folha-titulo' }, 'Intenções da Missa'), h('p', {}, 'Escolha um dia com Missa.'));
    return;
  }
  const { confirmadas, porConfirmar } = motor.intencoesDaMissa(estado, data, hora, local);
  const grupos = INTENCOES.map((tipo) => [tipo, confirmadas.filter((x) => x.tipo === tipo)]).filter(([, lista]) => lista.length);
  $('por-confirmar').hidden = porConfirmar === 0;
  $('por-confirmar').replaceChildren(
    h('p', {}, `${plural(porConfirmar, 'intenção por confirmar não aparece', 'intenções por confirmar não aparecem')} na folha.`),
    h('button', { type: 'button', id: 'ver-por-confirmar', className: 'botao', onclick: () => {
      Object.assign(vista, { mostrar: 'todos', tipo: 'missa', meus: false });
      mostrarDetalhe('lista');
      abrirSeparador('pedidos');
    } }, 'Ver pedidos de Missa'));
  $('folha').replaceChildren(
    h('header', {},
      h('h2', { id: 'folha-titulo' }, 'Intenções da Missa'),
      h('p', {}, `${diaTitulo(data)}, ${hora}`),
      h('p', {}, local)),
    ...(grupos.length
      ? grupos.map(([tipo, lista]) => h('section', {}, h('h3', {}, tipo), h('ul', {}, lista.map((x) => h('li', {}, x.intencao)))))
      : [h('p', {}, 'Ainda não há intenções confirmadas para esta Missa.')]),
    h('footer', {}, 'Folha de demonstração, com dados inventados.'));
}

/* ---------- Separador 3: conteúdos ---------- */

const domingoAtual = () => motor.proximoDia(motor.somarDias(hoje(), -1), 0);
const horasDe = (lista) => (lista.length ? listar(lista) : 'não há');

function desenharEspeciais() {
  $('especiais').replaceChildren(...estado.especiais.filter((e) => e.data >= hoje()).map((e) => h('li', {},
    h('span', {}, h('strong', {}, e.nome), h('span', {}, `${diaTitulo(e.data)}. Missas: ${horasDe(e.missas)}.`)),
    h('button', {
      type: 'button', id: `remover-${e.data}`, className: 'botao', 'aria-label': `Remover ${e.nome}`,
      onclick: () => { if (executar(null, (x) => motor.removerEspecial(x, e.data), 'Horário especial removido')) $('e-data').focus(); }
    }, 'Remover'))));
}

function desenharBoletim() {
  const paroco = vista.papel === 'paroco';
  const { delegadoAte } = estado.boletim;
  const delegado = Boolean(delegadoAte) && delegadoAte >= hoje();
  $('form-delegar').hidden = !paroco || delegado;
  $('form-delegar').elements.ate.min = hoje();
  $('b-publicar').hidden = !motor.podePublicar(estado, vista.papel, hoje());
  const texto = paroco
    ? (delegado ? `O Secretariado pode publicar até ${dia(delegadoAte)}.` : null)
    : (delegado ? `O pároco autorizou o Secretariado a publicar até ${dia(delegadoAte)}.` : 'O Secretariado prepara o rascunho. Quem publica é o pároco.');
  $('delegacao').replaceChildren(...(texto ? [h('p', { className: 'alerta' }, texto)] : []),
    ...(paroco && delegado ? [h('button', { type: 'button', id: 'd-terminar', className: 'botao', onclick: () => executar(null, (e) => motor.terminarDelegacao(e, vista.papel), 'Autorização terminada') }, 'Terminar autorização')] : []),
    ...(!paroco && !delegado ? [h('button', { type: 'button', id: 'd-ver-paroco', className: 'botao', onclick: () => mudarPapel('paroco') }, 'Experimentar como pároco')] : []));
}

function desenharPrevia() {
  const semana = Array.from({ length: 7 }, (_, i) => motor.somarDias(hoje(), i));
  const { aviso, boletim } = estado;
  $('previa').replaceChildren(
    ...(aviso.ativo ? [h('p', { className: 'previa-aviso' }, aviso.texto)] : []),
    ...motor.especiaisEmDestaque(estado, hoje()).map((e) => h('div', { className: 'previa-especial' },
      h('h3', {}, `Horário especial: ${e.nome}`),
      h('p', {}, `${diaTitulo(e.data)}. Missas: ${horasDe(e.missas)}. Lausperene: ${e.lausperene || 'não há'}.${e.cartorioFechado ? ' Cartório fechado.' : ''}`))),
    h('h3', {}, 'Próximos 7 dias'),
    h('p', { className: 'dica' }, 'Seguem o horário habitual. Nos feriados, como o Natal, é preciso criar um horário especial.'),
    h('ul', { className: 'previa-semana' }, semana.map((d) => {
      const horario = motor.horarioDoDia(estado, d);
      const missas = horario.missas.map((m) => m.hora + (m.local === CAPELA ? ' (Capela)' : ''));
      return h('li', { 'data-especial': Boolean(horario.especial) },
        h('strong', {}, diaTitulo(d) + (horario.especial ? `, ${horario.especial}` : '')),
        h('span', {}, `Missas: ${horasDe(missas)}`),
        h('span', {}, `Lausperene: ${horario.lausperene || 'não há'}`),
        h('span', {}, `Cartório: ${horario.cartorio.toLowerCase()}`));
    })),
    h('h3', {}, 'Boletim da semana'),
    ...(boletim.publicado
      ? [h('p', {}, h('strong', {}, boletim.publicado.titulo)), h('p', { className: 'previa-texto' }, boletim.publicado.texto),
        h('p', { className: 'dica' }, `Publicado por ${boletim.publicado.por}, ${momento(new Date(boletim.publicado.em))}`)]
      : [h('p', {}, 'Ainda sem boletim publicado.')]),
    h('h3', {}, 'Movimentos'),
    h('ul', { className: 'previa-movimentos' }, estado.movimentos.map((m) => h('li', {}, h('strong', {}, m.nome), h('span', {}, m.resumo)))));
}

function preencherSemana() {
  $('s-missas').value = estado.semanal.missas[Number($('s-dia').value)].join(', ');
}

function preencherMovimento() {
  const m = estado.movimentos.find((x) => x.id === $('m-id').value);
  $('m-nome').value = m?.nome ?? '';
  $('m-resumo').value = m?.resumo ?? '';
}

function preencherMovimentos(escolhido) {
  $('m-id').replaceChildren(...opcoes([...estado.movimentos.map((m) => [m.id, m.nome]), ['', 'Acrescentar um movimento novo']], escolhido));
  preencherMovimento();
}

/* Só ao abrir e ao repor: a meio, apagaria o que se está a escrever */
function preencherFormularios() {
  document.querySelectorAll('.editar form').forEach((form) => { limparErros(form); form.reset(); });
  $('e-data').min = hoje();
  $('c-cartorio').value = estado.semanal.cartorio;
  $('a-texto').value = estado.aviso.texto;
  $('form-aviso').elements.ativo.checked = estado.aviso.ativo;
  $('b-titulo').value = estado.boletim.rascunho.titulo;
  $('b-texto').value = estado.boletim.rascunho.texto;
  preencherSemana();
  preencherMovimentos();
}

function ligarFormularios() {
  aoSubmeter($('form-especial'), (d) => {
    const antes = new Set(estado.pedidos.filter((p) => motor.perdeuMissa(estado, p, hoje())).map((p) => p.id));
    if (!executar($('form-especial'), (e) => motor.guardarEspecial(e, d))) return;
    const afetados = estado.pedidos.filter((p) => motor.perdeuMissa(estado, p, hoje()) && !antes.has(p.id)).length;
    $('form-especial').reset();
    anunciar(afetados
      ? `Horário especial guardado. Atenção: ${plural(afetados, 'pedido ficou', 'pedidos ficaram')} sem Missa. Veja o separador Pedidos.`
      : 'Horário especial guardado');
  });
  aoSubmeter($('form-semana'), (d) => {
    if (executar($('form-semana'), (e) => motor.guardarMissasDaSemana(e, Number(d.dia), d.missas), 'Missas guardadas')) preencherSemana();
  });
  aoSubmeter($('form-cartorio'), (d) => {
    if (executar($('form-cartorio'), (e) => motor.guardarHorarioCartorio(e, d.cartorio), 'Horário do Cartório guardado')) {
      $('c-cartorio').value = estado.semanal.cartorio;
    }
  });
  aoSubmeter($('form-aviso'), (d) => executar($('form-aviso'),
    (e) => motor.guardarAviso(e, { texto: d.texto, ativo: d.ativo === 'on' }), 'Aviso guardado'));
  aoSubmeter($('form-delegar'), (d) => executar($('form-delegar'),
    (e) => motor.delegar(e, d.ate, vista.papel, agora()), 'Secretariado autorizado a publicar'));
  aoSubmeter($('form-boletim'), (d, botao) => {
    const publicar = botao?.value === 'publicar';
    executar($('form-boletim'), (e) => {
      const comRascunho = motor.guardarRascunho(e, d);
      return publicar ? motor.publicarBoletim(comRascunho, vista.papel, agora()) : comRascunho;
    }, publicar ? 'Boletim publicado' : 'Rascunho guardado');
  });
  aoSubmeter($('form-movimento'), (d) => {
    if (!executar($('form-movimento'), (e) => motor.guardarMovimento(e, d), 'Movimento guardado')) return;
    preencherMovimentos(d.id || estado.movimentos.at(-1).id);
  });
  $('capela').addEventListener('change', (e) => executar(null,
    (x) => motor.mudarCapela(x, domingoAtual(), e.target.checked), 'Missa na Capela atualizada'));
  $('s-dia').addEventListener('change', preencherSemana);
  $('m-id').addEventListener('change', preencherMovimento);
}

/* ---------- Página inteira ---------- */

function desenhar() {
  const foco = document.activeElement?.id;
  desenharContadores();
  $('filtro-tipo').value = vista.tipo;
  $('filtro-meus').checked = vista.meus;
  desenharLista();
  desenharDetalhe();
  desenharFolha();
  desenharEspeciais();
  desenharBoletim();
  const domingo = domingoAtual();
  $('capela').checked = !estado.capelaSem.includes(domingo);
  $('capela-texto').textContent = `Há Missa na Capela do Livramento às 10h30, ${dia(domingo)}`;
  desenharPrevia();
  if (foco && document.activeElement?.id !== foco) $(foco)?.focus();
}

function mudarPapel(papel) {
  vista.papel = papel;
  document.querySelectorAll('[data-papel]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.papel === papel)));
  desenhar();
  anunciar(`A ver como ${PAPEIS[papel].nome}`);
}

const separadores = [...document.querySelectorAll('[role="tab"]')];

function abrirSeparador(nome) {
  document.body.dataset.separador = nome;
  separadores.forEach((tab) => {
    const ativo = tab.id === `tab-${nome}`;
    tab.setAttribute('aria-selected', String(ativo));
    tab.tabIndex = ativo ? 0 : -1;
    $(tab.getAttribute('aria-controls')).hidden = !ativo;
  });
  desenhar();
  $(`tab-${nome}`).focus();
}

separadores.forEach((tab, i) => {
  tab.addEventListener('click', () => abrirSeparador(tab.id.slice(4)));
  tab.addEventListener('keydown', (e) => {
    const destino = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: separadores.length - 1 }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    abrirSeparador(separadores.at(destino % separadores.length).id.slice(4));
  });
});

document.querySelectorAll('[data-papel]').forEach((b) => b.addEventListener('click', () => mudarPapel(b.dataset.papel)));
$('btn-registar').addEventListener('click', abrirRegisto);
$('btn-simular').addEventListener('click', simularPedidoDoSite);
$('btn-voltar').addEventListener('click', fecharDetalhe);
$('r-cancelar').addEventListener('click', fecharDetalhe);
$('btn-limpar').addEventListener('click', () => {
  Object.assign(vista, { mostrar: 'todos', tipo: '', meus: false });
  desenhar();
  $('mostrar-todos').focus();
});
$('filtro-tipo').addEventListener('change', (e) => { vista.tipo = e.target.value; desenhar(); });
$('filtro-meus').addEventListener('change', (e) => { vista.meus = e.target.checked; desenhar(); });
formRegisto.elements.tipo.addEventListener('change', atualizarRegisto);
formRegisto.elements.data.addEventListener('input', (e) => formRegisto.elements.hora.replaceChildren(...opcoesDeMissa(e.target.value)));
$('i-data').addEventListener('input', desenharFolha);
$('i-missa').addEventListener('change', desenharFolha);
$('btn-imprimir').addEventListener('click', () => window.print());
$('btn-repor').addEventListener('click', () => $('dialogo-repor').showModal());
$('dialogo-repor').addEventListener('close', () => {
  if ($('dialogo-repor').returnValue === 'repor') iniciar(armazem.repor(), 'Exemplos repostos');
  $('dialogo-repor').returnValue = '';
});
window.addEventListener('storage', (e) => {
  if (e.key !== null && e.key !== motor.CHAVE) return;
  estado = armazem.ler();
  desenhar();
});

function iniciar(inicial, mensagem) {
  estado = inicial;
  rascunhos.clear();
  Object.assign(vista, { mostrar: 'todos', tipo: '', meus: false, pedido: motor.ordenarPedidos(estado.pedidos)[0]?.id ?? null });
  $('email-aviso').hidden = true;
  mostrarDetalhe('lista');
  escolherMissaDaFolha(motor.proximaMissaComIntencoes(estado, hoje()) ?? { data: hoje(), hora: '', local: '' });
  preencherFormularios();
  desenhar();
  if (mensagem) anunciar(mensagem);
}

$('filtro-tipo').append(...opcoes(Object.entries(TIPOS)));
$('r-tipo').append(...opcoes(Object.entries(TIPOS)));
$('r-tipo-intencao').append(...opcoes(INTENCOES.map((x) => [x, x])));
$('s-dia').append(...opcoes([1, 2, 3, 4, 5, 6, 0].map((n) => [String(n), DIAS[n]])));
ligarFormularios();
document.body.dataset.separador = 'pedidos';
iniciar(estado);
