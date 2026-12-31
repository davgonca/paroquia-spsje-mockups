import {
  CHAVE,
  criarArmazem,
  proximaMissa,
  horarioDoDia,
  estadoCartorio,
  hojeEmLisboa,
  especiaisEmDestaque,
  somarDias
} from '../shared/motor-paroquia.js';
import { diaLiturgico } from '../shared/calendario-liturgico.js';
import {
  dataCurta,
  diaSemanaCurto,
  diaTitulo,
  estadoCapelaDomingo,
  formatarProximaMissa,
  linhasCapela,
  linhasLausperene,
  linhasMissas,
  listar,
  textoPorConfirmar
} from '../shared/horarios-texto.js';
import { CATEGORIAS_MOVIMENTOS, LOGOTIPOS_MOVIMENTOS } from '../shared/paroquia-data.js';

const root = document.documentElement;
const announcer = document.getElementById('live-announcer');
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
const vpGroup = document.getElementById('viewport-switch');
const vpButtons = Array.from(document.querySelectorAll('[data-set-vp]'));
const ctaOpiniao = document.getElementById('cta-opiniao');
const frames = Array.from(document.querySelectorAll('.viewport-frame'));
const filterBtns = Array.from(document.querySelectorAll('[data-mov-filter]'));
const avisoEl = document.getElementById('aviso-paroquial');
const avisoTextoEl = document.getElementById('aviso-paroquial-texto');
const especiaisEl = document.getElementById('especiais-destaque');
const especiaisListaEl = document.getElementById('especiais-lista');

const agora = () => new Date();

const armazem = criarArmazem({
  getItem: (chave) => window.localStorage.getItem(chave),
  setItem: (chave, valor) => window.localStorage.setItem(chave, valor)
}, agora);

/* Movimentos da pré-visualização da proposta 3: a mesma lista das propostas, com o que o Cartório tiver mudado.
   Os filtros seguem a ordem de CATEGORIAS_MOVIMENTOS. */
const FILTROS = ['liturgia', 'caridade', 'escutismo', 'comunidade'];
const listaMovimentos = document.querySelector('[data-movimentos]');
let movCards = [];
let movimentosDesenhados = '';

function criarCartaoMovimento(mov) {
  const cartao = document.createElement('article');
  cartao.className = 'mov-item';
  cartao.dataset.movCat = FILTROS[CATEGORIAS_MOVIMENTOS.indexOf(mov.categoria)] ?? '';
  const logo = LOGOTIPOS_MOVIMENTOS[mov.id];
  if (logo) {
    const img = document.createElement('img');
    Object.assign(img, { src: logo.ficheiro, alt: '', width: logo.largura, height: logo.altura, loading: 'lazy' });
    cartao.append(img);
  }
  const partes = [['span', mov.categoria], ['strong', mov.nome], ['p', mov.resumo]].map(([tag, texto]) => {
    const el = document.createElement(tag);
    el.textContent = texto;
    return el;
  });
  partes[0].className = 'kicker-ouro';
  const corpo = document.createElement('div');
  corpo.append(...partes);
  cartao.append(corpo);
  return cartao;
}

/* Mostra só a área escolhida nos botões e diz quantos movimentos ficaram à vista */
function filtrarMovimentos() {
  const cat = filterBtns.find((b) => b.getAttribute('aria-pressed') === 'true')?.getAttribute('data-mov-filter') ?? 'todos';
  movCards.forEach((card) => { card.hidden = cat !== 'todos' && card.dataset.movCat !== cat; });
  return movCards.filter((card) => !card.hidden).length;
}

/* Só refaz os cartões quando a lista muda, e mantém a área que estava escolhida */
function atualizarMovimentos({ movimentos }) {
  const assinatura = JSON.stringify(movimentos);
  if (!listaMovimentos || assinatura === movimentosDesenhados) return;
  movimentosDesenhados = assinatura;
  movCards = movimentos.map(criarCartaoMovimento);
  listaMovimentos.replaceChildren(...movCards);
  filtrarMovimentos();
}

function announce(message) {
  if (!announcer) return;
  announcer.textContent = '';
  requestAnimationFrame(() => {
    announcer.textContent = message;
  });
}

function isMotionReduced() {
  return root.hasAttribute('data-sem-movimento');
}

function formatarLausperene(infoHoje) {
  return infoHoje.lausperene || 'Sem Lausperene hoje';
}

function formatarCartorio(cart, hoje) {
  if (cart.aberto) return `Aberto agora (${cart.horarioHoje})`;
  if (cart.porConfirmar) return cart.horarioHoje;
  if (cart.proximoHorario === 'a confirmar') {
    if (cart.proximoDia === somarDias(hoje, 1)) return 'Fechado · amanhã: a confirmar';
    if (cart.proximoDia) return `Fechado · ${diaSemanaCurto(cart.proximoDia)}: a confirmar`;
  }
  if (cart.proximoDia === hoje) return `Fechado · hoje ${cart.proximoHorario}`;
  if (cart.proximoDia === somarDias(hoje, 1)) return `Fechado · amanhã ${cart.proximoHorario}`;
  if (cart.proximoDia) return `Fechado · ${diaSemanaCurto(cart.proximoDia)} ${cart.proximoHorario}`;
  return 'Fechado';
}

/* Horário da semana nas listas [data-horario]: os períodos «10h00–12h00» nunca se partem em duas linhas */
function atualizarHorarios({ semanal }) {
  const linhas = { missas: linhasMissas(semanal), capela: linhasCapela(semanal), lausperene: linhasLausperene(semanal) };
  document.querySelectorAll('[data-horario]').forEach((lista) => {
    lista.replaceChildren(...linhas[lista.getAttribute('data-horario')].map(({ etiqueta, valor }) => {
      const linha = document.createElement(lista.tagName === 'UL' ? 'li' : 'p');
      const dias = document.createElement('strong');
      dias.textContent = `${etiqueta}:`;
      linha.append(dias, ' ', ...valor.split(/(\S+–\S+)/).map((parte, i) => {
        if (i % 2 === 0) return parte;
        const periodo = document.createElement('span');
        periodo.className = 'hora';
        periodo.textContent = parte;
        return periodo;
      }));
      return linha;
    }));
  });
}

function atualizarAviso(estado) {
  if (!avisoEl || !avisoTextoEl) return;
  const ativo = Boolean(estado.aviso?.ativo && estado.aviso.texto);
  avisoTextoEl.textContent = ativo ? estado.aviso.texto : '';
  avisoEl.hidden = !ativo;
}

function atualizarEspeciais(estado, hoje) {
  if (!especiaisEl || !especiaisListaEl) return;
  const lista = especiaisEmDestaque(estado, hoje);
  especiaisListaEl.replaceChildren();
  if (!lista.length) {
    especiaisEl.hidden = true;
    return;
  }

  lista.forEach((esp) => {
    const item = document.createElement('li');
    const titulo = document.createElement('strong');
    titulo.textContent = `${esp.nome} (${diaSemanaCurto(esp.data)} ${dataCurta(esp.data)}): `;

    const partes = [];
    if (esp.porConfirmar) partes.push(textoPorConfirmar(esp.semMissa));
    else if (!esp.missas.length) partes.push('Sem Missa');
    else partes.push(`${esp.missas.length === 1 ? 'Missa às' : 'Missas às'} ${listar(esp.missas)}`);
    if (esp.lausperene) partes.push(`Lausperene ${esp.lausperene}`);
    if (esp.cartorioFechado) partes.push('Cartório fechado');

    item.append(titulo, document.createTextNode(partes.join(' · ')));
    especiaisListaEl.append(item);
  });
  especiaisEl.hidden = false;
}

/* Salvaguarda caso alguma imagem não carregue */
document.querySelectorAll('img[data-fallback-img]').forEach((img) => {
  img.addEventListener('error', () => {
    img.hidden = true;
  });
});

/* O mesmo conteúdo nas 5 propostas: rodapé, acolhimento e urgências */
[['rodape-comum', '[data-rodape]'], ['acolher-comum', '[data-acolher]']].forEach(([modelo, destino]) => {
  const template = document.getElementById(modelo);
  if (!template) return;
  const conteudo = template.content;
  document.querySelectorAll(destino).forEach((el) => {
    el.append(conteudo.cloneNode(true));
  });
});

function atualizarEstadoVivo() {
  const instante = agora();
  const hoje = hojeEmLisboa(instante);
  const estado = armazem.ler();
  const prox = proximaMissa(estado, instante);
  const infoHoje = horarioDoDia(estado, hoje);
  const cart = estadoCartorio(estado, instante);

  const textos = {
    dia: diaTitulo(hoje),
    missa: formatarProximaMissa(prox),
    lausperene: formatarLausperene(infoHoje),
    cartorio: formatarCartorio(cart, hoje),
    capela: estadoCapelaDomingo(estado, hoje).resumoCurto,
    'cartorio-horario': estado.semanal.cartorio,
    'missas-domingo': listar(estado.semanal.missas[0]) || 'sem Missa habitual'
  };

  document.querySelectorAll('[data-hoje]').forEach((el) => {
    const chave = el.getAttribute('data-hoje');
    if (Object.hasOwn(textos, chave)) {
      el.textContent = textos[chave];
    }
  });
  document.querySelectorAll('[data-figura-do-tempo]').forEach((img) => {
    img.src = `img/painel/${diaLiturgico(hoje).figura}.webp`;
  });

  atualizarHorarios(estado);
  atualizarMovimentos(estado);
  atualizarAviso(estado);
  atualizarEspeciais(estado, hoje);
}

atualizarEstadoVivo();
window.setInterval(atualizarEstadoVivo, 60000);

window.addEventListener('storage', (event) => {
  if (event.key !== null && event.key !== CHAVE) return;
  atualizarEstadoVivo();
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) atualizarEstadoVivo();
});

function activateTab(tab, moveFocus) {
  const targetId = tab.getAttribute('data-target');
  const apply = () => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((p) => {
      p.hidden = p.id !== targetId;
    });
    if (vpGroup) {
      vpGroup.hidden = !document.querySelector('#' + targetId + ' .viewport-frame');
    }
    if (ctaOpiniao) {
      ctaOpiniao.hidden = targetId === 'panel-opiniao';
    }
  };

  if (!document.startViewTransition || isMotionReduced()) {
    apply();
    if (moveFocus) tab.focus();
  } else {
    const transition = document.startViewTransition(apply);
    transition.finished.finally(() => {
      if (moveFocus) tab.focus();
    });
  }

  tab.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' });
  announce('Vista selecionada: ' + tab.textContent.trim());
}

tabs.forEach((tab, idx) => {
  tab.addEventListener('click', () => activateTab(tab, false));
  tab.addEventListener('keydown', (event) => {
    let next = null;
    if (event.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
    else if (event.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
    else if (event.key === 'Home') next = tabs[0];
    else if (event.key === 'End') next = tabs[tabs.length - 1];
    if (next) {
      event.preventDefault();
      activateTab(next, true);
    }
  });
});

document.querySelectorAll('[data-open-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetTab = document.getElementById(btn.getAttribute('data-open-tab'));
    if (targetTab) {
      activateTab(targetTab, true);
      window.scrollTo({ top: 0, behavior: isMotionReduced() ? 'auto' : 'smooth' });
    }
  });
});

vpButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.getAttribute('data-set-vp');
    frames.forEach((f) => f.setAttribute('data-viewport', mode));
    vpButtons.forEach((b) => {
      b.setAttribute('aria-pressed', String(b === btn));
    });
    announce(mode === 'mobile' ? 'Pré-visualização em formato telemóvel' : 'Pré-visualização em formato computador');
  });
});

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    announce(`${filtrarMovimentos()} movimentos visíveis`);
  });
});

/* Perguntas ao Conselho: as respostas ficam só nesta página, até a pessoa as copiar */
const btnCopiar = document.getElementById('btn-copiar');
if (btnCopiar) {
  const estadoEl = document.getElementById('opiniao-estado');
  const resumo = document.getElementById('opiniao-resumo');
  const campoTexto = document.getElementById('opiniao-texto');
  const opcoes = (nome) => Array.from(document.querySelectorAll('input[name="' + nome + '"]'));
  const escolhidas = (nome) => opcoes(nome).filter((o) => o.checked).map((o) => o.value).join('; ');
  const escrito = (id) => document.getElementById(id).value.trim();

  /* A segunda escolha tem de ser diferente da primeira */
  opcoes('q1-primeira').forEach((primeira) => {
    primeira.addEventListener('change', () => {
      opcoes('q1-segunda').forEach((segunda) => {
        segunda.disabled = segunda.value === primeira.value;
        if (segunda.disabled) segunda.checked = false;
      });
    });
  });

  /* Pergunta 3: no máximo duas */
  opcoes('q3').forEach((opcao) => {
    opcao.addEventListener('change', () => {
      const cheio = opcoes('q3').filter((o) => o.checked).length >= 2;
      opcoes('q3').forEach((o) => { o.disabled = cheio && !o.checked; });
    });
  });

  btnCopiar.addEventListener('click', async () => {
    const respostas = [
      ['1. Primeira escolha', escolhidas('q1-primeira')],
      ['1. Segunda escolha', escolhidas('q1-segunda')],
      ['1. Porquê', escrito('q1-porque')],
      ['2. Mais fácil de ler', escolhidas('q2')],
      ['3. Procuraria primeiro', escolhidas('q3')],
      ['4. Mudaria ou juntaria', escrito('q4')],
      ['5. O meu movimento ou serviço', escrito('q5')],
      ['Movimento que represento', escrito('q-movimento')]
    ];

    if (!respostas.some((r) => r[1])) {
      resumo.hidden = true;
      estadoEl.textContent = 'Responda a pelo menos uma pergunta antes de copiar.';
      return;
    }

    campoTexto.value = 'A minha opinião sobre o site da paróquia\n\n' +
      respostas.map((r) => r[0] + ': ' + (r[1] || 'sem resposta')).join('\n');
    resumo.hidden = false;

    try {
      await navigator.clipboard.writeText(campoTexto.value);
      estadoEl.textContent = 'Respostas copiadas. Agora cole-as numa mensagem e envie-a a quem lhe enviou este link. Obrigado!';
    } catch {
      campoTexto.focus();
      campoTexto.select();
      estadoEl.textContent = 'Não foi possível copiar automaticamente. O texto está selecionado em baixo: copie-o e cole-o numa mensagem.';
    }
  });
}
