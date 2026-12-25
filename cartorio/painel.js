/* Interface do Painel do Cartório. As regras estão em shared/motor-paroquia.js. */
import * as motor from '../shared/motor-paroquia.js';
import {
  CAPELA,
  CATEGORIAS_MOVIMENTOS,
  EMAIL_CARTORIO,
  EMAIL_GERAL,
  ROTAS_REENCAMINHAMENTO
} from '../shared/paroquia-data.js';
import { textoPorConfirmar } from '../shared/horarios-texto.js';
import { criarTransporte } from '../shared/transporte.js';

const { TIPOS, ESTADOS, INTENCOES, EQUIPA, PAPEIS, MODOS_EMAIL } = motor;
const $ = (id) => document.getElementById(id);
const agora = () => new Date();
const hoje = () => motor.hojeEmLisboa(agora());

const armazem = motor.criarArmazem({
  getItem: (chave) => window.localStorage.getItem(chave),
  setItem: (chave, valor) => window.localStorage.setItem(chave, valor)
}, agora);

const transporte = criarTransporte({ modo: 'demo', armazem, agora });

const PROPOSTAS_ORIGEM = {
  'luz-e-presenca': { nome: 'Luz e Presença', href: '../propostas/luz-e-presenca/index.html' },
  'casa-comum': { nome: 'Casa Comum', href: '../propostas/casa-comum/index.html' },
  'caminho-e-comunidade': { nome: 'Caminho e Comunidade', href: '../propostas/caminho-e-comunidade/index.html' },
  'traco-paroquial': { nome: 'Traço Paroquial', href: '../propostas/traco-paroquial/index.html' },
  'painel-de-azulejos': { nome: 'Painel de Azulejos', href: '../propostas/painel-de-azulejos/index.html' }
};

function lerPropostaDeOrigem() {
  const slug = new URLSearchParams(window.location.search).get('de') ?? '';
  return Object.hasOwn(PROPOSTAS_ORIGEM, slug) ? { slug, ...PROPOSTAS_ORIGEM[slug] } : null;
}

const origemProposta = lerPropostaDeOrigem();

let estado = armazem.ler();
const vista = { papel: 'secretariado', mostrar: 'todos', tipo: '', meus: false, pedido: null };
const rascunhos = new Map();
const fichasEmailAbertas = new Set();
const emailsHistoricoAbertos = new Set();

/* ---------- Texto e datas ---------- */

const CHEGOU = { site: 'pelo site', telefone: 'por telefone', balcao: 'ao balcão' };
const DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const HISTORICO = { registo: '', estado: '', responsavel: '', missa: '', nota: 'Nota interna: ', resposta: 'Resposta: ' };
const PRIORIDADE_TEXTO = { alta: 'Alta (Urgente)', normal: 'Normal' };
const MODO_RESUMO = {
  resumo_estruturado: {
    titulo: 'Resumo estruturado seguro',
    descricao: 'Envia os campos mínimos necessários para responder por email, com aviso de confidencialidade RGPD (art. 9.º).'
  },
  aviso_minimo: {
    titulo: 'Aviso mínimo RGPD',
    descricao: 'Envia apenas código, tipo e prioridade — sem nome, contacto, intenção nem pormenores no corpo do email. Os dados ficam só no Painel do Cartório.'
  }
};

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
const nomeMovimento = (id) => estado.movimentos.find((m) => m.id === id)?.nome ?? '';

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
  const porConfirmar = motor.diaPorConfirmar(estado, data);
  if (porConfirmar) return opcoes([['', `${porConfirmar}: ${motor.celebracaoSemMissa(estado, data) ? 'não há Missa' : 'horário a confirmar'}`]]);
  if (!lista.length) return opcoes([['', 'Não há Missa neste dia']]);
  return opcoes(lista.map((m) => [missaValor(m), missaTexto(m) + (m.local === CAPELA ? ' (quinzenal, a confirmar)' : '')]), escolhida);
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
  const resumo = form.querySelector('[data-erro-geral]');
  if (resumo) {
    resumo.textContent = '';
    resumo.hidden = true;
  }
}

function mostrarErros(form, falha) {
  const errados = [];
  const vistos = new Set();
  const mensagens = [];
  [...form.elements].forEach((el) => {
    if (!el.name || vistos.has(el.name) || !falha.campos[el.name]) return;
    vistos.add(el.name);
    errados.push(el);
    const id = el.id ? `erro-${el.id}` : `erro-${form.id || 'campo'}-${el.name}`;
    const texto = falha.campos[el.name];
    mensagens.push(texto);
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', `${id} ${el.getAttribute('aria-describedby') ?? ''}`.trim());
    (el.closest('.campo, fieldset') ?? el.parentElement).append(h('p', { className: 'erro', id }, texto));
  });
  const resumo = form.querySelector('[data-erro-geral]');
  if (resumo) {
    resumo.textContent = mensagens.length
      ? `Verifique os campos assinalados: ${mensagens.join('; ')}.`
      : falha.message;
    resumo.hidden = false;
  }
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
    motor.perdeuMissa(estado, pedido, hoje()) && h('span', { className: 'alerta' },
      motor.diaPorConfirmar(estado, pedido.data) && !motor.celebracaoSemMissa(estado, pedido.data) ? 'Horário a confirmar' : 'A Missa mudou')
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
    const detalheTipo = p.tipo === 'movimento' && p.movimentoId
      ? nomeMovimento(p.movimentoId)
      : p.subtipo;
    const etiquetaTipo = detalheTipo
      ? `${TIPOS[p.tipo] ?? p.tipo} (${detalheTipo})`
      : (TIPOS[p.tipo] ?? p.tipo);
    return h('li', {}, h('button', {
      type: 'button', id: `linha-${p.id}`, className: 'assento',
      'data-urgente': motor.eUrgente(p), 'aria-current': p.id === vista.pedido ? 'true' : undefined,
      onclick: () => abrirPedido(p.id)
    },
    h('span', { className: 'assento-margem' }, h('span', { className: 'so-leitor' }, 'Pedido '), numero, h('small', {}, ano)),
    h('span', { className: 'assento-corpo' },
      h('strong', {}, p.nome),
      h('span', {}, `${etiquetaTipo}, ${CHEGOU[p.origem] ?? p.origem}, ${momentoDia(new Date(p.criadoEm))}`),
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

function sincronizarHashPedido(id) {
  if (!window.location.hash.startsWith('#pedido=')) return;
  const destino = id ? `#pedido=${id}` : window.location.pathname + window.location.search;
  window.history.replaceState(null, '', destino);
}

function abrirPedido(id) {
  vista.pedido = id;
  sincronizarHashPedido(id);
  mostrarDetalhe('pedido');
  desenhar();
  $('pedido-nome')?.focus();
}

/* O que se está a escrever não se perde quando a página se atualiza */
function caixaDeTexto(pedido, nome) {
  const chave = `${vista.papel} ${pedido.id} ${nome}`;
  return h('textarea', { name: nome, rows: 3, value: rascunhos.get(chave) ?? '', oninput: (e) => rascunhos.set(chave, e.target.value) });
}

function fichaDoPedido(p) {
  const movNome = p.movimentoId ? nomeMovimento(p.movimentoId) : '';
  const linhas = [
    ['Pedido', `${TIPOS[p.tipo] ?? p.tipo}, recebido ${CHEGOU[p.origem] ?? p.origem} a ${momento(new Date(p.criadoEm))}`],
    p.subtipo && ['Percurso / modalidade', p.subtipo],
    p.movimentoId && ['Movimento', movNome || p.movimentoId],
    p.tipo === 'uncao' && p.urgente && ['Urgência pastoral', 'Marcado como urgente — dar prioridade ao contacto telefónico'],
    p.tipo === 'missa' && ['Missa', `${diaTitulo(p.data)}, ${missaTexto(p)}`],
    p.tipo === 'missa' && ['Intenção', `${p.intencao} (${p.tipoIntencao.toLowerCase()})`],
    ['Contacto', p.contacto],
    p.emailContacto && ['Email de resposta', p.emailContacto],
    p.pormenores && ['Pormenores', p.pormenores]
  ].filter(Boolean);
  return h('dl', {}, linhas.map(([termo, valor]) => h('div', {}, h('dt', {}, termo), h('dd', {}, valor))));
}

function cartaoReencaminhamentoDoPedido(p) {
  const email = motor.reencaminharPedido(estado, p);
  const modoInfo = MODO_RESUMO[email.modo];
  const linhas = [
    ['Para', `${email.para} (${email.rotaLabel})`],
    email.cc && ['CC', email.cc],
    ['Assunto', email.assunto],
    email.responderA && ['Responder a', email.responderA],
    ['Modo', modoInfo ? modoInfo.titulo : (MODOS_EMAIL[email.modo] ?? email.modo)],
    ['Prioridade', PRIORIDADE_TEXTO[email.prioridade] ?? email.prioridade]
  ].filter(Boolean);
  return h('details', {
    className: 'reencaminhamento-ficha',
    open: fichasEmailAbertas.has(p.id),
    ontoggle: (ev) => {
      if (ev.currentTarget.open) fichasEmailAbertas.add(p.id);
      else fichasEmailAbertas.delete(p.id);
    }
  },
  h('summary', {}, `Reencaminhamento de email — ${email.para}`),
  h('div', { className: 'reencaminhamento-ficha-corpo' },
    h('dl', { className: 'reencaminhamento-dl' },
      linhas.map(([termo, valor]) => h('div', {}, h('dt', {}, termo), h('dd', {}, valor)))),
    h('pre', { className: 'email-corpo' }, email.corpo),
    h('p', { className: 'dica' }, email.avisoRgpd)));
}

/* Escolhas por guardar: sobrevivem ao redesenho da ficha enquanto o pedido estiver aberto. Se entretanto
   outra pessoa mudar esse valor, vale o que está guardado, para «Guardar» não desfazer o trabalho dela */
let pedidoNaFicha = null;
const chaveDeEscolha = (p, nome) => `escolha ${vista.papel} ${p.id} ${nome}`;

function esquecerEscolhas() {
  for (const chave of [...rascunhos.keys()]) if (chave.startsWith('escolha ')) rascunhos.delete(chave);
}

function lembrarEscolha(chave, escolha, guardado) {
  if (escolha === guardado) rascunhos.delete(chave);
  else rascunhos.set(chave, { escolha, guardado });
}

function escolhaPorGuardar(chave, guardado) {
  const rascunho = rascunhos.get(chave);
  if (rascunho?.guardado === guardado) return rascunho.escolha;
  rascunhos.delete(chave);
  return guardado;
}

function formTratar(p) {
  const chaveEstado = chaveDeEscolha(p, 'estado');
  const chaveResp = chaveDeEscolha(p, 'responsavel');
  const form = h('form', { id: 'form-tratar', noValidate: true },
    h('div', { className: 'campo-duplo' },
      campo('t-estado', 'Estado', h('select', {
        name: 'estado',
        onchange: (e) => lembrarEscolha(chaveEstado, e.target.value, p.estado)
      }, opcoes(Object.entries(ESTADOS), escolhaPorGuardar(chaveEstado, p.estado)))),
      campo('t-responsavel', 'Responsável', h('select', {
        name: 'responsavel',
        onchange: (e) => lembrarEscolha(chaveResp, e.target.value, p.responsavel)
      }, opcoes([['', 'Ninguém'], ...EQUIPA.map((nome) => [nome, nome])], escolhaPorGuardar(chaveResp, p.responsavel))))),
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
  const chaveData = chaveDeEscolha(p, 'remarcar-data');
  const chaveHora = chaveDeEscolha(p, 'remarcar-hora');
  const chaveAviso = chaveDeEscolha(p, 'remarcar-aviso');
  const dataAtual = rascunhos.get(chaveData) ?? p.data;
  const horaAntes = rascunhos.get(chaveHora) ?? '';
  const missas = opcoesDeMissa(dataAtual, horaAntes);
  /* Se a Missa que estava à vista sair do horário, nunca escolher outra pela pessoa */
  const perdida = horaAntes !== '' && !missas.some((m) => m.value === horaAntes);
  if (perdida && missas[0].value) missas.unshift(...opcoes([['', 'Escolha a Missa']], ''));
  const aviso = h('p', { id: 'x-aviso', className: 'dica', hidden: !perdida },
    perdida && `A Missa das ${deMissaValor(horaAntes).hora} já não está disponível neste dia. Escolha outra.`);
  if (perdida && !rascunhos.has(chaveAviso)) {
    rascunhos.set(chaveAviso, true);
    anunciar(aviso.textContent);
  }
  const lembrarHora = () => {
    if (selecao.value) rascunhos.set(chaveHora, selecao.value);
    else rascunhos.delete(chaveHora);
    rascunhos.delete(chaveAviso);
    aviso.hidden = true;
  };
  const selecao = h('select', { name: 'hora', 'aria-describedby': 'x-aviso', onchange: lembrarHora }, missas);
  if (!perdida) lembrarHora();
  const data = h('input', {
    type: 'date',
    name: 'data',
    value: dataAtual,
    min: hoje(),
    oninput: () => {
      rascunhos.set(chaveData, data.value);
      selecao.replaceChildren(...opcoesDeMissa(data.value));
      lembrarHora();
    }
  });
  const form = h('form', { id: 'form-remarcar', noValidate: true },
    h('p', { className: 'erro-geral', 'data-erro-geral': '', role: 'alert', hidden: true }),
    h('p', {}, motor.diaPorConfirmar(estado, p.data) && !motor.celebracaoSemMissa(estado, p.data)
      ? `O horário deste dia (${motor.diaPorConfirmar(estado, p.data)}) ainda está por confirmar. Crie o horário especial desse dia ou escolha outra Missa.`
      : 'Esta Missa já não está no horário desse dia. Fale com quem pediu e escolha outra.'),
    h('div', { className: 'campo-duplo' }, campo('x-data', 'Dia', data), campo('x-hora', 'Missa', selecao)),
    aviso,
    h('button', { type: 'submit', id: 'x-guardar', className: 'botao botao--forte' }, 'Remarcar Missa'));
  aoSubmeter(form, (dados) => {
    const feito = executar(form,
      (e) => motor.remarcarMissa(e, p.id, { data: dados.data, ...deMissaValor(dados.hora) }, vista.papel, agora()), 'Missa remarcada');
    if (feito) [chaveData, chaveHora, chaveAviso].forEach((chave) => rascunhos.delete(chave));
  });
  return form;
}

function formTexto(p, { id, nome, rotulo, dica, botao, operacao, mensagem, reservada }) {
  const chave = `${vista.papel} ${p.id} ${nome}`;
  /* A caixa acompanha o texto por guardar: se só o texto voltasse, a nota deixava de ser reservada */
  const chaveReservada = `${chave} reservada`;
  const form = h('form', { id, noValidate: true },
    h('p', { className: 'erro-geral', 'data-erro-geral': '', role: 'alert', hidden: true }),
    campo(`${id}-texto`, rotulo, caixaDeTexto(p, nome), dica),
    reservada && h('label', { className: 'opcao' }, h('input', {
      type: 'checkbox', name: 'reservada', id: `${id}-reservada`, checked: rascunhos.get(chaveReservada) ?? false,
      onchange: (e) => rascunhos.set(chaveReservada, e.target.checked)
    }), ' Reservada ao pároco'),
    h('button', { type: 'submit', id: `${id}-guardar`, className: 'botao' }, botao));
  aoSubmeter(form, (dados) => {
    const escrito = rascunhos.get(chave);
    const eraReservada = rascunhos.get(chaveReservada) ?? false;
    rascunhos.delete(chave);
    rascunhos.delete(chaveReservada);
    if (executar(form, (e) => operacao(e, dados), mensagem)) return;
    rascunhos.set(chave, escrito ?? '');
    rascunhos.set(chaveReservada, eraReservada);
  });
  return form;
}

function desenharDetalhe() {
  if (pedidoNaFicha !== vista.pedido) {
    pedidoNaFicha = vista.pedido;
    esquecerEscolhas();
  }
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
    cartaoReencaminhamentoDoPedido(p),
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
let movimentosAssinatura = '';

function preencherSelectMovimentosRegisto() {
  const select = $('r-movimento');
  if (!select) return;
  const assinatura = estado.movimentos.map((m) => `${m.id}:${m.nome}`).join('|');
  if (assinatura === movimentosAssinatura) return;
  movimentosAssinatura = assinatura;
  const atual = select.value;
  select.replaceChildren(...opcoes([
    ['', 'Por definir (encaminha para o Cartório)'],
    ...estado.movimentos.map((m) => [m.id, m.nome])
  ], atual));
}

function atualizarRegisto() {
  const tipo = formRegisto.elements.tipo.value;
  $('registo-missa').hidden = tipo !== 'missa';
  $('registo-funeral').hidden = tipo !== 'funeral';
  $('registo-uncao').hidden = tipo !== 'uncao';
  $('registo-crisma').hidden = tipo !== 'crisma';
  $('registo-movimento').hidden = tipo !== 'movimento';
  if (tipo === 'movimento') preencherSelectMovimentosRegisto();
}

function abrirRegisto() {
  formRegisto.reset();
  limparErros(formRegisto);
  formRegisto.elements.data.min = hoje();
  formRegisto.elements.hora.replaceChildren(...opcoesDeMissa(''));
  preencherSelectMovimentosRegisto();
  atualizarRegisto();
  mostrarDetalhe('registo');
  $('registo-titulo').focus();
}

function fecharDetalhe() {
  const linha = $(`linha-${vista.pedido}`);
  const focar = formRegisto.hidden && linha ? linha : $('btn-registar');
  sincronizarHashPedido('');
  mostrarDetalhe('lista');
  focar.focus();
}

aoSubmeter(formRegisto, (dados) => {
  const payload = {
    origem: dados.origem,
    tipo: dados.tipo,
    nome: dados.nome,
    contacto: dados.contacto,
    emailContacto: dados.emailContacto,
    pormenores: dados.pormenores,
    ...(dados.tipo === 'missa' ? {
      tipoIntencao: dados.tipoIntencao,
      intencao: dados.intencao,
      data: dados.data,
      ...deMissaValor(dados.hora)
    } : {}),
    ...(dados.tipo === 'uncao' ? { urgente: dados.urgente === 'on' } : {}),
    ...(dados.tipo === 'crisma' && dados.subtipo ? { subtipo: dados.subtipo } : {}),
    ...(dados.tipo === 'movimento' && dados.movimentoId ? { movimentoId: dados.movimentoId } : {})
  };
  const criado = executar(formRegisto,
    (e) => motor.registarPedido(e, payload, vista.papel, agora()));
  if (!criado) return;
  const { id } = estado.pedidos.at(-1);
  Object.assign(vista, { mostrar: 'todos', tipo: '', meus: false });
  abrirPedido(id);
  anunciar(`Pedido ${id} registado`);
});

async function simularPedidoDoSite() {
  let resultado;
  try {
    resultado = await transporte.submeterPedido(motor.PEDIDO_DO_SITE, vista.papel);
  } catch (falha) {
    anunciar(falha.message);
    return;
  }
  if (resultado.bloqueado || !resultado.pedido || !resultado.email) return;
  estado = armazem.ler();
  desenhar();
  const { pedido, email } = resultado;
  const modoInfo = MODO_RESUMO[email.modo];
  const linhasEmail = [
    ['Para', `${email.para}${email.rotaLabel ? ` (${email.rotaLabel})` : ''}`],
    email.cc && ['CC', email.cc],
    ['Assunto', email.assunto],
    email.responderA && ['Responder a', email.responderA],
    ['Prioridade', PRIORIDADE_TEXTO[email.prioridade] ?? email.prioridade],
    ['Modo', modoInfo ? modoInfo.titulo : (MODOS_EMAIL[email.modo] ?? email.modo)],
    ['Corpo', h('pre', { className: 'email-corpo' }, email.corpo)],
    ['Aviso RGPD', email.avisoRgpd]
  ].filter(Boolean);
  $('email-aviso').replaceChildren(
    h('h2', { id: 'email-titulo', tabIndex: -1 }, 'Email reencaminhado (simulação)'),
    h('p', { className: 'dica' }, 'Demonstração: nenhum email foi enviado. O registo ficou guardado no separador Conteúdos → Reencaminhamento de emails.'),
    h('dl', {}, linhasEmail.map(([t, v]) => h('div', {}, h('dt', {}, t), h('dd', {}, v)))),
    h('div', { className: 'acoes' },
      h('button', { type: 'button', id: 'email-ver', className: 'botao botao--forte', onclick: () => { $('email-aviso').hidden = true; abrirPedido(pedido.id); } }, 'Ver este pedido'),
      h('button', { type: 'button', id: 'email-fechar', className: 'botao', onclick: () => { $('email-aviso').hidden = true; $('btn-simular').focus(); } }, 'Fechar')));
  $('email-aviso').hidden = false;
  $('email-titulo').focus();
  anunciar(`Pedido ${pedido.id} simulado e email registado`);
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

function regrasRota(tipo, rota) {
  if (tipo === 'funeral') return 'Registo interno (telefone/balcão) · Prioridade alta (urgente)';
  if (tipo === 'uncao') return 'Registo interno (telefone/balcão; sem formulário no site) · Urgente se assinalado';
  if (tipo === 'movimento') return 'Segue para o Cartório, que encaminha (ou email próprio do movimento com CC ao Cartório)';
  return rota.rotaLabel;
}

function desenharReencaminhamento() {
  const paroco = vista.papel === 'paroco';
  const modoAtual = Object.hasOwn(MODOS_EMAIL, estado.reencaminhamento?.modoEmail)
    ? estado.reencaminhamento.modoEmail
    : 'resumo_estruturado';

  $('reencaminhamento-modo').replaceChildren(
    h('fieldset', { className: 'escolha-vertical' },
      h('legend', {}, 'Modo de privacidade dos emails'),
      ...Object.entries(MODO_RESUMO).map(([chave, info]) => {
        const ativo = chave === modoAtual;
        return h('label', {
          className: 'opcao opcao--cartao',
          'data-ativo': ativo
        },
        h('input', {
          type: 'radio',
          id: `modo-email-${chave}`,
          name: 'modoEmail',
          value: chave,
          checked: ativo,
          disabled: !paroco,
          onchange: () => {
            if (!paroco) return;
            executar(null, (e) => motor.mudarModoEmail(e, chave, vista.papel), `Modo de email alterado para ${info.titulo}`);
          }
        }),
        h('span', { className: 'opcao-cartao-texto' },
          h('strong', {}, info.titulo),
          h('span', { className: 'dica' }, info.descricao)));
      })),
    ...(paroco
      ? [h('p', { className: 'dica' }, 'A alteração aplica-se de imediato aos novos emails simulados e às pré-visualizações dos pedidos.')]
      : [
        h('p', { className: 'alerta' }, 'Só o pároco pode mudar o modo de privacidade dos emails.'),
        h('button', {
          type: 'button',
          id: 'btn-modo-ver-paroco',
          className: 'botao',
          onclick: () => {
            mudarPapel('paroco');
            $(`modo-email-${estado.reencaminhamento?.modoEmail ?? 'resumo_estruturado'}`)?.focus();
          }
        }, 'Experimentar como pároco')
      ]));

  const linhasRotas = Object.entries(TIPOS).map(([tipo, nome]) => {
    const rota = ROTAS_REENCAMINHAMENTO[tipo] ?? { para: EMAIL_GERAL, cc: '', rotaLabel: 'Contacto Geral' };
    const destinoPartes = [rota.para];
    if (rota.cc) destinoPartes.push(`CC: ${rota.cc}`);
    if (rota.ccUrgente) destinoPartes.push(`CC se urgente: ${rota.ccUrgente}`);
    return h('tr', {},
      h('th', { scope: 'row' }, nome),
      h('td', {}, destinoPartes.join(' · ')),
      h('td', {}, regrasRota(tipo, rota)));
  });

  const movsComEmail = estado.movimentos.filter((m) => m.email);

  $('reencaminhamento-rotas').replaceChildren(
    h('h3', {}, 'Destinos por tipo de pedido'),
    h('div', { className: 'tabela-envolta' },
      h('table', { className: 'tabela-rotas' },
        h('caption', { className: 'so-leitor' }, 'Endereços de reencaminhamento de emails por tipo de pedido'),
        h('thead', {},
          h('tr', {},
            h('th', { scope: 'col' }, 'Tipo'),
            h('th', { scope: 'col' }, 'Destino'),
            h('th', { scope: 'col' }, 'Regras'))),
        h('tbody', {}, linhasRotas))),
    ...(movsComEmail.length
      ? [
        h('h4', {}, 'Movimentos com email próprio configurado nesta sessão'),
        h('ul', { className: 'lista-simples' }, movsComEmail.map((m) => h('li', {},
          h('span', {},
            h('strong', {}, m.nome),
            h('span', {}, `${m.email}${m.email.toLowerCase() !== EMAIL_CARTORIO.toLowerCase() ? ` (CC: ${EMAIL_CARTORIO})` : ''}`)))))
      ]
      : []),
    h('p', { className: 'dica' }, `Todos os pedidos para movimentos (sem email próprio configurado) seguem para ${EMAIL_CARTORIO}, que os encaminha.`));

  const emails = transporte.listarEmailsSimulados();
  $('reencaminhamento-historico').replaceChildren(
    h('h3', {}, 'Últimos emails reencaminhados (demo)'),
    ...(emails.length
      ? [h('ol', { className: 'emails-simulados' }, emails.map((item) => {
        const chave = `${item.idPedido}|${item.enviadoEm}`;
        const existePedido = estado.pedidos.some((p) => p.id === item.idPedido);
        const modoInfo = MODO_RESUMO[item.modo];
        const meta = [
          ['Para', `${item.para}${item.rotaLabel ? ` (${item.rotaLabel})` : ''}`],
          item.cc && ['CC', item.cc],
          ['Assunto', item.assunto],
          item.responderA && ['Responder a', item.responderA],
          ['Prioridade', PRIORIDADE_TEXTO[item.prioridade] ?? item.prioridade],
          ['Modo', modoInfo ? modoInfo.titulo : (MODOS_EMAIL[item.modo] ?? item.modo)],
          ['Registado', momento(new Date(item.enviadoEm))]
        ].filter(Boolean);
        return h('li', {},
          h('details', {
            className: 'email-item',
            open: emailsHistoricoAbertos.has(chave),
            ontoggle: (ev) => {
              if (ev.currentTarget.open) emailsHistoricoAbertos.add(chave);
              else emailsHistoricoAbertos.delete(chave);
            }
          },
          h('summary', {}, `${item.assunto} — ${item.para} (${momento(new Date(item.enviadoEm))})`),
          h('div', { className: 'email-item-corpo' },
            h('dl', { className: 'reencaminhamento-dl' },
              meta.map(([termo, valor]) => h('div', {}, h('dt', {}, termo), h('dd', {}, valor)))),
            h('pre', { className: 'email-corpo' }, item.corpo),
            existePedido && h('button', {
              type: 'button',
              className: 'botao',
              onclick: () => {
                Object.assign(vista, { mostrar: 'todos', tipo: '', meus: false });
                abrirSeparador('pedidos', { focar: false });
                abrirPedido(item.idPedido);
              }
            }, `Abrir pedido ${item.idPedido}`))));
      }))]
      : [h('p', { className: 'vazio' }, 'Ainda não há emails reencaminhados nesta sessão. Experimente «Simular pedido do site» ou submeta um pedido numa das propostas.')]));
}

function desenharPrevia() {
  const semana = Array.from({ length: 7 }, (_, i) => motor.somarDias(hoje(), i));
  const { aviso, boletim } = estado;
  $('previa').replaceChildren(
    ...(origemProposta
      ? [h('p', { className: 'previa-acao' },
        h('a', { href: origemProposta.href, className: 'botao' }, 'Voltar à proposta para ver alterações'))]
      : []),
    ...(aviso.ativo ? [h('p', { className: 'previa-aviso' }, aviso.texto)] : []),
    ...motor.especiaisEmDestaque(estado, hoje()).map((e) => h('div', { className: 'previa-especial' },
      h('h3', {}, `Horário especial: ${e.nome}`),
      h('p', {}, e.porConfirmar
        ? `${diaTitulo(e.data)}. ${textoPorConfirmar(e.semMissa)}. Para o publicar, crie um horário especial para este dia.`
        : `${diaTitulo(e.data)}. Missas: ${horasDe(e.missas)}. Lausperene: ${e.lausperene || 'não há'}.${e.cartorioFechado ? ' Cartório fechado.' : ''}`))),
    h('h3', {}, 'Próximos 7 dias'),
    h('p', { className: 'dica' }, 'Seguem o horário habitual. Nos feriados nacionais o Cartório aparece fechado. No Natal, no Ano Novo, nas vésperas e no Tríduo Pascal, o site diz que o horário está por confirmar até criar um horário especial para esses dias.'),
    h('ul', { className: 'previa-semana' }, semana.map((d) => {
      const horario = motor.horarioDoDia(estado, d);
      const missas = horario.missas.map((m) => m.hora + (m.local === CAPELA ? ' (Capela, a confirmar)' : ''));
      const nome = horario.especial || horario.porConfirmar;
      return h('li', { 'data-especial': Boolean(nome) },
        h('strong', {}, diaTitulo(d) + (nome ? `, ${nome}` : '')),
        h('span', {}, `Missas: ${horario.porConfirmar && !horario.semMissa ? 'a confirmar' : horasDe(missas)}`),
        h('span', {}, `Lausperene: ${horario.porConfirmar ? 'a confirmar' : horario.lausperene || 'não há'}`),
        h('span', {}, `Cartório: ${horario.cartorio.toLowerCase()}`));
    })),
    h('h3', {}, 'Boletim da semana'),
    ...(boletim.publicado
      ? [h('p', {}, h('strong', {}, boletim.publicado.titulo)), h('p', { className: 'previa-texto' }, boletim.publicado.texto),
        h('p', { className: 'dica' }, `Publicado por ${boletim.publicado.por}, ${momento(new Date(boletim.publicado.em))}`)]
      : [h('p', {}, 'Ainda sem boletim publicado.')]),
    h('h3', {}, 'Movimentos'),
    h('ul', { className: 'previa-movimentos' }, estado.movimentos.map((m) => h('li', {},
      h('strong', {}, m.nome, m.exemplo && h('span', { className: 'etiqueta-exemplo' }, ' (Exemplo a confirmar)')),
      h('span', { className: 'dica' }, m.categoria, m.email && ` · ${m.email}`),
      h('span', {}, m.resumo)))));
}

function preencherSemana() {
  $('s-missas').value = estado.semanal.missas[Number($('s-dia').value)].join(', ');
}

function preencherMovimento() {
  limparErros($('form-movimento'));
  const m = estado.movimentos.find((x) => x.id === $('m-id').value);
  $('m-nome').value = m?.nome ?? '';
  $('m-categoria').value = m?.categoria ?? CATEGORIAS_MOVIMENTOS[3];
  $('m-resumo').value = m?.resumo ?? '';
  $('m-email').value = m?.email ?? '';
  $('m-exemplo').checked = Boolean(m?.exemplo);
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
    const dados = { ...d, exemplo: d.exemplo === 'on' };
    if (!executar($('form-movimento'), (e) => motor.guardarMovimento(e, dados), 'Movimento guardado')) return;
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
  desenharReencaminhamento();
  preencherSelectMovimentosRegisto();
  const domingo = domingoAtual();
  $('capela').checked = !estado.capelaSem.includes(domingo);
  $('capela-texto').textContent = `Pode haver Missa na Capela do Livramento às ${estado.semanal.capela?.[0] ?? '10h30'}, ${dia(domingo)}. Desligue se não houver.`;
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

function abrirSeparador(nome, { focar = true } = {}) {
  document.body.dataset.separador = nome;
  separadores.forEach((tab) => {
    const ativo = tab.id === `tab-${nome}`;
    tab.setAttribute('aria-selected', String(ativo));
    tab.tabIndex = ativo ? 0 : -1;
    $(tab.getAttribute('aria-controls')).hidden = !ativo;
  });
  desenhar();
  if (focar) $(`tab-${nome}`).focus();
}

function abrirPedidoDoHash({ reler = false } = {}) {
  const match = window.location.hash.match(/^#pedido=(PED-\d{4}-\d+)$/);
  if (!match) return false;
  if (reler) estado = armazem.ler();
  const id = match[1];
  if (!estado.pedidos.some((p) => p.id === id)) {
    anunciar(`Pedido ${id} não encontrado nesta demonstração.`);
    return false;
  }
  Object.assign(vista, { mostrar: 'todos', tipo: '', meus: false });
  abrirSeparador('pedidos', { focar: false });
  abrirPedido(id);
  return true;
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
formRegisto.elements.tipo.addEventListener('change', () => {
  limparErros(formRegisto);
  atualizarRegisto();
});
formRegisto.elements.data.addEventListener('input', (e) => formRegisto.elements.hora.replaceChildren(...opcoesDeMissa(e.target.value)));
$('i-data').addEventListener('input', desenharFolha);
$('i-missa').addEventListener('change', desenharFolha);
$('btn-imprimir').addEventListener('click', () => window.print());
$('btn-repor').addEventListener('click', () => $('dialogo-repor').showModal());
$('dialogo-repor').addEventListener('close', () => {
  if ($('dialogo-repor').returnValue === 'repor') iniciar(armazem.repor(), 'Exemplos repostos');
  $('dialogo-repor').returnValue = '';
});
let ultimoHoje = hoje();
function atualizarSeMudouDia() {
  const agoraHoje = hoje();
  if (agoraHoje === ultimoHoje) return;
  ultimoHoje = agoraHoje;
  $('e-data').min = agoraHoje;
  formRegisto.elements.data.min = agoraHoje;
  desenhar();
}

window.addEventListener('storage', (e) => {
  if (e.key !== null && e.key !== motor.CHAVE) return;
  estado = armazem.ler();
  desenhar();
});
window.addEventListener('hashchange', () => { abrirPedidoDoHash({ reler: true }); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizarSeMudouDia(); });
window.setInterval(atualizarSeMudouDia, 60000);

function iniciar(inicial, mensagem) {
  estado = inicial;
  rascunhos.clear();
  fichasEmailAbertas.clear();
  emailsHistoricoAbertos.clear();
  movimentosAssinatura = '';
  Object.assign(vista, { mostrar: 'todos', tipo: '', meus: false, pedido: motor.ordenarPedidos(estado.pedidos)[0]?.id ?? null });
  $('email-aviso').hidden = true;
  mostrarDetalhe('lista');
  escolherMissaDaFolha(motor.proximaMissaComIntencoes(estado, hoje()) ?? { data: hoje(), hora: '', local: '' });
  preencherFormularios();
  desenhar();
  if (mensagem) anunciar(mensagem);
}

if (origemProposta) {
  const linkProposta = $('link-voltar-proposta');
  if (linkProposta) {
    linkProposta.href = origemProposta.href;
    linkProposta.hidden = false;
  }
}
$('filtro-tipo').append(...opcoes(Object.entries(TIPOS)));
$('r-tipo').append(...opcoes(Object.entries(TIPOS)));
$('r-tipo-intencao').append(...opcoes(INTENCOES.map((x) => [x, x])));
$('s-dia').append(...opcoes([1, 2, 3, 4, 5, 6, 0].map((n) => [String(n), DIAS[n]])));
$('m-categoria').append(...opcoes(CATEGORIAS_MOVIMENTOS.map((c) => [c, c])));
ligarFormularios();
document.body.dataset.separador = 'pedidos';
iniciar(estado);
abrirPedidoDoHash();
