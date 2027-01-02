/* Proposta 5, «Painel de Azulejos»: virar os azulejos, mergulhar nas salas e mudar o painel com o ano litúrgico.
   Os horários, formulários, Boletim e movimentos vêm dos blocos partilhados (shared/site-publico.js). */
import {
  celebracaoSemMissa, CHAVE, criarArmazem, diaPorConfirmar, estadoCartorio, hojeEmLisboa, horarioDoDia, missasDoDia, proximaMissa, somarDias
} from '../../shared/motor-paroquia.js';
import {
  anoLiturgicoDe, celebracoesDoMes, diaLiturgico, FESTAS_DO_ANO, proximaFesta
} from '../../shared/calendario-liturgico.js';
import { diaTitulo, formatarProximaMissa, listar, textoPorConfirmar } from '../../shared/horarios-texto.js';
import {
  comReferenciasPorExtenso, leiturasDoDia, ligacaoOficial, ligacaoPassoARezar, referenciaPorExtenso
} from '../../shared/leituras.js';
import { CAPELA, CONTACTOS, IGREJA, MOVIMENTOS, ORGANIZACAO } from '../../shared/paroquia-data.js';
import { perguntasFrequentes, POR_FAZER } from '../../shared/perguntas.js';
import { h, preencher } from '../../shared/site-publico.js';
import {
  acontecimentosDoDia, AJUDAS, CORES, NOTICIAS, ORACOES, proximosAcontecimentos, SIMBOLOS
} from '../../shared/vida-paroquial.js';
import { emFrases, ligarVoz, podeOuvir } from '../../shared/voz.js';

const CHAVE_VELA = 'paroquia_spsje_vela';
const PINTURAS = '../../img/painel/';
const SVG = 'http://www.w3.org/2000/svg';

const $ = (id) => document.getElementById(id);
const raiz = document.documentElement;
const painel = $('painel');
const verso = $('verso');
const carta = $('carta');
const salas = [...document.querySelectorAll('.sala')];
const azulejos = new Map([...document.querySelectorAll('[data-azulejo]')].map((b) => [b.dataset.azulejo, b]));

const armazem = criarArmazem({
  getItem: (chave) => window.localStorage.getItem(chave),
  setItem: (chave, valor) => window.localStorage.setItem(chave, valor)
}, () => new Date());

const quietos = window.matchMedia('(prefers-reduced-motion: reduce)');
const semMovimento = () => raiz.hasAttribute('data-sem-movimento') || quietos.matches;

/* ---------- Datas ---------- */

const formatar = (opcoes) => {
  const f = new Intl.DateTimeFormat('pt-PT', { ...opcoes, timeZone: 'UTC' });
  return (iso) => f.format(new Date(`${iso}T00:00:00Z`));
};
const diaEMes = formatar({ day: 'numeric', month: 'long' });
const comAno = formatar({ day: 'numeric', month: 'long', year: 'numeric' });
const mesEAno = formatar({ month: 'long', year: 'numeric' });
const diasEntre = (de, ate) => Math.round((Date.parse(ate) - Date.parse(de)) / 86400000);
const eData = (texto) => /^\d{4}-\d{2}-\d{2}$/.test(texto ?? '') && !Number.isNaN(Date.parse(texto)) && somarDias(texto, 0) === texto;

const hoje = () => hojeEmLisboa(new Date());
const pedidoNoEndereco = new URLSearchParams(window.location.search).get('dia');
/* Vazio quer dizer «hoje»: assim o painel muda sozinho à meia-noite */
let diaEscolhido = eData(pedidoNoEndereco) ? pedidoNoEndereco : '';
const dia = () => diaEscolhido || hoje();
const daquiA = (n) => (n === 1 ? 'é amanhã' : `daqui a ${n} dias`);

let estado = armazem.ler();

/* ---------- Peças comuns ---------- */

const cor = (nome, { com = '' } = {}) => h('span', { className: 'cor' },
  h('span', { className: 'cor-amostra', 'data-cor': nome, 'aria-hidden': 'true' }),
  `${CORES[nome].nome}${com ? `: ${com}` : ''}`);

const botaoSala = (sala, texto) => h('a', { href: `#sala-${sala}`, className: 'botao botao--forte' }, texto);

const linhas = (pares) => h('dl', { className: 'factos' },
  pares.filter(Boolean).map(([nome, valor, dito]) => h('div', { 'data-ouvir': dito }, h('dt', {}, nome), h('dd', {}, valor))));

const anuncios = new WeakMap();
function anunciar(mensagem, id = 'anuncio') {
  const alvo = $(id);
  if (!alvo || !mensagem) return;
  const anterior = anuncios.get(alvo) ?? { relogio: 0, ultimo: '' };
  const texto = mensagem === anterior.ultimo ? `${mensagem}\u00A0` : mensagem;
  alvo.textContent = '';
  window.requestAnimationFrame(() => { alvo.textContent = texto; });
  window.clearTimeout(anterior.relogio);
  const relogio = window.setTimeout(() => {
    if (alvo.textContent === texto) alvo.textContent = '';
  }, 5000);
  anuncios.set(alvo, { relogio, ultimo: mensagem });
}

const nomeDoMovimento = (id) => (estado.movimentos ?? MOVIMENTOS).find((m) => m.id === id)?.nome ?? '';

const encontro = (a) => h('li', { className: 'encontro' },
  h('p', { className: 'encontro-quando' }, h('strong', {}, diaTitulo(a.data)), ` às ${a.hora}`),
  h('p', { className: 'encontro-titulo' }, a.titulo),
  h('p', { className: 'encontro-local' }, a.local));

const listaDeEncontros = (lista) => h('ul', { className: 'encontros', role: 'list' }, lista.map(encontro));

/* No Tríduo Pascal, no Natal, no Ano Novo e nas vésperas o motor devolve diaPorConfirmar até haver horário especial */
function missasEm(iso, { curto = false } = {}) {
  const semMissa = celebracaoSemMissa(estado, iso);
  if (semMissa && curto) return 'Não há Missa';
  if (diaPorConfirmar(estado, iso)) return textoPorConfirmar(semMissa);
  const horas = missasDoDia(estado, iso).filter((m) => m.local === IGREJA).map((m) => m.hora);
  return horas.length ? listar(horas) : 'Sem Missa na igreja';
}

function temCapela(iso) {
  if (missasDoDia(estado, iso).some((m) => m.local === CAPELA)) return true;
  const semana = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return semana === 0 && Boolean(diaPorConfirmar(estado, iso))
    && !estado.capelaSem.includes(iso) && estado.semanal.capela.length > 0;
}

/* ---------- O painel ---------- */

function desenharFigura(lit) {
  const simbolo = SIMBOLOS[lit.figura];
  const chamas = lit.figura === 'advento' ? lit.velas : (lit.figura === 'pascoa' ? 1 : 0);
  preencher($('figura'),
    h('img', { className: 'pintura', src: `${PINTURAS}${lit.figura}.webp`, alt: `${simbolo.nome}. ${simbolo.alt}.`, width: 900, height: 900 }),
    Array.from({ length: chamas }, (_, i) => h('img', { className: 'chama', 'data-lugar': `${lit.figura}-${i + 1}`, src: `${PINTURAS}chama.webp`, alt: '', width: 90, height: 150 })));
  raiz.setAttribute('data-tempo', lit.tempo);
  $('fita').setAttribute('data-cor', lit.cor);
}

let figuraAtual = '';
function desenharPainel() {
  estado = armazem.ler();
  const iso = dia();
  const lit = diaLiturgico(iso);
  const leituras = leiturasDoDia(iso);

  $('dia-titulo').textContent = diaEMes(iso);
  $('dia-nome').textContent = lit.nome;
  $('viagem').hidden = iso === hoje();
  $('viagem-texto').textContent = iso.slice(0, 4) === hoje().slice(0, 4) ? 'Está a ver outro dia.' : `Está a ver um dia de ${iso.slice(0, 4)}.`;

  const figura = `${lit.figura}|${lit.tempo}|${lit.velas}|${lit.cor}`;
  if (figura !== figuraAtual) {
    figuraAtual = figura;
    desenharFigura(lit);
  }

  const mostra = {
    missas: iso === hoje() ? formatarProximaMissa(proximaMissa(estado, new Date()), { curto: true }) : missasEm(iso, { curto: true }),
    leituras: leituras?.evangelho ?? 'do dia',
    santo: lit.santos[0]?.nome ?? 'do mês',
    vela: velaAcesa() ? 'Acesa' : 'Acender',
    calendario: diaEMes(iso)
  };
  document.querySelectorAll('[data-mostra]').forEach((el) => { el.textContent = mostra[el.dataset.mostra]; });
  $('chama-pequena').hidden = !velaAcesa();
}

function verDia(iso) {
  diaEscolhido = iso === hoje() ? '' : iso;
  calendario.escolhido = dia();
  calendario.mes = dia().slice(0, 7);
  desenharTudo();
}

/* ---------- O verso de cada azulejo ---------- */

const VERSOS = {
  ano() {
    const lit = diaLiturgico(dia());
    const simbolo = SIMBOLOS[lit.figura];
    const festa = proximaFesta(dia());
    return [simbolo.nome,
      h('p', {}, simbolo.texto),
      linhas([
        ['Tempo', SIMBOLOS[lit.tempo].tempo],
        ['Cor', cor(lit.cor, { com: CORES[lit.cor].texto })],
        ['A seguir', `${festa.nome}, ${daquiA(festa.faltam)}`]
      ]),
      botaoSala('ano', 'Rodar o ano')];
  },
  missas() {
    const agora = new Date();
    const iso = dia();
    const info = horarioDoDia(estado, iso);
    const cartorio = estadoCartorio(estado, agora);
    return ['Missas',
      iso === hoje() && h('p', { className: 'destaque' }, formatarProximaMissa(proximaMissa(estado, agora))),
      linhas([
        [iso === hoje() ? 'Hoje' : diaTitulo(iso), missasEm(iso)],
        temCapela(iso) && ['Capela do Livramento', 'De 15 em 15 dias. Confirme no Cartório.'],
        iso === hoje() && ['Lausperene', info.lausperene || 'Hoje não há'],
        iso === hoje() && ['Cartório', cartorio.porConfirmar ? cartorio.horarioHoje : (cartorio.aberto ? 'Aberto agora' : 'Fechado agora')]
      ]),
      botaoSala('missas', 'Ver todos os horários'),
      h('button', { type: 'button', className: 'botao', 'data-iniciar-pedido': 'missa' }, 'Pedir uma intenção')];
  },
  leituras() {
    const l = leiturasDoDia(dia());
    return ['Evangelho do dia',
      l && h('p', { className: 'destaque' }, l.evangelho),
      h('p', {}, l ? l.resumo : 'As leituras deste dia ainda não estão nesta maquete. Pode lê-las na página oficial.'),
      botaoSala('leituras', 'Abrir as leituras')];
  },
  santo() {
    const { santos, nome } = diaLiturgico(dia());
    if (!santos.length) {
      let iso = somarDias(dia(), 1);
      while (!diaLiturgico(iso).santos.length) iso = somarDias(iso, 1);
      const proximo = diaLiturgico(iso).santos[0];
      return [dia() === hoje() ? 'Hoje não há santo marcado' : 'Neste dia não há santo marcado',
        h('p', {}, `A Igreja celebra: ${nome}.`),
        h('p', {}, h('strong', {}, `A seguir, ${diaTitulo(iso).toLowerCase()}: ${proximo.nome}. `), proximo.texto),
        botaoSala('calendario', 'Ver os santos do mês')];
    }
    const [primeiro, ...outros] = santos;
    return [primeiro.nome,
      h('p', { className: 'grau' }, primeiro.padroeiro ? 'Padroeiro da nossa paróquia' : `${diaEMes(dia())}, ${primeiro.grau}`),
      h('p', {}, primeiro.texto),
      outros.map((s) => h('p', {}, h('strong', {}, `${s.nome}. `), s.texto)),
      botaoSala('calendario', 'Ver os santos do mês')];
  },
  vela() {
    return ['Uma vela, uma oração',
      h('p', {}, velaAcesa()
        ? 'A sua vela está acesa. Fica assim, neste telemóvel, até à meia-noite.'
        : 'Entre numa sala em silêncio, escolha por quem quer rezar e acenda uma vela.'),
      botaoSala('vela', velaAcesa() ? 'Voltar à vela' : 'Entrar e acender')];
  },
  calendario() {
    return ['Os próximos dias',
      listaDeEncontros(proximosAcontecimentos(dia(), 3)),
      botaoSala('calendario', 'Abrir o calendário')];
  },
  noticias() {
    const pub = estado.boletim?.publicado;
    if (pub) {
      return ['Boletim da semana',
        h('p', { className: 'grau' }, 'Publicado ao vivo no Cartório'),
        h('p', {}, h('strong', {}, pub.titulo)),
        h('p', { className: 'boletim-texto verso-boletim' }, pub.texto),
        botaoSala('noticias', 'Ler as notícias e o Boletim')];
    }
    const [primeira] = NOTICIAS;
    return ['Notícias da paróquia',
      h('p', { className: 'grau' }, diaEMes(primeira.data)),
      h('p', {}, h('strong', {}, `${primeira.titulo}. `), primeira.texto),
      botaoSala('noticias', 'Ler as notícias e o Boletim')];
  },
  ajudar() {
    return ['Ajudar a paróquia',
      h('p', {}, 'Cada um dá o que pode: tempo, bens, voz, oração ou um donativo por MB WAY.'),
      h('p', { className: 'destaque' }, CONTACTOS.mbway),
      botaoSala('ajudar', 'Ver como posso ajudar'),
      botaoCopiarMbway()];
  },
  pedidos() {
    return ['Fazer um pedido',
      h('p', {}, 'Missa por alguém, Batismo, Matrimónio, Crisma, Catequese ou uma certidão. O Cartório recebe e responde.'),
      linhas([['Cartório', `2.ª a 6.ª, ${estado.semanal.cartorio}`]]),
      botaoSala('pedidos', 'Preencher o pedido'),
      h('a', { href: '#sala-sacramentos', className: 'botao' }, 'Conhecer os Sacramentos')];
  },
  movimentos() {
    return ['Grupos e encontros',
      h('p', {}, 'Quem somos, o que fazemos e quando nos encontramos. Há lugar para todas as idades.'),
      listaDeEncontros(proximosAcontecimentos(dia(), 60).filter((a) => a.movimento).slice(0, 2)),
      botaoSala('movimentos', 'Conhecer os grupos'),
      h('a', { href: '#sala-organizacao', className: 'botao' }, 'Como nos organizamos')];
  },
  acolher() {
    return ['Precisa de nós?',
      h('p', {}, 'Está de luto, a passar por um momento difícil ou com vontade de voltar à Igreja? Não tem de o fazer sozinho.'),
      h('a', { href: CONTACTOS.telefoneHref, className: 'botao botao--forte' }, `Ligar: ${CONTACTOS.telefone}`),
      h('a', { href: '#sala-acolher', className: 'botao' }, 'Ver todas as formas de falar connosco')];
  }
};

const relogiosCopiar = new WeakMap();
function botaoCopiarMbway() {
  return h('button', {
    type: 'button',
    className: 'botao',
    onclick: async (evento) => {
      const botao = evento.currentTarget;
      window.clearTimeout(relogiosCopiar.get(botao));
      try {
        await navigator.clipboard.writeText(CONTACTOS.mbway.replace(/\s/g, ''));
        botao.textContent = 'Número copiado';
        anunciar(`Número MB WAY (${CONTACTOS.mbway}) copiado.`);
      } catch {
        botao.textContent = 'Copie o número à mão';
        anunciar(`Número MB WAY para donativos: ${CONTACTOS.mbway}.`);
      }
      relogiosCopiar.set(botao, window.setTimeout(() => { botao.textContent = 'Copiar o número MB WAY'; }, 4000));
    }
  }, 'Copiar o número MB WAY');
}

/* ---------- Virar o azulejo ---------- */

let abertoEm = '';
const centro = (r) => [r.left + r.width / 2, r.top + r.height / 2];

/* O azulejo sai da parede, vira no ar e chega em grande; ao fechar faz o caminho inverso */
function animarCarta(origem, sentido) {
  if (semMovimento()) return null;
  const de = origem.getBoundingClientRect();
  const ate = carta.getBoundingClientRect();
  const [x0, y0] = centro(de);
  const [x1, y1] = centro(ate);
  const naParede = `translate3d(${x0 - x1}px, ${y0 - y1}px, 0) scale(${de.width / ate.width}, ${de.height / ate.height}) rotateY(-180deg)`;
  const noAr = `translate3d(${(x0 - x1) * 0.45}px, ${(y0 - y1) * 0.45 - 24}px, 120px) scale(${(1 + de.width / ate.width) / 2}, ${(1 + de.height / ate.height) / 2}) rotateY(-95deg)`;
  const passos = [{ transform: naParede }, { transform: noAr, offset: 0.48 }, { transform: 'none' }];
  return carta.animate(passos, {
    duration: sentido > 0 ? 780 : 520,
    easing: 'cubic-bezier(.5, .1, .25, 1)',
    direction: sentido > 0 ? 'normal' : 'reverse',
    fill: 'both'
  });
}

function mostrarVerso(id) {
  const origem = azulejos.get(id);
  const [titulo, ...corpo] = VERSOS[id]();
  carta.getAnimations().forEach((a) => a.cancel());
  verso.removeAttribute('data-a-fechar');
  azulejos.forEach((b) => { if (b !== origem) b.removeAttribute('data-fora'); });
  abertoEm = id;
  $('verso-titulo').textContent = titulo;
  const acoes = corpo.flat().filter((n) => n && n.classList?.contains('botao'));
  const texto = corpo.flat().filter((n) => n && !acoes.includes(n));
  preencher($('verso-corpo'), ...texto, h('div', { className: 'verso-acoes' }, acoes));
  const peca = origem.parentElement.classList;
  $('carta-frente').setAttribute('data-forma', peca.contains('peca--larga') || peca.contains('peca--figura') ? 'inteira' : 'peca');
  $('carta-frente').querySelector('img').src = origem.querySelector('.pintura').src;
  if (!verso.open) verso.showModal();
  $('verso-corpo').parentElement.scrollTop = 0;
  $('verso-titulo').focus({ preventScroll: true });
  origem.setAttribute('data-fora', '');
  const animacao = animarCarta(origem, 1);
  animacao?.finished.then(() => animacao.cancel()).catch(() => {});
}

async function guardarVerso({ mergulhar = false } = {}) {
  if (!verso.open) return;
  const origem = azulejos.get(abertoEm);
  abertoEm = '';
  if (!mergulhar && origem?.checkVisibility()) {
    const animacao = animarCarta(origem, -1);
    verso.setAttribute('data-a-fechar', '');
    await animacao?.finished.catch(() => {});
    animacao?.cancel();
    verso.removeAttribute('data-a-fechar');
  }
  origem?.removeAttribute('data-fora');
  if (abertoEm) return;
  verso.close();
  if (!mergulhar) origem?.focus({ preventScroll: true });
}

/* ---------- Mergulhar numa sala ---------- */

/* Salas sem azulejo próprio: o foco volta ao azulejo que as abriu */
const AZULEJO_DA_SALA = { sacramentos: 'pedidos', organizacao: 'movimentos' };
let alturaDaParede = 0;
let salaAberta = '';

function mostrarSala(sala, desde) {
  const antes = salaAberta;
  if (!antes) alturaDaParede = window.scrollY;
  salaAberta = sala.id;
  painel.setAttribute('data-fechado', '');
  salas.forEach((s) => s.toggleAttribute('data-aberta', s === sala));
  if (antes === sala.id) return;
  calarVozes();
  window.scrollTo({ top: 0, behavior: 'instant' });
  sala.querySelector('h1').focus({ preventScroll: true });
  if (!desde || semMovimento()) return;
  const s = sala.getBoundingClientRect();
  const recorte = `inset(${Math.max(0, desde.top - s.top)}px ${Math.max(0, s.right - desde.right)}px ${Math.max(0, s.bottom - desde.bottom)}px ${Math.max(0, desde.left - s.left)}px round 4px)`;
  sala.animate([{ clipPath: recorte }, { clipPath: 'inset(0 0 0 0 round 0)' }], { duration: 520, easing: 'cubic-bezier(.3, .7, .2, 1)' });
}

function mostrarParede() {
  if (!salaAberta) return;
  calarVozes();
  const nome = salaAberta.replace('sala-', '');
  salaAberta = '';
  salas.forEach((s) => s.removeAttribute('data-aberta'));
  painel.removeAttribute('data-fechado');
  window.scrollTo({ top: alturaDaParede, behavior: 'instant' });
  const origem = azulejos.get(AZULEJO_DA_SALA[nome] ?? nome) ?? painel.querySelector(`a[href="#sala-${nome}"]`);
  (origem ?? $('dia-titulo')).focus({ preventScroll: true });
}

/* O endereço diz onde estamos (#missas é o verso, #sala-missas é a sala):
   assim o botão «voltar» do telemóvel fecha o que está aberto, em vez de sair do site */
function seguirEndereco() {
  let alvo = '';
  try { alvo = decodeURIComponent(window.location.hash.slice(1)); } catch { return; }
  const sala = salas.find((s) => s.id === alvo);
  if (sala) {
    const desde = verso.open ? carta.getBoundingClientRect() : null;
    guardarVerso({ mergulhar: true });
    mostrarSala(sala, desde);
    return;
  }
  /* «Saltar para o conteúdo» também muda o endereço, mas não fecha nada */
  if (alvo && !azulejos.has(alvo)) return;
  mostrarParede();
  if (azulejos.has(alvo)) {
    if (abertoEm !== alvo) mostrarVerso(alvo);
  } else {
    guardarVerso();
  }
}

function irPara(alvo, { substituir = false } = {}) {
  const endereco = alvo ? `#${alvo}` : window.location.pathname + window.location.search;
  const fundo = (window.history.state?.fundo ?? 0) + (substituir ? 0 : 1);
  window.history[substituir ? 'replaceState' : 'pushState']({ fundo }, '', endereco);
  seguirEndereco();
}

/* Se foi a página a abrir, fechar é andar para trás; se a pessoa chegou por uma ligação, fica no painel.
   «Voltar ao painel» recua até à parede, mesmo depois de passar por várias salas */
function recuar(passos) {
  if (passos) window.history.go(-passos);
  else irPara('', { substituir: true });
}
const fechar = () => recuar(window.history.state?.fundo ? 1 : 0);
const voltarAoPainel = () => recuar(window.history.state?.fundo ?? 0);

/* ---------- Sala: a roda do ano ---------- */

const roda = { ano: 0, dia: '' };

function no(tag, atributos) {
  const el = document.createElementNS(SVG, tag);
  Object.entries(atributos).forEach(([nome, valor]) => el.setAttribute(nome, valor));
  return el;
}

function desenharRoda() {
  if (!roda.dia) roda.dia = dia();
  const a = anoLiturgicoDe(roda.dia);
  const total = diasEntre(a.advento, a.fim) + 1;
  const semanas = total / 7;
  if (roda.ano !== a.ano) {
    roda.ano = a.ano;
    const svg = no('svg', { viewBox: '-100 -100 200 200', 'aria-hidden': 'true', focusable: 'false' });
    const ponto = (r, angulo) => `${(Math.sin(angulo) * r).toFixed(2)} ${(-Math.cos(angulo) * r).toFixed(2)}`;
    for (let n = 0; n < semanas; n += 1) {
      const de = (n / semanas) * 2 * Math.PI + 0.012;
      const ate = ((n + 1) / semanas) * 2 * Math.PI - 0.012;
      svg.append(no('path', {
        d: `M${ponto(74, de)} L${ponto(97, de)} A97 97 0 0 1 ${ponto(97, ate)} L${ponto(74, ate)} A74 74 0 0 0 ${ponto(74, de)}Z`,
        class: 'semana', 'data-cor': diaLiturgico(somarDias(a.advento, n * 7)).cor, 'data-semana': String(n)
      }));
    }
    preencher($('roda-anel'), svg);
    $('roda-dia').max = String(total - 1);
    preencher($('roda-festas'), FESTAS_DO_ANO.map((f) => h('button', {
      type: 'button', className: 'peca-festa', 'data-festa': f.data(a.ano), onclick: () => rodarPara(f.data(a.ano), { anunciarMudanca: true })
    }, f.nome)), h('button', { type: 'button', className: 'peca-festa', onclick: () => rodarPara(hoje(), { anunciarMudanca: true }) }, 'Hoje'));
  }

  const lit = diaLiturgico(roda.dia);
  const simbolo = SIMBOLOS[lit.figura];
  const posicao = diasEntre(a.advento, roda.dia);
  const barra = $('roda-dia');
  barra.value = String(posicao);
  barra.setAttribute('aria-valuetext', `${comAno(roda.dia)}, ${lit.nome}`);
  document.querySelectorAll('.semana').forEach((s) => s.toggleAttribute('data-atual', Number(s.dataset.semana) === Math.floor(posicao / 7)));
  document.querySelectorAll('.peca-festa[data-festa]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.festa === roda.dia)));
  preencher($('roda-centro'), h('img', { src: `${PINTURAS}${lit.figura}.webp`, alt: simbolo.alt, width: 900, height: 900 }));
  preencher($('roda-detalhe'),
    h('h2', {}, comAno(roda.dia)),
    h('p', { className: 'roda-nome' }, lit.nome),
    linhas([['Tempo', SIMBOLOS[lit.tempo].tempo], ['Cor', cor(lit.cor, { com: CORES[lit.cor].texto })]]),
    h('h3', {}, simbolo.nome),
    h('p', {}, simbolo.texto),
    h('button', { type: 'button', className: 'botao botao--forte', onclick: () => { verDia(roda.dia); alturaDaParede = 0; irPara(''); } }, 'Ver o painel neste dia'));
}

function rodarPara(iso, { anunciarMudanca = false } = {}) {
  roda.dia = iso;
  desenharRoda();
  if (anunciarMudanca) {
    const lit = diaLiturgico(roda.dia);
    anunciar(`${comAno(roda.dia)}: ${lit.nome}`, 'roda-anuncio');
  }
}

/* ---------- Sala: leituras ---------- */

const voz = podeOuvir() ? ligarVoz($('ouvir'), $('leituras-corpo')) : null;

/* Vê-se «Lc 1, 57-66» e ouve-se «Evangelho segundo São Lucas, capítulo 1…» */
function linhaDaLeitura(nome, referencia) {
  const dita = referenciaPorExtenso(referencia);
  return [nome, referencia, dita.startsWith(nome) ? dita : `${nome}: ${dita}`];
}

let leiturasDesenhadas = '';
function desenharLeituras() {
  const iso = dia();
  /* O que muda noutro separador não mexe nas leituras: quem está a ouvir não perde o lugar */
  if (iso === leiturasDesenhadas) return;
  leiturasDesenhadas = iso;
  voz?.parar();
  const lit = diaLiturgico(iso);
  const l = leiturasDoDia(iso);
  $('ouvir').hidden = !l || !voz;
  $('ouvir-nota').hidden = !l;
  $('ouvir-nota').textContent = voz
    ? 'A voz do seu aparelho lê as referências, o resumo e a pergunta. Os textos completos estão na página oficial.'
    : 'Este navegador não consegue ler em voz alta.';
  preencher($('leituras-corpo'),
    h('h2', { 'data-ouvir': '' }, diaTitulo(iso)),
    h('p', { className: 'leituras-dia', 'data-ouvir': '' }, lit.nome),
    l ? [
      linhas([
        linhaDaLeitura('Primeira leitura', l.primeira),
        linhaDaLeitura('Salmo', l.salmo),
        l.segunda && linhaDaLeitura('Segunda leitura', l.segunda),
        linhaDaLeitura('Evangelho', l.evangelho)
      ]),
      h('h3', { 'data-ouvir': '' }, 'Em poucas palavras'),
      h('p', { className: 'leituras-resumo' }, emFrases(l.resumo).map((f) => h('span', { 'data-ouvir': comReferenciasPorExtenso(f) }, f))),
      l.pergunta && h('p', { className: 'leituras-pergunta' }, h('span', { 'data-ouvir': '' }, l.pergunta))
    ] : h('p', { className: 'leituras-resumo' }, 'As leituras deste dia ainda não estão nesta maquete. Estão sempre na página oficial.'),
    h('p', {}, h('a', { href: ligacaoOficial(iso), className: 'botao botao--forte', rel: 'noopener' }, 'Ler os textos completos em liturgia.pt')),
    /* As orações são publicadas com poucas semanas de avanço: mais à frente a página estaria vazia */
    iso <= somarDias(hoje(), 7) && h('p', {}, h('a', { href: ligacaoPassoARezar(iso), className: 'botao', rel: 'noopener' }, 'Rezar com o Passo a Rezar (áudio)')),
    h('p', { className: 'nota' }, `${lit.domingo ? `Domingos do Ano ${lit.ciclo}` : `Dias da semana do ano ${lit.ferial === 'I' ? 'ímpar' : 'par'}`}. Resumos de exemplo, a rever com o pároco.`));
}

/* ---------- Sala: a vela ---------- */

let velaNestaVisita = '';
function velaAcesa() {
  let guardada = velaNestaVisita;
  try { guardada = window.localStorage.getItem(CHAVE_VELA) ?? guardada; } catch { /* sem armazenamento: vale para esta visita */ }
  return guardada === hoje();
}

function mudarVela(acesa) {
  velaNestaVisita = acesa ? hoje() : '';
  try {
    if (acesa) window.localStorage.setItem(CHAVE_VELA, velaNestaVisita);
    else window.localStorage.removeItem(CHAVE_VELA);
  } catch { /* sem armazenamento: vale para esta visita */ }
  desenharVela();
  desenharPainel();
}

function desenharVela() {
  const acesa = velaAcesa();
  $('sala-vela').toggleAttribute('data-acesa', acesa);
  $('vela-botao').setAttribute('aria-pressed', String(acesa));
  $('vela-rotulo').textContent = acesa ? 'Vela acesa. Toque para apagar' : 'Toque para acender';
  const escolhida = document.querySelector('input[name="intencao"]:checked')?.value;
  const oracao = ORACOES.find((o) => o.intencao === escolhida) ?? ORACOES[0];
  preencher($('vela-oracao'), acesa && [
    h('h2', {}, oracao.titulo),
    h('p', {}, oracao.linhas.flatMap((linha, i) => (i ? [h('br'), linha] : [linha])))
  ]);
}

/* ---------- Sala: calendário ---------- */

const calendario = { mes: dia().slice(0, 7), escolhido: dia() };
const DIAS_DA_SEMANA = [['Segunda', '2.ª'], ['Terça', '3.ª'], ['Quarta', '4.ª'], ['Quinta', '5.ª'], ['Sexta', '6.ª'], ['Sábado', 'Sáb.'], ['Domingo', 'Dom.']];

function desenharCalendario() {
  const dias = celebracoesDoMes(calendario.mes);
  $('mes-titulo').textContent = mesEAno(dias[0].data);
  const inicio = (new Date(`${dias[0].data}T00:00:00Z`).getUTCDay() + 6) % 7;
  const casas = [...Array(inicio).fill(null), ...dias];
  while (casas.length % 7) casas.push(null);
  const semanas = Array.from({ length: casas.length / 7 }, (_, i) => casas.slice(i * 7, i * 7 + 7));

  preencher($('mes-grelha'), h('table', { className: 'mes' },
    h('caption', { className: 'so-leitor' }, `Dias de ${mesEAno(dias[0].data)}`),
    h('thead', {}, h('tr', {}, DIAS_DA_SEMANA.map(([nome, curto]) => h('th', { scope: 'col', abbr: nome }, curto)))),
    h('tbody', {}, semanas.map((semana) => h('tr', {}, semana.map((d) => h('td', {}, d && casaDoDia(d))))))));
  desenharDetalheDoDia();
}

function casaDoDia(d) {
  const encontros = acontecimentosDoDia(d.data).length;
  const grande = d.grau === 'solenidade' || d.grau === 'festa';
  const nome = [diaTitulo(d.data), d.nome, encontros && `${encontros} ${encontros === 1 ? 'encontro' : 'encontros'}`].filter(Boolean).join('. ');
  return h('button', {
    type: 'button', className: 'casa', 'data-dia': d.data, 'data-cor': d.cor, 'data-grande': grande, 'data-hoje': d.data === hoje(),
    'data-encontros': encontros > 0, 'aria-pressed': String(d.data === calendario.escolhido), 'aria-label': nome,
    onclick: () => { calendario.escolhido = d.data; desenharCalendario(); document.querySelector(`[data-dia="${d.data}"]`).focus(); }
  }, String(Number(d.data.slice(8))));
}

function desenharDetalheDoDia() {
  const iso = calendario.escolhido;
  const lit = diaLiturgico(iso);
  const encontros = acontecimentosDoDia(iso);
  preencher($('dia-detalhe'),
    h('h2', {}, diaTitulo(iso)),
    h('p', { className: 'dia-detalhe-nome' }, lit.nome),
    linhas([
      ['Cor', cor(lit.cor)],
      ['Missas', missasEm(iso)],
      temCapela(iso) && ['Capela', 'De 15 em 15 dias, a confirmar no Cartório']
    ]),
    lit.santos.length > 0 && [h('h3', {}, lit.santos.length > 1 ? 'Neste dia lembramos' : 'Santo do dia'),
      lit.santos.map((s) => h('p', {}, h('strong', {}, `${s.nome}. `), s.texto))],
    encontros.length > 0 && [h('h3', {}, 'Na paróquia'), listaDeEncontros(encontros)],
    h('div', { className: 'verso-acoes' },
      h('button', { type: 'button', className: 'botao botao--forte', onclick: () => { verDia(iso); irPara('sala-leituras'); } }, 'Leituras deste dia'),
      h('button', { type: 'button', className: 'botao', onclick: () => { verDia(iso); alturaDaParede = 0; irPara(''); } }, 'Ver o painel neste dia')));
}

function mudarMes(passo) {
  const [ano, mes] = calendario.mes.split('-').map(Number);
  calendario.mes = new Date(Date.UTC(ano, mes - 1 + passo, 1)).toISOString().slice(0, 7);
  calendario.escolhido = dia().startsWith(calendario.mes) ? dia() : `${calendario.mes}-01`;
  desenharCalendario();
}

/* ---------- Salas de conteúdo fixo ---------- */

function desenharNoticias() {
  preencher($('noticias-lista'), NOTICIAS.map((n) => h('li', {}, h('article', { className: 'noticia' },
    h('p', { className: 'noticia-data' }, comAno(n.data)),
    h('h2', {}, n.titulo),
    h('p', {}, n.texto)))));
}

function desenharAjudar() {
  preencher($('ajudar-corpo'),
    h('div', { className: 'donativo' },
      h('h2', {}, 'Donativo por MB WAY'),
      h('p', { className: 'donativo-numero' }, CONTACTOS.mbway),
      h('p', {}, 'Para as despesas da igreja, a caridade e as obras. Qualquer valor ajuda.'),
      botaoCopiarMbway()),
    h('ul', { className: 'ajudas', role: 'list' }, AJUDAS.map((a) => h('li', { className: 'ajuda' },
      h('h2', {}, a.titulo),
      h('p', {}, a.texto),
      a.sala
        ? h('a', { href: `#sala-${a.sala}`, className: 'botao' }, a.acao)
        : h('button', { type: 'button', className: 'botao', 'data-iniciar-pedido': a.pedido, 'data-movimento-id': a.movimento ?? false }, a.acao)))),
    h('p', { className: 'nota' }, 'Formas de ajudar de exemplo, a combinar com o pároco e com os movimentos.'));
}

function desenharEncontros() {
  preencher($('encontros'),
    h('h2', {}, 'Próximos encontros'),
    h('ul', { className: 'encontros encontros--grelha', role: 'list' }, proximosAcontecimentos(dia(), 60).filter((a) => a.movimento).slice(0, 6).map((a) => {
      const item = encontro(a);
      item.append(h('p', { className: 'encontro-grupo' }, nomeDoMovimento(a.movimento)));
      return item;
    })),
    h('p', { className: 'nota' }, 'Dias e horas de exemplo, a indicar por cada grupo.'));
}

/* ---------- Sala: como nos organizamos ---------- */

const areas = () => [...$('organizacao').querySelectorAll('details')];
/* Para se ouvir tudo, as áreas têm de estar abertas: abrem-se antes de a voz começar */
$('ouvir-organizacao').querySelector('[data-voz="tocar"]').addEventListener('click', () => areas().forEach((a) => { a.open = true; }));
const vozOrganizacao = podeOuvir() ? ligarVoz($('ouvir-organizacao'), $('organizacao')) : null;
$('ouvir-organizacao').hidden = !vozOrganizacao;

const calarVozes = () => [voz, vozOrganizacao].forEach((v) => v?.parar());

function listaDeGrupos(grupos) {
  return h('ul', { className: 'organizacao-grupos', role: 'list' }, grupos.map((g) => {
    const nome = g.nome ?? nomeDoMovimento(g.movimento);
    return h('li', {},
      h('span', { className: g.grupos && 'organizacao-ramo', 'data-ouvir': g.dito ?? nome.replace('N.ª Sr.ª', 'Nossa Senhora') }, nome),
      g.grupos && listaDeGrupos(g.grupos));
  }));
}

/* As áreas criam-se uma vez e só os grupos mudam com o Cartório: a que estiver aberta continua aberta */
let organizacaoDesenhada = '';
function desenharOrganizacao() {
  const assinatura = JSON.stringify([estado.semanal.cartorio, estado.movimentos.map((m) => [m.id, m.nome])]);
  if (assinatura === organizacaoDesenhada) return;
  organizacaoDesenhada = assinatura;
  vozOrganizacao?.parar();
  if (!$('organizacao').childElementCount) {
    preencher($('organizacao'),
      h('div', { className: 'conselhos' },
        h('p', { className: 'conselhos-paroco', 'data-ouvir': '' }, 'O Pároco'),
        h('ul', { role: 'list' }, ORGANIZACAO.conselhos.map((c) => h('li', {}, h('span', { 'data-ouvir': '' }, c))))),
      ORGANIZACAO.partes.map((parte) => h('section', { className: 'organizacao-parte' },
        h('h2', { 'data-ouvir': '' }, parte.titulo),
        parte.areas.map((a) => h('details', { className: 'sacramento-detalhes' },
          h('summary', {}, h('span', { 'data-ouvir': '' }, a.nome)),
          h('div', { id: `area-${a.id}`, className: 'sacramento-detalhes-corpo' }))))),
      h('section', { className: 'organizacao-parte' },
        h('h2', { 'data-ouvir': '' }, 'Cartório'),
        h('p', { id: 'organizacao-cartorio' })));
  }
  ORGANIZACAO.partes.forEach((parte) => parte.areas.forEach((a) => preencher($(`area-${a.id}`), listaDeGrupos(a.grupos))));
  const atende = 'de segunda a sexta-feira';
  $('organizacao-cartorio').textContent = `É o Secretariado Paroquial. Atende ${atende}, ${estado.semanal.cartorio}.`;
  $('organizacao-cartorio').dataset.ouvir = `O Cartório atende ${atende}, ${estado.semanal.cartorio.replaceAll('–', ' às ')}.`;
}

/* ---------- Sala: perguntas frequentes ---------- */

/* As perguntas criam-se uma vez e só as respostas mudam com o horário: a que estiver aberta continua aberta */
function desenharPerguntas() {
  const perguntas = perguntasFrequentes(estado);
  if (!$('perguntas').childElementCount) {
    preencher($('perguntas'), perguntas.map((p) => h('details', { className: 'sacramento-detalhes' },
      h('summary', {}, p.pergunta),
      h('div', { id: `resposta-${p.id}`, className: 'sacramento-detalhes-corpo' }))));
  }
  perguntas.forEach((p) => preencher($(`resposta-${p.id}`),
    p.resposta.map((linha) => h('p', {}, linha)),
    h('div', { className: 'acoes' }, p.acoes.map((a) => (a.pedido
      ? h('button', { type: 'button', className: 'botao', 'data-iniciar-pedido': a.pedido }, a.texto)
      : h('a', {
        href: a.sala ? `#sala-${a.sala}` : a.href,
        className: 'botao',
        target: a.fora && '_blank',
        rel: a.fora && 'noopener noreferrer',
        'aria-label': a.fora && `${a.texto} no Google Maps (nova janela)`
      }, a.texto))))));
}

/* ---------- Ligações ---------- */

function desenharTudo() {
  desenharPainel();
  desenharLeituras();
  desenharCalendario();
  desenharEncontros();
  desenharOrganizacao();
  desenharPerguntas();
  desenharVela();
}

azulejos.forEach((botao, id) => botao.addEventListener('click', () => irPara(id)));

/* Antes de o formulário partilhado se preparar, abre a sala onde ele está */
document.addEventListener('click', (evento) => {
  if (evento.target.closest('[data-iniciar-pedido]')) irPara('sala-pedidos', { substituir: verso.open });
  else if (evento.target.closest('.areas-pastorais button')) irPara('sala-movimentos');
}, true);

document.addEventListener('click', (evento) => {
  const mergulho = evento.target.closest('a[href^="#sala-"]');
  if (mergulho) {
    evento.preventDefault();
    /* A sala toma o lugar do verso: «voltar» leva logo à parede */
    irPara(mergulho.getAttribute('href').slice(1), { substituir: verso.open });
  } else if (evento.target.closest('[data-voltar]')) {
    voltarAoPainel();
  }
});

$('verso-fechar').addEventListener('click', fechar);
verso.addEventListener('cancel', (evento) => { evento.preventDefault(); fechar(); });
verso.addEventListener('click', (evento) => { if (evento.target === verso) fechar(); });
window.addEventListener('popstate', seguirEndereco);

$('viagem-hoje').addEventListener('click', () => { verDia(hoje()); $('dia-titulo').focus({ preventScroll: true }); });
$('roda-dia').addEventListener('input', (evento) => rodarPara(somarDias(anoLiturgicoDe(roda.dia).advento, Number(evento.target.value))));
$('leituras-antes').addEventListener('click', () => verDia(somarDias(dia(), -1)));
$('leituras-depois').addEventListener('click', () => verDia(somarDias(dia(), 1)));
$('mes-antes').addEventListener('click', () => mudarMes(-1));
$('mes-depois').addEventListener('click', () => mudarMes(1));
$('vela-botao').addEventListener('click', () => {
  mudarVela(!velaAcesa());
  /* Com a vela acesa, a oração tem de caber no ecrã do telemóvel sem a pessoa a procurar */
  if (velaAcesa()) $('vela-botao').scrollIntoView({ block: 'start', behavior: semMovimento() ? 'instant' : 'smooth' });
});

/* A roda também gira com o dedo; a barra e os botões fazem o mesmo com o teclado */
const anel = $('roda-anel');
const rodarComODedo = (evento) => {
  const r = anel.getBoundingClientRect();
  const [x, y] = centro(r);
  const volta = (Math.atan2(evento.clientX - x, y - evento.clientY) / (2 * Math.PI) + 1) % 1;
  const semanas = anel.querySelectorAll('.semana').length;
  rodarPara(somarDias(anoLiturgicoDe(roda.dia).advento, Math.floor(volta * semanas) * 7));
};
anel.addEventListener('pointerdown', (evento) => {
  if (!evento.target.closest('.semana')) return;
  evento.preventDefault();
  anel.setPointerCapture(evento.pointerId);
  rodarComODedo(evento);
});
anel.addEventListener('pointermove', (evento) => { if (anel.hasPointerCapture(evento.pointerId)) rodarComODedo(evento); });
$('vela-intencoes').addEventListener('change', desenharVela);

/* «Pausar movimento» também para o azulejo que esteja a virar */
window.addEventListener('paroquia:conforto', () => {
  if (semMovimento()) document.getAnimations().filter((a) => a.effect?.target === carta || salas.includes(a.effect?.target)).forEach((a) => a.finish());
});
let ultimoHoje = hoje();
function atualizarNoTempo() {
  const agoraHoje = hoje();
  if (agoraHoje === ultimoHoje) {
    desenharPainel();
    return;
  }
  ultimoHoje = agoraHoje;
  if (!diaEscolhido) {
    calendario.escolhido = agoraHoje;
    calendario.mes = agoraHoje.slice(0, 7);
    roda.dia = agoraHoje;
    desenharRoda();
  }
  desenharTudo();
}

window.addEventListener('storage', (evento) => {
  if (evento.key === null || evento.key === CHAVE || evento.key === CHAVE_VELA) desenharTudo();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizarNoTempo(); });
window.setInterval(atualizarNoTempo, 60000);

preencher($('vela-intencoes'), ORACOES.map((o, i) => h('label', { className: 'intencao' },
  h('input', { type: 'radio', name: 'intencao', value: o.intencao, checked: i === 0 }),
  h('span', {}, o.intencao))));
preencher($('por-fazer'), POR_FAZER.map((p) => h('li', {},
  h('p', {}, h('strong', {}, `${p.titulo}. `), p.texto),
  h('p', { className: 'por-fazer-quem' }, `Quem pode responder: ${p.quem}`))));
desenharNoticias();
desenharAjudar();
desenharTudo();
desenharRoda();
seguirEndereco();
raiz.setAttribute('data-painel-pronto', '');
