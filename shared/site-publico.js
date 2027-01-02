/* Controlador interativo partilhado pelas 5 propostas do site público.
   Consome exclusivamente shared/paroquia-data.js, shared/motor-paroquia.js e shared/transporte.js.
   Construção segura de DOM: só createElement e textContent (nunca HTML a partir de texto, nem estilos inline). */
import * as motor from './motor-paroquia.js';
import {
  AREAS_PASTORAIS,
  BOLETINS_ARQUIVO,
  CAPELA,
  CATEGORIAS_MOVIMENTOS,
  CONTACTOS,
  EMAIL_CARTORIO,
  EMAIL_GERAL,
  IGREJA,
  LIGACOES_MAPA,
  LOGOTIPOS_MOVIMENTOS,
  NOTA_ORDEM,
  ROTAS_REENCAMINHAMENTO,
  SACRAMENTOS
} from './paroquia-data.js';
import {
  dataCurta,
  diaSemanaCurto,
  diaSemanaIndice,
  diaTitulo,
  estadoCapelaDomingo,
  formatarProximaMissa,
  linhasCapela,
  linhasLausperene,
  linhasMissas,
  listar,
  textoPorConfirmar
} from './horarios-texto.js';
import { criarTransporte } from './transporte.js';

const DIAS_SEMANA = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado'
];
const ORDEM_SEMANA = [1, 2, 3, 4, 5, 6, 0];

/* Endereço de um ficheiro da raiz do projeto, seja qual for a página que usa este módulo */
const daRaiz = (ficheiro) => new URL(`../${ficheiro}`, import.meta.url).href;

const TIPOS_FORMULARIO = [
  { id: 'missa', rotulo: 'Marcação de Missa' },
  { id: 'batizado', rotulo: 'Batismo' },
  { id: 'casamento', rotulo: 'Matrimónio' },
  { id: 'crisma', rotulo: 'Crisma' },
  { id: 'catequese', rotulo: 'Catequese / 1.ª Comunhão' },
  { id: 'certidao', rotulo: 'Certidão' },
  { id: 'acolhimento', rotulo: 'Acolhimento' },
  { id: 'movimento', rotulo: 'Contacto com Movimento' }
];

const ROTULO_TIPO = Object.fromEntries(TIPOS_FORMULARIO.map((t) => [t.id, t.rotulo]));
const SACRAMENTO_POR_TIPO = new Map(
  SACRAMENTOS.filter((s) => s.tipoPedido).map((s) => [s.tipoPedido, s])
);

const SUBTIPOS_POR_TIPO = {
  batizado: {
    rotulo: 'Para quem é o Batismo (facultativo)',
    opcoes: [
      ['', 'Por definir'],
      ['Criança', 'Criança'],
      ['Jovem ou Adulto', 'Jovem ou Adulto']
    ]
  },
  casamento: {
    rotulo: 'Modalidade pretendida (facultativo)',
    opcoes: [
      ['', 'Por definir'],
      ['Celebração na Igreja Paroquial', 'Celebração na Igreja Paroquial'],
      ['Preparação / Processo noutra paróquia', 'Preparação / Processo noutra paróquia']
    ]
  },
  crisma: {
    rotulo: 'Percurso de Crisma (facultativo)',
    opcoes: [
      ['', 'Por definir'],
      ['Jovens', 'Jovens (Catequese 9.º/10.º ano)'],
      ['Adultos', 'Adultos']
    ]
  },
  catequese: {
    rotulo: 'Ano de Catequese (facultativo)',
    opcoes: [
      ['', 'Por definir'],
      ['1.º ano', '1.º ano'],
      ['2.º ano', '2.º ano'],
      ['3.º ano (1.ª Comunhão)', '3.º ano (1.ª Comunhão)'],
      ['4.º ano', '4.º ano'],
      ['5.º ano', '5.º ano'],
      ['6.º ano', '6.º ano'],
      ['7.º ano', '7.º ano'],
      ['8.º ano', '8.º ano'],
      ['9.º ano', '9.º ano'],
      ['10.º ano', '10.º ano']
    ]
  },
  certidao: {
    rotulo: 'Tipo de certidão (facultativo)',
    opcoes: [
      ['', 'Por definir'],
      ['Batismo', 'Batismo'],
      ['Crisma', 'Crisma'],
      ['Matrimónio', 'Matrimónio']
    ]
  },
  acolhimento: {
    rotulo: 'Como podemos ajudar? (facultativo)',
    opcoes: [
      ['', 'Por definir'],
      ['Estou de luto', 'Estou de luto'],
      ['Preciso de ajuda', 'Preciso de ajuda'],
      ['Quero aproximar-me da Igreja', 'Quero aproximar-me da Igreja']
    ]
  }
};

const PRIORIDADE_LABEL = {
  alta: 'Alta (Urgente)',
  normal: 'Normal'
};

const MODO_PRIVACIDADE_LABEL = {
  resumo_estruturado: 'Resumo estruturado seguro',
  aviso_minimo: 'Aviso mínimo RGPD'
};

/* ---------- Construção segura de DOM (só texto e nós DOM, sem estilos inline) ---------- */

const ATRIBUTOS_DIRETOS = new Set([
  'role',
  'scope',
  'spellcheck',
  'autocorrect',
  'autocapitalize',
  'autocomplete',
  'inputmode',
  'enterkeyhint',
  'list'
]);

/* Deixa de fora as partes opcionais que não se aplicam (condição && h(…)) */
const comConteudo = (filhos) => filhos.flat(Infinity).filter((f) => f !== null && f !== undefined && f !== false);

export function h(tag, props = {}, ...filhos) {
  const el = document.createElement(tag);
  Object.entries(props).forEach(([nome, valor]) => {
    if (valor === false || valor === undefined || valor === null) return;
    if (nome.startsWith('on')) {
      el.addEventListener(nome.slice(2), valor);
    } else if (nome.includes('-') || ATRIBUTOS_DIRETOS.has(nome)) {
      el.setAttribute(nome, valor === true ? '' : String(valor));
    } else if (nome in el) {
      el[nome] = valor;
    } else {
      el.setAttribute(nome, valor === true ? '' : String(valor));
    }
  });
  el.append(...comConteudo(filhos));
  return el;
}

const codigoPostal = (morada) => morada.lastIndexOf(', ') + 2;
const moradaComMapa = (morada, href, deOnde) => h('div', { className: 'morada' },
  h('p', {}, morada.slice(0, codigoPostal(morada)), h('span', { className: 'codigo-postal' }, morada.slice(codigoPostal(morada)))),
  h('a', {
    href,
    target: '_blank',
    rel: 'noopener noreferrer',
    className: 'botao botao--pequeno',
    'aria-label': `Abrir no Google Maps o caminho ${deOnde} (nova janela)`
  }, 'Abrir no Google Maps'));

/* Troca o conteúdo de um elemento. O replaceChildren nativo escreveria «false» na página. */
export function preencher(el, ...filhos) {
  el.replaceChildren(...comConteudo(filhos));
}

function opcoes(pares, escolhida) {
  return pares.map(([value, texto]) =>
    h('option', { value, selected: value === escolhida }, texto));
}

function campo(id, rotulo, controlo, dica, idDica) {
  controlo.id = id;
  if (dica && idDica) {
    controlo.setAttribute('aria-describedby', idDica);
  }
  return h('div', { className: 'campo' },
    h('label', { htmlFor: id }, rotulo),
    controlo,
    dica && h('p', { className: 'dica', id: idDica }, dica));
}

/* ---------- Datas, horas e formatação PT-PT ---------- */

const formato = (opcoesFmt, timeZone) => {
  const fmt = new Intl.DateTimeFormat('pt-PT', { ...opcoesFmt, timeZone });
  return (data) => fmt.format(data);
};

const dataLongaFmt = formato({ day: 'numeric', month: 'long', year: 'numeric' }, 'UTC');
const momentoFmt = formato({ day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }, 'Europe/Lisbon');
const dataLonga = (iso) => dataLongaFmt(new Date(`${iso}T00:00:00Z`));

function formatarMissasFrase(horas) {
  if (!horas.length) return 'Sem Missa';
  if (horas.length === 1) return `Missa às ${horas[0]}`;
  return `Missas às ${listar(horas)}`;
}

/* Um horário especial numa linha: Missas, Lausperene e Cartório, ou que está por confirmar */
function descreverEspecial(esp) {
  return [
    ...(esp.porConfirmar
      ? [textoPorConfirmar(esp.semMissa)]
      : [formatarMissasFrase(esp.missas), esp.lausperene ? `Lausperene: ${esp.lausperene}` : 'Sem Lausperene']),
    esp.cartorioFechado ? 'Cartório fechado' : ''
  ].filter(Boolean).join(' · ');
}

function formatarCartorioResumo(cart, hoje) {
  if (cart.aberto) return `Aberto agora (${cart.horarioHoje})`;
  if (cart.porConfirmar) return cart.horarioHoje;
  if (cart.proximoHorario === 'a confirmar') {
    if (cart.proximoDia === motor.somarDias(hoje, 1)) return 'Fechado · amanhã: horário a confirmar';
    if (cart.proximoDia) return `Fechado · ${diaSemanaCurto(cart.proximoDia)}: horário a confirmar`;
  }
  if (cart.proximoDia === hoje) return `Fechado · abre hoje (${cart.proximoHorario})`;
  if (cart.proximoDia === motor.somarDias(hoje, 1)) return `Fechado · abre amanhã (${cart.proximoHorario})`;
  if (cart.proximoDia) return `Fechado · abre ${diaSemanaCurto(cart.proximoDia)} (${cart.proximoHorario})`;
  return 'Fechado';
}

const missaValor = (m) => `${m.hora}|${m.local}`;
const missaTexto = (m) => `${m.hora}, ${m.local}`;
const deMissaValor = (valor) => {
  const [hora = '', local = ''] = String(valor ?? '').split('|');
  return { hora, local };
};

function temCabecalhoExterno(el) {
  const secao = el.closest('section, footer, aside');
  if (!secao) return false;
  return [...secao.querySelectorAll('h2')].some((h2) => !el.contains(h2));
}

function urlCartorio(propostaId, pedidoId = '') {
  const query = propostaId ? `?de=${encodeURIComponent(propostaId)}` : '';
  const hash = pedidoId ? `#pedido=${encodeURIComponent(pedidoId)}` : '';
  return `../../cartorio/index.html${query}${hash}`;
}

function formatarEmailParaCopiar(email) {
  const cabecalhos = [
    `Para: ${email.para}${email.rotaLabel ? ` (${email.rotaLabel})` : ''}`,
    email.cc ? `CC: ${email.cc}` : '',
    `Assunto: ${email.assunto}`,
    email.responderA ? `Responder a: ${email.responderA}` : '',
    `Prioridade: ${PRIORIDADE_LABEL[email.prioridade] ?? email.prioridade}`,
    `Modo: ${MODO_PRIVACIDADE_LABEL[email.modo] ?? email.modo}`
  ].filter(Boolean);
  return `${cabecalhos.join('\n')}\n\n${email.corpo}`;
}

/* ---------- Arranque principal ---------- */

export function iniciarSitePublico({ propostaId = '', propostaNome = '' } = {}) {
  const agora = () => new Date();
  const hoje = () => motor.hojeEmLisboa(agora());

  const armazem = motor.criarArmazem({
    getItem: (chave) => window.localStorage.getItem(chave),
    setItem: (chave, valor) => window.localStorage.setItem(chave, valor)
  }, agora);

  const transporte = criarTransporte({ modo: 'demo', armazem, agora });
  const mediaSemMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

  let estado = armazem.ler();
  let relogioAnuncio = 0;

  /* Estado local da interface pública (preservado entre atualizações ao vivo) */
  const formEstado = {
    tipo: 'missa',
    submetendo: false
  };
  const movimentosEstado = {
    categoria: '',
    pesquisa: ''
  };
  const boletimEstado = {
    selecionado: estado.boletim.publicado ? 'publicado' : BOLETINS_ARQUIVO[0].id,
    assinaturaPublicado: '',
    assinaturaArquivo: ''
  };

  let assinaturaAviso = null;
  let assinaturaEspeciais = null;
  let assinaturaHoje = '';
  let assinaturaHorarios = '';
  let assinaturaMovimentos = '';
  let assinaturaOpcoesMissa = '';
  let dataOpcoesMissa = '';
  let assinaturaOpcoesMovimentos = '';
  let assinaturaRodape = '';

  /* Referências estáveis para não destruir inputs do utilizador em atualizações ao vivo */
  const refsForm = {
    bloco: null,
    pills: new Map(),
    formEnvolta: null,
    form: null,
    tituloAtivo: null,
    metaRota: null,
    contexto: null,
    tipoContexto: '',
    inputTipo: null,
    inputData: null,
    selectHora: null,
    dicaMissaEspecial: null,
    selectSubtipo: null,
    selectMovimento: null,
    dicaMovimentoRota: null,
    dicaPormenores: null,
    btnSubmeter: null,
    confirmacao: null
  };

  const refsMovimentos = {
    bloco: null,
    botoesCat: new Map(),
    inputPesquisa: null,
    contagem: null,
    lista: null,
    vazio: null
  };

  const refsBoletim = {
    bloco: null,
    leitura: null,
    arquivoLista: null
  };

  /* ---------- Acessibilidade, anúncios e transições progressivas ---------- */

  function movimentoReduzido() {
    return document.documentElement.hasAttribute('data-sem-movimento') || mediaSemMovimento.matches;
  }

  function obterAnunciador() {
    let el = document.getElementById('anuncio') ?? document.getElementById('live-announcer');
    if (!el) {
      el = h('p', {
        id: 'anuncio',
        className: 'anuncio',
        role: 'status',
        'aria-live': 'polite',
        'aria-atomic': 'true'
      });
      document.body.append(el);
    }
    return el;
  }

  function anunciar(mensagem) {
    if (!mensagem) return;
    const alvo = obterAnunciador();
    alvo.textContent = '';
    window.requestAnimationFrame(() => {
      alvo.textContent = mensagem;
    });
    window.clearTimeout(relogioAnuncio);
    relogioAnuncio = window.setTimeout(() => {
      if (alvo.textContent === mensagem) alvo.textContent = '';
    }, 6000);
  }

  function comTransicaoVista(atualizar, aoTerminar) {
    if (typeof document.startViewTransition !== 'function' || movimentoReduzido()) {
      atualizar();
      if (aoTerminar) aoTerminar();
      return;
    }
    try {
      const transicao = document.startViewTransition(() => {
        atualizar();
      });
      if (aoTerminar) {
        transicao.finished.catch(() => {}).finally(aoTerminar);
      }
    } catch {
      atualizar();
      if (aoTerminar) aoTerminar();
    }
  }

  function deslocarPara(el) {
    if (!el) return;
    const alvo = el.closest('section') ?? el;
    alvo.scrollIntoView({
      behavior: movimentoReduzido() ? 'auto' : 'smooth',
      block: 'start'
    });
  }

  const relogiosCopiar = new WeakMap();

  async function copiarTexto(texto, mensagemSucesso, mensagemFalha) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(texto);
        anunciar(mensagemSucesso);
        return true;
      }
    } catch { /* fallback abaixo */ }
    anunciar(mensagemFalha);
    return false;
  }

  /* Imprime só o bloco pedido (ver shared/print-publico.css); o menu do navegador imprime a página toda */
  function imprimirBloco(nome) {
    const raiz = document.documentElement;
    raiz.setAttribute('data-imprimir', nome);
    window.addEventListener('afterprint', () => raiz.removeAttribute('data-imprimir'), { once: true });
    window.print();
  }

  /* ---------- Blocos ao vivo: inline [data-vivo], aviso, especiais, hoje, horarios ---------- */

  function atualizarTextosVivos() {
    const instante = agora();
    const diaHoje = hoje();
    const prox = motor.proximaMissa(estado, instante);
    const infoHoje = motor.horarioDoDia(estado, diaHoje);
    const cart = motor.estadoCartorio(estado, instante);
    const capela = estadoCapelaDomingo(estado, diaHoje);

    const mapa = {
      missa: formatarProximaMissa(prox),
      lausperene: infoHoje.lausperene || 'Sem Lausperene hoje',
      cartorio: formatarCartorioResumo(cart, diaHoje),
      capela: capela.resumoCurto,
      'cartorio-horario': estado.semanal.cartorio,
      'cartorio-estado': cart.porConfirmar ? 'A confirmar' : (cart.aberto ? 'Aberto' : 'Fechado')
    };

    document.querySelectorAll('[data-vivo]').forEach((el) => {
      const chave = el.getAttribute('data-vivo');
      if (Object.hasOwn(mapa, chave)) {
        el.textContent = mapa[chave];
        if (chave === 'cartorio-estado') {
          el.setAttribute('data-aberto', cart.porConfirmar ? 'por-confirmar' : String(cart.aberto));
        }
      }
    });
  }

  function desenharAviso() {
    const blocos = document.querySelectorAll('[data-bloco="aviso"]');
    if (!blocos.length) return;
    const texto = String(estado.aviso?.texto ?? '').trim();
    const ativo = Boolean(estado.aviso?.ativo && texto);
    const assinatura = ativo ? texto : '';
    if (assinatura === assinaturaAviso) return;
    assinaturaAviso = assinatura;

    blocos.forEach((bloco) => {
      if (!ativo) {
        bloco.hidden = true;
        bloco.replaceChildren();
        return;
      }
      bloco.hidden = false;
      preencher(bloco,
        h('div', { className: 'aviso-paroquial-faixa', role: 'note', 'aria-label': 'Aviso da paróquia' },
          h('div', { className: 'largura aviso-paroquial-conteudo' },
            h('span', { className: 'aviso-paroquial-etiqueta' }, 'Aviso da paróquia'),
            h('p', { className: 'aviso-paroquial-texto' }, texto)))
      );
    });
  }

  function desenharEspeciais() {
    const blocos = document.querySelectorAll('[data-bloco="especiais"]');
    if (!blocos.length) return;
    const lista = motor.especiaisEmDestaque(estado, hoje());
    const assinatura = JSON.stringify(lista);
    if (assinatura === assinaturaEspeciais) return;
    assinaturaEspeciais = assinatura;

    blocos.forEach((bloco) => {
      if (!lista.length) {
        bloco.hidden = true;
        bloco.replaceChildren();
        return;
      }
      bloco.hidden = false;
      const titulo = lista.length === 1
        ? 'Horário especial nos próximos 15 dias'
        : 'Horários especiais nos próximos 15 dias';

      preencher(bloco,
        h('div', { className: 'especiais-caixa', role: 'note', 'aria-label': titulo },
          h('p', { className: 'especiais-etiqueta' }, titulo),
          h('ul', { className: 'especiais-lista', role: 'list' },
            lista.map((esp) => h('li', {},
              h('strong', {}, `${esp.nome} (${diaTitulo(esp.data)}):`),
              h('span', {}, descreverEspecial(esp))))))
      );
    });
  }

  function desenharHoje() {
    const blocos = document.querySelectorAll('[data-bloco="hoje"]');
    if (!blocos.length) return;

    const instante = agora();
    const diaHoje = hoje();
    const prox = motor.proximaMissa(estado, instante);
    const infoHoje = motor.horarioDoDia(estado, diaHoje);
    const cart = motor.estadoCartorio(estado, instante);
    const capela = estadoCapelaDomingo(estado, diaHoje);
    const assinatura = JSON.stringify({ diaHoje, prox, infoHoje, cart, capela });
    if (assinatura === assinaturaHoje) return;
    assinaturaHoje = assinatura;

    const missasHojeIgreja = infoHoje.missas
      .filter((m) => m.local === IGREJA)
      .map((m) => m.hora);

    const textoMissasDeHoje = (() => {
      if (infoHoje.semMissa) return `Hoje não há Missa. ${infoHoje.semMissa} a confirmar com a paróquia.`;
      if (infoHoje.porConfirmar) return 'Antes de ir, confirme com a paróquia.';
      if (missasHojeIgreja.length) return `Hoje na Igreja Paroquial: ${formatarMissasFrase(missasHojeIgreja)}.`;
      return 'Sem Missas na Igreja Paroquial hoje.';
    })();

    const textoProximoCartorio = (() => {
      if (cart.porConfirmar) return 'Antes de ir, confirme por telefone.';
      if (cart.aberto) return `Hoje: ${cart.horarioHoje}`;
      if (cart.proximoHorario === 'a confirmar') {
        if (cart.proximoDia === motor.somarDias(diaHoje, 1)) return 'Amanhã: horário a confirmar com a paróquia.';
        if (cart.proximoDia) return `${diaTitulo(cart.proximoDia)}: horário a confirmar com a paróquia.`;
      }
      if (cart.proximoDia === diaHoje) return `Próxima abertura: hoje, ${cart.proximoHorario}.`;
      if (cart.proximoDia === motor.somarDias(diaHoje, 1)) return `Próxima abertura: amanhã, ${cart.proximoHorario}.`;
      if (cart.proximoDia) return `Próxima abertura: ${diaTitulo(cart.proximoDia)}, ${cart.proximoHorario}.`;
      return 'Consulte o horário habitual ou os avisos especiais.';
    })();

    blocos.forEach((bloco) => {
      const mostrarTitulo = !temCabecalhoExterno(bloco);
      preencher(bloco,
        mostrarTitulo && h('div', { className: 'bloco-cabecalho' },
          h('div', {},
            h('h2', { className: 'bloco-titulo' }, 'Agora na Paróquia'),
            h('p', { className: 'bloco-intro' }, `${diaTitulo(diaHoje)} — horários atualizados ao vivo a partir do Painel do Cartório.`))),
        h('div', { className: 'hoje-grelha' },
          /* 1. Próxima Missa */
          h('article', { className: 'hoje-cartao' },
            h('p', { className: 'hoje-cartao-etiqueta' }, 'Próxima Missa · Igreja'),
            h('h3', { className: 'hoje-cartao-valor' }, formatarProximaMissa(prox)),
            h('p', { className: 'hoje-cartao-detalhe' }, textoMissasDeHoje),
            prox?.especial && h('p', { className: 'hoje-cartao-rodape' },
              h('span', { className: 'etiqueta etiqueta--ouro' }, `Horário especial: ${prox.especial}`))),

          /* 2. Lausperene de hoje */
          h('article', { className: 'hoje-cartao hoje-cartao--acento' },
            h('p', { className: 'hoje-cartao-etiqueta' }, 'Lausperene hoje'),
            h('h3', { className: 'hoje-cartao-valor' }, infoHoje.lausperene || 'Sem Lausperene hoje'),
            h('p', { className: 'hoje-cartao-detalhe' },
              infoHoje.especial
                ? `Horário especial (${infoHoje.especial}) na Igreja Paroquial.`
                : 'Adoração ao Santíssimo na Igreja Paroquial.')),

          /* 3. Cartório Paroquial */
          h('article', { className: 'hoje-cartao' },
            h('p', { className: 'hoje-cartao-etiqueta' }, 'Cartório Paroquial'),
            h('h3', { className: 'hoje-cartao-valor' },
              h('span', {
                className: `etiqueta ${cart.porConfirmar ? 'etiqueta--ouro' : (cart.aberto ? 'etiqueta--aberto' : 'etiqueta--fechado')}`
              }, cart.porConfirmar ? 'Horário a confirmar' : (cart.aberto ? 'Aberto agora' : 'Fechado neste momento'))),
            h('p', { className: 'hoje-cartao-detalhe' }, textoProximoCartorio),
            h('p', { className: 'hoje-cartao-rodape' },
              h('a', { href: CONTACTOS.telefoneHref, className: 'link-tactil' }, `Ligar: ${CONTACTOS.telefone}`))),

          /* 4. Capela do Livramento */
          h('article', { className: 'hoje-cartao hoje-cartao--acento' },
            h('p', { className: 'hoje-cartao-etiqueta' }, CAPELA),
            h('h3', { className: 'hoje-cartao-valor' }, capela.estadoTexto),
            h('p', { className: 'hoje-cartao-detalhe' }, capela.detalhe),
            h('p', { className: 'hoje-cartao-rodape' },
              h('span', { className: 'etiqueta etiqueta--ouro' }, capela.etiqueta))))
      );
    });
  }

  function desenharHorarios() {
    const blocos = document.querySelectorAll('[data-bloco="horarios"]');
    if (!blocos.length) return;

    const instante = agora();
    const diaHoje = hoje();
    /* Num dia com horário próprio, a tabela da semana não se aplica: nenhuma linha é a de hoje */
    const infoHoje = motor.horarioDoDia(estado, diaHoje);
    const semanaHoje = infoHoje.especial || infoHoje.porConfirmar ? -1 : diaSemanaIndice(diaHoje);
    const cart = motor.estadoCartorio(estado, instante);
    const capela = estadoCapelaDomingo(estado, diaHoje);
    const futurosEspeciais = [
      ...estado.especiais.filter((e) => e.data >= diaHoje),
      ...motor.especiaisEmDestaque(estado, diaHoje).filter((e) => e.porConfirmar)
    ].sort((a, b) => a.data.localeCompare(b.data));
    const assinatura = JSON.stringify({
      diaHoje,
      semanal: estado.semanal,
      cart,
      capela,
      futurosEspeciais
    });
    if (assinatura === assinaturaHorarios) return;
    assinaturaHorarios = assinatura;

    const primeiroSabadoHoras = estado.semanal.primeiroSabado ?? [];

    blocos.forEach((bloco) => {
      const mostrarTitulo = !temCabecalhoExterno(bloco);
      preencher(bloco,
        mostrarTitulo && h('div', { className: 'bloco-cabecalho' },
          h('div', {},
            h('h2', { className: 'bloco-titulo' }, 'Horários da Paróquia'),
            h('p', { className: 'bloco-intro' }, 'Missas na Igreja Paroquial e na Capela de N.ª Sr.ª do Livramento, Lausperene e Cartório.'))),
        h('div', { className: 'horarios-grelha' },
          /* Cartão Missas */
          h('article', { className: 'horarios-cartao' },
            h('h3', { className: 'horarios-cartao-titulo' }, 'Missas — Igreja Paroquial'),
            h('div', { className: 'tabela-envolta' },
              h('table', { className: 'tabela-horarios' },
                h('caption', { className: 'so-leitor' }, 'Horário semanal habitual das Missas na Igreja Paroquial'),
                h('thead', {},
                  h('tr', {},
                    h('th', { scope: 'col' }, 'Dia'),
                    h('th', { scope: 'col' }, 'Horas'))),
                h('tbody', {},
                  ORDEM_SEMANA.map((indice) => {
                    const horas = estado.semanal.missas[indice] ?? [];
                    const eHoje = indice === semanaHoje;
                    const textoHoras = horas.length ? listar(horas) : 'Sem Missa habitual';
                    const notaSabado = indice === 6 && primeiroSabadoHoras.length
                      ? ` (no 1.º sábado do mês, também ${listar(primeiroSabadoHoras)})`
                      : '';
                    return h('tr', { 'data-hoje-atual': eHoje ? 'true' : undefined },
                      h('th', { scope: 'row' }, `${DIAS_SEMANA[indice]}${eHoje ? ' (Hoje)' : ''}`),
                      h('td', {}, `${textoHoras}${notaSabado}`));
                  })))),
            moradaComMapa(CONTACTOS.moradaIgreja, LIGACOES_MAPA.igreja, 'da igreja'),
            h('div', { className: 'horarios-capela-box' },
              h('h4', {}, CAPELA),
              h('p', {},
                h('strong', {}, `Domingo às ${estado.semanal.capela?.[0] ?? '10h30'}`),
                ' (de 15 em 15 dias).'),
              h('p', {}, capela.rotuloDia
                ? [h('strong', {}, `${capela.rotuloDia}: `), capela.estadoTexto, '.']
                : 'Antes de ir, confirme no Cartório se há Missa.'),
              moradaComMapa(CONTACTOS.moradaCapela, LIGACOES_MAPA.capela, 'da Capela'))),

          /* Cartão Lausperene */
          h('article', { className: 'horarios-cartao' },
            h('h3', { className: 'horarios-cartao-titulo' }, 'Lausperene (Adoração ao Santíssimo)'),
            h('p', { className: 'dica' }, 'Na Igreja Paroquial, todos os dias.'),
            h('div', { className: 'tabela-envolta' },
              h('table', { className: 'tabela-horarios' },
                h('caption', { className: 'so-leitor' }, 'Horário semanal de Lausperene na Igreja Paroquial'),
                h('thead', {},
                  h('tr', {},
                    h('th', { scope: 'col' }, 'Dia'),
                    h('th', { scope: 'col' }, 'Horário'))),
                h('tbody', {},
                  ORDEM_SEMANA.map((indice) => {
                    const eHoje = indice === semanaHoje;
                    return h('tr', { 'data-hoje-atual': eHoje ? 'true' : undefined },
                      h('th', { scope: 'row' }, `${DIAS_SEMANA[indice]}${eHoje ? ' (Hoje)' : ''}`),
                      h('td', {}, estado.semanal.lausperene[indice] || 'Não há'));
                  }))))),

          /* Cartão Cartório e Horários Especiais */
          h('article', { className: 'horarios-cartao' },
            h('h3', { className: 'horarios-cartao-titulo' }, 'Cartório e Horários Especiais'),
            h('dl', { className: 'horarios-cartorio-lista' },
              h('div', {},
                h('dt', {}, 'Atendimento habitual (2.ª a 6.ª feira)'),
                h('dd', {}, estado.semanal.cartorio)),
              h('div', {},
                h('dt', {}, 'Estado atual'),
                h('dd', {}, formatarCartorioResumo(cart, diaHoje))),
              h('div', {},
                h('dt', {}, 'Fins de semana e feriados'),
                h('dd', {}, 'Encerrado')),
              h('div', {},
                h('dt', {}, 'Contactos diretos'),
                h('dd', { className: 'horarios-links' },
                  h('a', { href: CONTACTOS.telefoneHref, className: 'link-tactil' }, CONTACTOS.telefone),
                  h('a', { href: `mailto:${CONTACTOS.emailCartorio}`, className: 'link-tactil' }, CONTACTOS.emailCartorio)))),
            futurosEspeciais.length > 0 && h('div', { className: 'horarios-especiais-box' },
              h('h4', {}, 'Próximos horários especiais'),
              h('ul', { className: 'horarios-especiais-lista', role: 'list' },
                futurosEspeciais.map((esp) => h('li', {},
                  h('strong', {}, `${esp.nome} — ${diaTitulo(esp.data)}`),
                  h('span', {}, descreverEspecial(esp)))))),
            h('div', { className: 'acoes' },
              h('button', {
                type: 'button',
                className: 'botao botao--forte',
                'data-iniciar-pedido': 'missa'
              }, 'Marcar intenção de Missa'),
              h('button', {
                type: 'button',
                className: 'botao',
                onclick: () => imprimirBloco('horarios')
              }, 'Imprimir horários'))))
      );
    });
  }

  /* ---------- Bloco 5: Guia Completo dos 6 Sacramentos + Nota Vocacional ---------- */

  function montarSacramentos() {
    const blocos = document.querySelectorAll('[data-bloco="sacramentos"]');
    if (!blocos.length) return;

    blocos.forEach((bloco) => {
      const mostrarTitulo = !temCabecalhoExterno(bloco);
      const detalhesLista = [];

      const btnExpandirTodos = h('button', {
        type: 'button',
        className: 'botao botao--pequeno',
        'aria-expanded': 'false',
        onclick: () => {
          const abrir = btnExpandirTodos.getAttribute('aria-expanded') !== 'true';
          detalhesLista.forEach((det) => { det.open = abrir; });
          btnExpandirTodos.setAttribute('aria-expanded', String(abrir));
          btnExpandirTodos.textContent = abrir
            ? 'Recolher todos os detalhes'
            : 'Expandir todos os detalhes';
        }
      }, 'Expandir todos os detalhes');

      const atualizarEstadoBotaoTodos = () => {
        const todosAbertos = detalhesLista.length > 0 && detalhesLista.every((d) => d.open);
        btnExpandirTodos.setAttribute('aria-expanded', String(todosAbertos));
        btnExpandirTodos.textContent = todosAbertos
          ? 'Recolher todos os detalhes'
          : 'Expandir todos os detalhes';
      };

      const cartoes = SACRAMENTOS.map((sac) => {
        const temFormulario = Boolean(sac.tipoPedido);
        const detalhes = h('details', {
          className: 'sacramento-detalhes',
          ontoggle: atualizarEstadoBotaoTodos
        },
        /* Sem cabeçalhos dentro de <summary> (WCAG / Modern Web Guidance) */
        h('summary', {},
          'Preparação, passos e documentos',
          h('span', { className: 'so-leitor' }, ` de ${sac.nome}`)),
        h('div', { className: 'sacramento-detalhes-corpo' },
          h('p', {}, h('strong', {}, 'Antecedência e orientação: '), sac.antecedencia),
          sac.passos.length > 0 && h('div', {},
            h('p', {}, h('strong', {}, 'Passos habituais:')),
            h('ol', { className: 'sacramento-lista-passos' },
              sac.passos.map((passo) => h('li', {}, passo)))),
          sac.documentos.length > 0 && h('div', {},
            h('p', {}, h('strong', {}, 'Documentos habituais (entregues presencialmente):')),
            h('ul', { className: 'sacramento-lista-docs' },
              sac.documentos.map((doc) => h('li', {}, doc)))),
          h('p', { className: 'sacramento-nota-rgpd' },
            h('strong', {}, 'Privacidade (RGPD): '),
            sac.notaRgpd),
          h('p', { className: 'sacramento-nota-paroco' },
            `Nota paroquial (demonstração / a confirmar com o pároco): ${sac.notaParoco}`)));

        detalhesLista.push(detalhes);

        return h('article', {
          className: `sacramento-cartao${sac.urgenciaTelefonica ? ' sacramento-cartao--urgencia' : ''}`,
          'data-sacramento': sac.id
        },
        h('h3', { className: 'sacramento-titulo' }, sac.nome),
        h('p', { className: 'sacramento-resumo' }, sac.resumo),

        /* Unção dos Doentes: apenas informação e telefone, sem formulário online (decisão PR #9) */
        sac.urgenciaTelefonica && h('div', { className: 'sacramento-urgencia', role: 'note' },
          h('p', { className: 'sacramento-urgencia-titulo' }, 'Sem formulário online — contacto direto por telefone'),
          h('p', {},
            `Para pedir a Unção dos Doentes, ligue diretamente para o Cartório Paroquial: ${CONTACTOS.telefone} (2.ª a 6.ª feira, `,
            h('span', { 'data-vivo': 'cartorio-horario' }, estado.semanal.cartorio),
            ').'),
          h('p', { className: 'dica' }, `Fora do horário do Cartório: ${CONTACTOS.urgenciaForaDeHoras}.`)),

        /* Reconciliação: nota clara sem formulário online */
        !temFormulario && !sac.urgenciaTelefonica && h('div', { className: 'pedido-alerta pedido-alerta--info' },
          h('p', {}, h('strong', {}, 'Sem formulário online.'), ' O encontro é sempre pessoal e confidencial.'),
          h('p', { className: 'dica' }, sac.notaParoco)),

        detalhes,

        h('div', { className: 'sacramento-acoes' },
          temFormulario
            ? h('button', {
              type: 'button',
              className: 'botao botao--forte',
              'data-iniciar-pedido': sac.tipoPedido
            }, sac.acaoLabel || 'Iniciar pedido')
            : h('a', {
              href: CONTACTOS.telefoneHref,
              className: sac.urgenciaTelefonica ? 'botao botao--urgente' : 'botao'
            }, sac.urgenciaTelefonica
              ? `Ligar para o Cartório: ${CONTACTOS.telefone}`
              : `Contactar Cartório: ${CONTACTOS.telefone}`),
          sac.equipa && h('button', {
            type: 'button',
            className: 'botao',
            'data-iniciar-pedido': 'movimento',
            'data-movimento-id': sac.equipa.movimento
          }, sac.equipa.acaoLabel)));
      });

      preencher(bloco,
        mostrarTitulo && h('div', { className: 'bloco-cabecalho' },
          h('div', {},
            h('h2', { className: 'bloco-titulo' }, 'Guia dos Sacramentos'),
            h('p', { className: 'bloco-intro' }, 'Como preparar cada Sacramento na paróquia, documentação habitual e início rápido do pedido junto do Cartório.'))),
        h('div', { className: 'sacramentos-topo-acoes' },
          h('p', { className: 'dica' }, 'Informação prática de demonstração — prazos e horários a confirmar com o pároco e o Cartório.'),
          btnExpandirTodos),
        h('div', { className: 'sacramentos-grelha' }, cartoes),
        h('div', { className: 'nota-ordem', role: 'note', 'aria-label': NOTA_ORDEM.titulo },
          h('div', { className: 'nota-ordem-corpo' },
            h('h3', { className: 'nota-ordem-titulo' }, NOTA_ORDEM.titulo),
            h('p', {}, NOTA_ORDEM.texto)),
          h('button', {
            type: 'button',
            className: 'botao',
            'data-iniciar-pedido': NOTA_ORDEM.tipoPedido,
            'data-subtipo': 'Quero aproximar-me da Igreja'
          }, NOTA_ORDEM.acaoLabel))
      );
    });
  }

  /* ---------- Bloco 6: Centro de Pedidos & Reencaminhamento End-to-End ---------- */

  function limparErrosForm(form) {
    form.querySelectorAll('.erro').forEach((el) => el.remove());
    form.querySelectorAll('[aria-invalid]').forEach((el) => {
      el.removeAttribute('aria-invalid');
      const resto = (el.getAttribute('aria-describedby') ?? '')
        .split(' ')
        .filter((id) => id && !id.startsWith('erro-'));
      if (resto.length) el.setAttribute('aria-describedby', resto.join(' '));
      else el.removeAttribute('aria-describedby');
    });
    const resumo = form.querySelector('[data-erro-geral]');
    if (resumo) {
      resumo.textContent = '';
      resumo.hidden = true;
    }
  }

  function limparErroCampo(el) {
    if (!el || el.getAttribute('aria-invalid') !== 'true') return;
    el.removeAttribute('aria-invalid');
    const ids = (el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    const errosIds = ids.filter((id) => id.startsWith('erro-'));
    errosIds.forEach((id) => document.getElementById(id)?.remove());
    const resto = ids.filter((id) => !id.startsWith('erro-'));
    if (resto.length) el.setAttribute('aria-describedby', resto.join(' '));
    else el.removeAttribute('aria-describedby');
    if (el.form && !el.form.querySelector('.erro')) {
      const resumo = el.form.querySelector('[data-erro-geral]');
      if (resumo) {
        resumo.textContent = '';
        resumo.hidden = true;
      }
    }
  }

  function mostrarErrosForm(form, falha) {
    const errados = [];
    const vistos = new Set();
    const mensagens = [];
    const camposErro = falha.campos ?? {};

    [...form.elements].forEach((el) => {
      if (!el.name || vistos.has(el.name) || !camposErro[el.name]) return;
      vistos.add(el.name);
      errados.push(el);
      const id = el.id ? `erro-${el.id}` : `erro-pedido-${el.name}`;
      const texto = camposErro[el.name];
      mensagens.push(texto);
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', `${id} ${el.getAttribute('aria-describedby') ?? ''}`.trim());
      const contentor = el.closest('.campo, .opcao-check-grupo, fieldset') ?? el.parentElement;
      contentor.append(h('p', { className: 'erro', id }, texto));
    });

    const resumo = form.querySelector('[data-erro-geral]');
    if (resumo) {
      resumo.textContent = mensagens.length
        ? `Verifique os campos assinalados: ${mensagens.join('; ')}.`
        : falha.message;
      resumo.hidden = false;
    }

    if (errados.length) {
      errados[0].focus();
    } else {
      anunciar(falha.message);
    }
  }

  function descreverRotaAtiva(tipo, movId = '') {
    const modo = Object.hasOwn(motor.MODOS_EMAIL, estado.reencaminhamento?.modoEmail)
      ? estado.reencaminhamento.modoEmail
      : 'resumo_estruturado';
    const modoTexto = MODO_PRIVACIDADE_LABEL[modo] ?? modo;

    if (tipo === 'movimento') {
      const mov = movId ? estado.movimentos.find((m) => m.id === movId) : null;
      const destino = mov?.email
        ? (mov.email.toLowerCase() === EMAIL_CARTORIO.toLowerCase()
          ? EMAIL_CARTORIO
          : `${mov.email} (CC: ${EMAIL_CARTORIO})`)
        : `${EMAIL_CARTORIO} (o Cartório encaminha para o movimento)`;
      return `Destino de reencaminhamento: ${destino} · Modo ativo no Cartório: ${modoTexto}.`;
    }

    const rota = ROTAS_REENCAMINHAMENTO[tipo] ?? { para: EMAIL_GERAL };
    return `Destino de reencaminhamento: ${rota.para} · Modo ativo no Cartório: ${modoTexto}.`;
  }

  function atualizarOpcoesMissaNoForm() {
    const { inputData, selectHora, dicaMissaEspecial } = refsForm;
    if (!inputData || !selectHora) return;

    const diaHoje = hoje();
    inputData.min = diaHoje;
    const dataEscolhida = inputData.value;
    const valorAntes = selectHora.value;
    const lista = dataEscolhida ? motor.missasDisponiveis(estado, dataEscolhida, agora()) : [];
    const especial = dataEscolhida ? estado.especiais.find((e) => e.data === dataEscolhida) : null;
    const porConfirmar = dataEscolhida ? motor.diaPorConfirmar(estado, dataEscolhida) : '';
    const semMissa = dataEscolhida ? motor.celebracaoSemMissa(estado, dataEscolhida) : '';
    const assinatura = JSON.stringify({ diaHoje, dataEscolhida, lista, especial, porConfirmar });
    if (assinatura === assinaturaOpcoesMissa && selectHora.options.length > 0) return;
    assinaturaOpcoesMissa = assinatura;

    /* Com a mesma data, só o Cartório (ou a hora que passa) tira Missas da lista: nunca escolher outra pela pessoa */
    const mesmaData = dataEscolhida === dataOpcoesMissa;
    dataOpcoesMissa = dataEscolhida;
    const existeAinda = lista.some((m) => missaValor(m) === valorAntes);
    const avisoMudanca = mesmaData && valorAntes && !existeAinda
      ? `A Missa que escolheu (${deMissaValor(valorAntes).hora}) já não está disponível neste dia. Escolha outra, por favor.`
      : '';

    if (!dataEscolhida) {
      preencher(selectHora, ...opcoes([['', 'Escolha primeiro a data']], ''));
    } else if (porConfirmar) {
      preencher(selectHora, ...opcoes([['', `${porConfirmar}: ${semMissa ? 'não há Missa' : 'horário a confirmar'}`]], ''));
    } else if (!lista.length) {
      preencher(selectHora, ...opcoes([['', 'Não há Missas disponíveis neste dia']], ''));
    } else {
      const pares = lista.map((m) => [
        missaValor(m),
        missaTexto(m) + (m.local === CAPELA ? ' (quinzenal, a confirmar)' : '')
      ]);
      const mantida = existeAinda ? valorAntes : (mesmaData ? '' : pares[0][0]);
      if (!mantida) pares.unshift(['', 'Escolha a Missa']);
      preencher(selectHora, ...opcoes(pares, mantida));
    }

    if (dicaMissaEspecial) {
      const partes = [
        avisoMudanca,
        especial && `Horário especial em vigor (${especial.nome}): ${formatarMissasFrase(especial.missas)}.`,
        semMissa && `Na ${porConfirmar} não há Missa. Escolha outro dia ou fale com o Cartório: ${CONTACTOS.telefone}.`,
        porConfirmar && !semMissa && `O horário deste dia (${porConfirmar}) ainda está por confirmar. Escolha outro dia ou fale com o Cartório: ${CONTACTOS.telefone}.`,
        !especial && !porConfirmar && dataEscolhida && !lista.length
          && 'Não existem horários disponíveis para marcação nesta data (ou as Missas de hoje já começaram). Escolha outro dia.'
      ].filter(Boolean);
      dicaMissaEspecial.textContent = partes.join(' ');
      dicaMissaEspecial.hidden = !partes.length;
    }
    if (avisoMudanca) anunciar(avisoMudanca);
  }

  function atualizarOpcoesMovimentosNoForm(movimentoPreselecionado) {
    const { selectMovimento, dicaMovimentoRota } = refsForm;
    if (!selectMovimento) return;
    const atual = movimentoPreselecionado !== undefined ? movimentoPreselecionado : selectMovimento.value;
    const assinaturaLista = JSON.stringify(estado.movimentos.map((m) => [m.id, m.nome, m.email]));
    const precisaReconstruir = movimentoPreselecionado !== undefined
      || assinaturaLista !== assinaturaOpcoesMovimentos
      || selectMovimento.options.length === 0;

    if (precisaReconstruir) {
      assinaturaOpcoesMovimentos = assinaturaLista;
      const pares = [
        ['', 'Por definir (encaminha para o Cartório Paroquial)'],
        ...estado.movimentos.map((m) => [
          m.id,
          m.nome + (m.email ? ' (email próprio)' : '')
        ])
      ];
      const valida = pares.some(([v]) => v === atual) ? atual : '';
      preencher(selectMovimento, ...opcoes(pares, valida));
    }
    const textoRota = descreverRotaAtiva('movimento', selectMovimento.value);
    if (dicaMovimentoRota && dicaMovimentoRota.textContent !== textoRota) {
      dicaMovimentoRota.textContent = textoRota;
    }
    if (refsForm.metaRota && formEstado.tipo === 'movimento' && refsForm.metaRota.textContent !== textoRota) {
      refsForm.metaRota.textContent = textoRota;
    }
  }

  function construirCamposContextuais(tipo, { subtipo = '', movimentoId = '' } = {}) {
    refsForm.tipoContexto = tipo;
    refsForm.inputData = null;
    refsForm.selectHora = null;
    refsForm.dicaMissaEspecial = null;
    refsForm.selectSubtipo = null;
    refsForm.selectMovimento = null;
    refsForm.dicaMovimentoRota = null;
    assinaturaOpcoesMissa = '';
    dataOpcoesMissa = '';
    assinaturaOpcoesMovimentos = '';

    const nos = [];

    /* 1. Marcação de Missa */
    if (tipo === 'missa') {
      const prox = motor.proximaMissa(estado, agora(), { soConfirmadas: true });
      const dataInicial = prox?.data ?? hoje();
      const inputData = h('input', {
        type: 'date',
        name: 'data',
        value: dataInicial,
        min: hoje(),
        required: true,
        oninput: () => {
          limparErroCampo(inputData);
          limparErroCampo(selectHora);
          atualizarOpcoesMissaNoForm();
        }
      });
      const selectHora = h('select', {
        name: 'hora',
        required: true,
        onchange: () => limparErroCampo(selectHora)
      });
      const dicaMissaEspecial = h('p', { className: 'pedido-alerta pedido-alerta--info', hidden: true });
      const selectIntencaoTipo = h('select', {
        name: 'tipoIntencao',
        required: true
      }, opcoes(motor.INTENCOES.map((x) => [x, x]), motor.INTENCOES[0]));
      const inputIntencao = h('input', {
        type: 'text',
        name: 'intencao',
        required: true,
        autocomplete: 'off',
        oninput: () => limparErroCampo(inputIntencao)
      });

      refsForm.inputData = inputData;
      refsForm.selectHora = selectHora;
      refsForm.dicaMissaEspecial = dicaMissaEspecial;

      nos.push(
        h('div', { className: 'campo-duplo' },
          campo('pedido-data', 'Data da Missa (obrigatório)', inputData),
          campo('pedido-hora', 'Missa disponível (obrigatório)', selectHora)),
        dicaMissaEspecial,
        campo('pedido-tipo-intencao', 'Tipo de intenção (obrigatório)', selectIntencaoTipo),
        campo(
          'pedido-intencao',
          'Intenção, como será lida na Missa (obrigatório)',
          inputIntencao,
          'Exemplo: «Por António (Exemplo)». Não introduza nomes reais nesta demonstração.',
          'pedido-intencao-dica'
        )
      );
      atualizarOpcoesMissaNoForm();
    }

    /* 2. Sacramentos (checklist resumida a partir de SACRAMENTOS) */
    const sacInfo = SACRAMENTO_POR_TIPO.get(tipo);
    if (sacInfo) {
      nos.push(
        h('div', { className: 'pedido-alerta pedido-alerta--info' },
          h('p', {}, h('strong', {}, `Antes de enviar (${sacInfo.nome}): `), sacInfo.antecedencia),
          sacInfo.documentos.length > 0 && h('ul', { className: 'pedido-checklist' },
            sacInfo.documentos.map((doc) => h('li', {}, doc))),
          h('p', { className: 'dica' }, sacInfo.notaRgpd))
      );
    }

    /* Catequese: alerta explícito para nunca introduzir dados reais de menores */
    if (tipo === 'catequese') {
      nos.push(
        h('div', { className: 'pedido-alerta pedido-alerta--urgente', role: 'note' },
          h('p', {},
            h('strong', {}, 'Proteção de menores (demonstração): '),
            'nunca introduza nomes, idades nem dados reais de crianças ou jovens. Use apenas dados fictícios marcados com «(Exemplo)».'))
      );
    }

    /* 3. Certidão */
    if (tipo === 'certidao') {
      nos.push(
        h('div', { className: 'pedido-alerta pedido-alerta--info' },
          h('p', {}, 'O Cartório verifica o registo nos livros paroquiais e confirma consigo a data de levantamento presencial. Não envie cópias de Cartão de Cidadão pelo site.'))
      );
    }

    /* 4. Acolhimento */
    if (tipo === 'acolhimento') {
      nos.push(
        h('div', { className: 'pedido-alerta pedido-alerta--info' },
          h('p', {}, 'O seu contacto é recebido com discrição pela paróquia. Se preferir falar de viva voz, ligue diretamente para o Cartório Paroquial.'),
          h('div', { className: 'acoes' },
            h('a', { href: CONTACTOS.telefoneHref, className: 'botao' }, `Ligar para o Cartório: ${CONTACTOS.telefone}`)))
      );
    }

    /* Seletor de subtipo quando aplicável */
    const configSubtipo = SUBTIPOS_POR_TIPO[tipo];
    if (configSubtipo) {
      const escolhida = configSubtipo.opcoes.some(([v]) => v === subtipo) ? subtipo : '';
      const selectSubtipo = h('select', { name: 'subtipo' }, opcoes(configSubtipo.opcoes, escolhida));
      refsForm.selectSubtipo = selectSubtipo;
      nos.push(campo('pedido-subtipo', configSubtipo.rotulo, selectSubtipo));
    }

    /* 5. Movimento */
    if (tipo === 'movimento') {
      const dicaMovimentoRota = h('p', { className: 'dica', id: 'pedido-movimento-dica' });
      const selectMovimento = h('select', {
        name: 'movimentoId',
        onchange: () => {
          dicaMovimentoRota.textContent = descreverRotaAtiva('movimento', selectMovimento.value);
          if (refsForm.metaRota) {
            refsForm.metaRota.textContent = descreverRotaAtiva('movimento', selectMovimento.value);
          }
        }
      });
      refsForm.selectMovimento = selectMovimento;
      refsForm.dicaMovimentoRota = dicaMovimentoRota;

      nos.push(
        h('div', { className: 'campo' },
          h('label', { htmlFor: 'pedido-movimento' }, 'Movimento ou pastoral'),
          selectMovimento,
          dicaMovimentoRota)
      );
      selectMovimento.id = 'pedido-movimento';
      selectMovimento.setAttribute('aria-describedby', 'pedido-movimento-dica');
      atualizarOpcoesMovimentosNoForm(movimentoId);
    }

    return nos;
  }

  function aplicarTipoNoFormulario(tipo, { subtipo = '', movimentoId = '', anunciarMudanca = false, usarTransicao = true, recomecar = false } = {}) {
    if (!Object.hasOwn(ROTULO_TIPO, tipo)) return;
    formEstado.tipo = tipo;

    const atualizar = () => {
      refsForm.pills.forEach((btn, id) => {
        btn.setAttribute('aria-pressed', String(id === tipo));
      });
      if (refsForm.inputTipo) refsForm.inputTipo.value = tipo;
      if (refsForm.tituloAtivo) {
        refsForm.tituloAtivo.textContent = `Pedido: ${ROTULO_TIPO[tipo]}`;
      }
      if (recomecar || refsForm.tipoContexto !== tipo) {
        if (refsForm.form) limparErrosForm(refsForm.form);
        if (refsForm.contexto) {
          preencher(refsForm.contexto, construirCamposContextuais(tipo, { subtipo, movimentoId }));
        }
      } else {
        /* O mesmo tipo outra vez: guardar o que já foi escrito e aplicar só o que o botão pede */
        const { selectSubtipo, selectMovimento } = refsForm;
        if (subtipo && [...(selectSubtipo?.options ?? [])].some((o) => o.value === subtipo)) selectSubtipo.value = subtipo;
        if (movimentoId && selectMovimento) atualizarOpcoesMovimentosNoForm(movimentoId);
      }
      if (refsForm.metaRota) {
        refsForm.metaRota.textContent = descreverRotaAtiva(tipo, refsForm.selectMovimento?.value ?? '');
      }
      if (refsForm.dicaPormenores) {
        refsForm.dicaPormenores.textContent = 'Escreva uma nota breve (ex.: mês pretendido ou horário preferencial). Não inclua números de Cartão de Cidadão nem dados reais.';
      }
    };

    if (usarTransicao) comTransicaoVista(atualizar);
    else atualizar();

    if (anunciarMudanca) {
      anunciar(`Formulário atualizado para ${ROTULO_TIPO[tipo]}.`);
    }
  }

  /* Devolve true se havia uma confirmação à vista: o formulário foi limpo e recomeça do zero */
  function sairDaConfirmacao() {
    const { confirmacao, formEnvolta, form } = refsForm;
    if (!confirmacao || confirmacao.hidden) return false;
    confirmacao.hidden = true;
    confirmacao.replaceChildren();
    if (formEnvolta) formEnvolta.hidden = false;
    if (form) {
      form.reset();
      limparErrosForm(form);
    }
    return true;
  }

  function desenharConfirmacao(resultado) {
    const { confirmacao, formEnvolta } = refsForm;
    if (!confirmacao || !formEnvolta) return;

    const reiniciarParaNovoPedido = () => {
      sairDaConfirmacao();
      aplicarTipoNoFormulario(formEstado.tipo, { usarTransicao: false, recomecar: true });
      refsForm.tituloAtivo?.focus();
      anunciar('Formulário pronto para um novo pedido.');
    };

    if (resultado.bloqueado) {
      formEnvolta.hidden = true;
      confirmacao.hidden = false;
      preencher(confirmacao,
        h('article', { className: 'confirmacao-cartao' },
          h('h3', { id: 'confirmacao-titulo', className: 'confirmacao-titulo', tabIndex: -1 }, 'Contacto recebido'),
          h('p', {}, 'Obrigado pelo seu contacto. Para assuntos urgentes, ligue para o Cartório Paroquial.'),
          h('div', { className: 'acoes' },
            h('button', { type: 'button', className: 'botao', onclick: reiniciarParaNovoPedido }, 'Fazer outro pedido')))
      );
      document.getElementById('confirmacao-titulo')?.focus();
      anunciar('Contacto recebido.');
      return;
    }

    const { pedido, email, guardado } = resultado;
    const linhasMeta = [
      ['Código de referência', pedido.id],
      ['Para', `${email.para}${email.rotaLabel ? ` (${email.rotaLabel})` : ''}`],
      email.cc && ['CC', email.cc],
      ['Assunto', email.assunto],
      email.responderA && ['Responder a', email.responderA],
      ['Prioridade', PRIORIDADE_LABEL[email.prioridade] ?? email.prioridade],
      ['Modo de privacidade', MODO_PRIVACIDADE_LABEL[email.modo] ?? email.modo]
    ].filter(Boolean);

    const textoEmail = formatarEmailParaCopiar(email);

    const mostrar = () => {
      formEnvolta.hidden = true;
      confirmacao.hidden = false;
      preencher(confirmacao,
        h('article', { className: 'confirmacao-cartao', 'data-pedido-id': pedido.id },
          h('div', { className: 'confirmacao-topo' },
            h('h3', { id: 'confirmacao-titulo', className: 'confirmacao-titulo', tabIndex: -1 }, 'Pedido registado em demonstração'),
            h('span', { className: 'confirmacao-codigo' }, pedido.id)),
          h('p', {}, guardado
            ? 'Nenhum email real foi enviado. O pedido ficou guardado apenas neste navegador e já aparece no Painel do Cartório.'
            : 'Nenhum email real foi enviado. Este navegador não deixa guardar dados, por isso o pedido existe só nesta página e não aparece no Painel do Cartório.'),
          h('div', { className: 'email-preview' },
            h('h4', { className: 'email-preview-titulo' }, 'Pré-visualização do email reencaminhado'),
            h('dl', { className: 'email-meta' },
              linhasMeta.map(([termo, valor]) =>
                h('div', { className: 'email-meta-linha' },
                  h('dt', {}, termo),
                  h('dd', {}, valor)))),
            h('p', { className: 'email-aviso-rgpd' }, email.avisoRgpd),
            h('pre', { className: 'email-corpo' }, email.corpo)),
          h('div', { className: 'acoes' },
            guardado && h('a', {
              href: urlCartorio(propostaId, pedido.id),
              className: 'botao botao--forte',
              'data-ver-no-cartorio': pedido.id
            }, 'Ver este pedido no Painel do Cartório →'),
            h('button', {
              type: 'button',
              className: 'botao',
              onclick: () => copiarTexto(
                textoEmail,
                'Texto do email copiado para a área de transferência.',
                'Não foi possível copiar automaticamente. Selecione o texto do email na caixa acima.'
              )
            }, 'Copiar texto do email'),
            h('button', {
              type: 'button',
              className: 'botao',
              onclick: reiniciarParaNovoPedido
            }, 'Fazer outro pedido')))
      );
    };

    comTransicaoVista(mostrar, () => {
      document.getElementById('confirmacao-titulo')?.focus();
    });

    anunciar(`Pedido ${pedido.id} registado em demonstração. Email encaminhado para ${email.para}.`);
  }

  function montarPedidos() {
    const bloco = document.querySelector('[data-bloco="pedidos"]');
    if (!bloco) return;
    refsForm.bloco = bloco;
    refsForm.pills.clear();

    const mostrarTitulo = !temCabecalhoExterno(bloco);

    const pillsGrupo = h('div', {
      className: 'pedidos-tipos',
      role: 'group',
      'aria-label': 'Escolher tipo de pedido'
    },
    TIPOS_FORMULARIO.map(({ id, rotulo }) => {
      const btn = h('button', {
        type: 'button',
        className: 'tipo-pill',
        'data-tipo-pedido': id,
        'aria-pressed': String(id === formEstado.tipo),
        onclick: () => {
          const recomecar = sairDaConfirmacao();
          aplicarTipoNoFormulario(id, { anunciarMudanca: true, usarTransicao: true, recomecar });
        }
      }, rotulo);
      refsForm.pills.set(id, btn);
      return btn;
    }));

    const tituloAtivo = h('h3', {
      id: 'pedido-titulo-ativo',
      className: 'form-pedido-titulo',
      tabIndex: -1
    });
    const metaRota = h('p', { className: 'form-pedido-meta' });
    const inputTipo = h('input', { type: 'hidden', name: 'tipo', value: formEstado.tipo });
    const contexto = h('div', { className: 'pedido-contexto' });

    const inputNome = h('input', {
      type: 'text',
      name: 'nome',
      required: true,
      autocomplete: 'name',
      oninput: () => limparErroCampo(inputNome)
    });
    const inputContacto = h('input', {
      type: 'text',
      name: 'contacto',
      required: true,
      autocomplete: 'tel',
      oninput: () => limparErroCampo(inputContacto)
    });
    const inputEmailContacto = h('input', {
      type: 'email',
      name: 'emailContacto',
      autocomplete: 'email',
      spellcheck: 'false',
      oninput: () => limparErroCampo(inputEmailContacto)
    });
    const textareaPormenores = h('textarea', {
      name: 'pormenores',
      rows: 3
    });
    const dicaPormenores = h('p', { className: 'dica', id: 'pedido-pormenores-dica' });

    /* Campo honeypot oculto visualmente e fora da ordem de tabulação (sem style inline) */
    const armadilha = h('div', { className: 'campo-armadilha', 'aria-hidden': 'true' },
      h('label', { htmlFor: 'pedido-website' }, 'Website (deixar em branco)'),
      h('input', {
        type: 'text',
        id: 'pedido-website',
        name: 'website',
        tabIndex: -1,
        autocomplete: 'off'
      }));

    const checkRgpd = h('input', {
      type: 'checkbox',
      id: 'pedido-rgpd',
      name: 'consentimentoRgpd',
      required: true,
      'aria-describedby': 'pedido-rgpd-dica',
      onchange: () => limparErroCampo(checkRgpd)
    });

    const btnSubmeter = h('button', {
      type: 'submit',
      id: 'pedido-submeter',
      className: 'botao botao--forte'
    }, 'Enviar pedido (demonstração)');

    const form = h('form', {
      id: 'form-pedido',
      className: 'form-pedido',
      noValidate: true,
      'aria-labelledby': 'pedido-titulo-ativo'
    },
    h('p', { className: 'erro-geral', 'data-erro-geral': '', role: 'alert', hidden: true }),
    inputTipo,
    contexto,
    h('div', { className: 'campo-duplo' },
      campo(
        'pedido-nome',
        'Nome de quem pede (obrigatório)',
        inputNome,
        'Nesta demonstração, use um nome fictício (ex.: Sofia (Exemplo)).',
        'pedido-nome-dica'
      ),
      campo(
        'pedido-contacto',
        'Telefone ou email de contacto (obrigatório)',
        inputContacto,
        'Ex.: 000 000 000 (não introduza contactos reais).',
        'pedido-contacto-dica'
      )),
    campo(
      'pedido-email-contacto',
      'Email para resposta (facultativo)',
      inputEmailContacto,
      'Se indicado, fica como endereço «Responder a» no email reencaminhado.',
      'pedido-email-dica'
    ),
    h('div', { className: 'campo' },
      h('label', { htmlFor: 'pedido-pormenores' }, 'Pormenores (facultativo)'),
      textareaPormenores,
      dicaPormenores),
    armadilha,
    h('div', { className: 'opcao-check-grupo' },
      h('label', { className: 'opcao-check' },
        checkRgpd,
        h('span', {}, 'Li a nota de privacidade (RGPD) e sei que esta maquete é apenas demonstração — não introduzi dados reais.')),
      h('p', { className: 'dica', id: 'pedido-rgpd-dica' },
        'Os dados desta maquete ficam guardados apenas no seu navegador para testar o ciclo com o Painel do Cartório e nunca são enviados para a internet.')),
    h('div', { className: 'acoes' }, btnSubmeter));

    textareaPormenores.id = 'pedido-pormenores';
    textareaPormenores.setAttribute('aria-describedby', 'pedido-pormenores-dica');

    form.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      if (formEstado.submetendo) return;
      limparErrosForm(form);

      const fd = new FormData(form);
      const tipo = formEstado.tipo;
      const dados = {
        origem: 'site',
        tipo,
        nome: String(fd.get('nome') ?? ''),
        contacto: String(fd.get('contacto') ?? ''),
        emailContacto: String(fd.get('emailContacto') ?? ''),
        pormenores: String(fd.get('pormenores') ?? ''),
        website: String(fd.get('website') ?? ''),
        consentimentoRgpd: fd.get('consentimentoRgpd') === 'on'
      };

      if (tipo === 'missa') {
        dados.data = String(fd.get('data') ?? '');
        Object.assign(dados, deMissaValor(fd.get('hora')));
        dados.tipoIntencao = String(fd.get('tipoIntencao') ?? '');
        dados.intencao = String(fd.get('intencao') ?? '');
      } else if (tipo === 'movimento') {
        const movId = String(fd.get('movimentoId') ?? '').trim();
        if (movId) dados.movimentoId = movId;
      } else {
        const subtipo = String(fd.get('subtipo') ?? '').trim();
        if (subtipo) dados.subtipo = subtipo;
      }

      formEstado.submetendo = true;
      btnSubmeter.disabled = true;
      try {
        const resultado = await transporte.submeterPedido(dados, 'secretariado');
        estado = armazem.ler();
        desenharConfirmacao(resultado);
      } catch (falha) {
        if (falha?.campos) {
          mostrarErrosForm(form, falha);
        } else {
          mostrarErrosForm(form, {
            message: falha?.message || 'Não foi possível registar o pedido neste momento.',
            campos: {}
          });
        }
      } finally {
        formEstado.submetendo = false;
        btnSubmeter.disabled = false;
      }
    });

    const formEnvolta = h('div', { className: 'form-pedido-caixa' },
      h('div', { className: 'form-pedido-cabecalho' }, tituloAtivo, metaRota),
      form);

    const confirmacao = h('div', { 'data-confirmacao-pedido': '', hidden: true });

    Object.assign(refsForm, {
      formEnvolta,
      form,
      tituloAtivo,
      metaRota,
      contexto,
      inputTipo,
      dicaPormenores,
      btnSubmeter,
      confirmacao
    });

    preencher(bloco,
      mostrarTitulo && h('div', { className: 'bloco-cabecalho' },
        h('div', {},
          h('h2', { className: 'bloco-titulo' }, 'Centro de Pedidos e Reencaminhamento'),
          h('p', { className: 'bloco-intro' }, 'Escolha o assunto, preencha com dados de exemplo e veja de imediato o email reencaminhado e o registo no Painel do Cartório.'))),
      h('div', { className: 'pedidos-contentor' },
        pillsGrupo,
        formEnvolta,
        confirmacao)
    );

    aplicarTipoNoFormulario(formEstado.tipo, { usarTransicao: false });
  }

  function sincronizarFormularioAoVivo() {
    if (!refsForm.form) return;
    if (formEstado.tipo === 'missa') {
      atualizarOpcoesMissaNoForm();
    } else if (formEstado.tipo === 'movimento') {
      atualizarOpcoesMovimentosNoForm();
    }
    if (refsForm.metaRota) {
      const movId = refsForm.selectMovimento?.value ?? '';
      refsForm.metaRota.textContent = descreverRotaAtiva(formEstado.tipo, movId);
    }
  }

  function irParaPedido({ tipo = 'missa', subtipo = '', movimentoId = '' } = {}) {
    if (!refsForm.bloco) return;
    const recomecar = sairDaConfirmacao();

    const tipoValido = Object.hasOwn(ROTULO_TIPO, tipo) ? tipo : 'acolhimento';
    aplicarTipoNoFormulario(tipoValido, {
      subtipo,
      movimentoId,
      anunciarMudanca: false,
      usarTransicao: true,
      recomecar
    });

    deslocarPara(refsForm.bloco);
    window.requestAnimationFrame(() => {
      const alvoFoco = refsForm.tituloAtivo
        ?? refsForm.form?.querySelector('input:not([type="hidden"]), select, textarea');
      alvoFoco?.focus({ preventScroll: true });
    });

    const nomeMov = movimentoId
      ? estado.movimentos.find((m) => m.id === movimentoId)?.nome
      : '';
    anunciar(nomeMov
      ? `Formulário preparado para contactar ${nomeMov}.`
      : `Formulário preparado para ${ROTULO_TIPO[tipoValido]}.`);
  }

  /* ---------- Bloco 7: Diretório Vivo de Movimentos e Pastorais ---------- */

  function normalizarPesquisa(texto) {
    return String(texto ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  /* O nome vem logo a seguir no cartão: o símbolo não se repete aos leitores de ecrã */
  function simboloMovimento(id) {
    const logo = Object.hasOwn(LOGOTIPOS_MOVIMENTOS, id) && LOGOTIPOS_MOVIMENTOS[id];
    return logo && h('img', {
      className: 'movimento-simbolo',
      src: daRaiz(logo.ficheiro),
      alt: '',
      width: logo.largura,
      height: logo.altura,
      loading: 'lazy',
      decoding: 'async'
    });
  }

  function desenharListaMovimentos({ usarTransicao = false } = {}) {
    const { botoesCat, contagem, lista, vazio } = refsMovimentos;
    if (!lista || !contagem || !vazio) return;

    const termo = normalizarPesquisa(movimentosEstado.pesquisa);
    const cat = movimentosEstado.categoria;
    const assinatura = JSON.stringify({ cat, termo, movimentos: estado.movimentos });
    if (assinatura === assinaturaMovimentos) return;
    assinaturaMovimentos = assinatura;

    const filtrados = estado.movimentos.filter((m) => {
      if (cat && m.categoria !== cat) return false;
      if (!termo) return true;
      const textoBusca = normalizarPesquisa(`${m.nome} ${m.resumo} ${m.categoria}`);
      return textoBusca.includes(termo);
    });

    const aplicar = () => {
      botoesCat.forEach((btn, chave) => {
        btn.setAttribute('aria-pressed', String(chave === cat));
      });

      const total = estado.movimentos.length;
      contagem.textContent = filtrados.length === total
        ? `A mostrar todos os ${total} movimentos e pastorais.`
        : `A mostrar ${filtrados.length} de ${total} movimentos e pastorais.`;

      if (!filtrados.length) {
        lista.replaceChildren();
        lista.hidden = true;
        vazio.hidden = false;
        return;
      }

      vazio.hidden = true;
      lista.hidden = false;
      preencher(lista,
        ...filtrados.map((m) => h('li', {},
          h('article', { className: 'movimento-cartao', 'data-movimento-id': m.id },
            h('div', { className: 'movimento-topo' },
              simboloMovimento(m.id),
              h('div', { className: 'movimento-etiquetas' },
                h('span', { className: 'etiqueta' }, m.categoria),
                m.exemplo && h('span', { className: 'etiqueta etiqueta--ouro' }, 'Exemplo a confirmar'))),
            h('h3', { className: 'movimento-nome' }, m.nome),
            h('p', {}, m.resumo),
            h('p', { className: 'dica' },
              m.email
                ? (m.email.toLowerCase() === EMAIL_CARTORIO.toLowerCase()
                  ? `Encaminha para ${EMAIL_CARTORIO}.`
                  : `Encaminha para ${m.email} (CC: ${EMAIL_CARTORIO}).`)
                : `Encaminha via ${EMAIL_CARTORIO} (o Cartório encaminha).`),
            h('div', { className: 'movimento-acoes' },
              h('button', {
                type: 'button',
                className: 'botao',
                'data-iniciar-pedido': 'movimento',
                'data-movimento-id': m.id
              },
              'Contactar movimento',
              h('span', { className: 'so-leitor' }, `: ${m.nome}`))))))
      );
    };

    if (usarTransicao) comTransicaoVista(aplicar);
    else aplicar();
  }

  function montarMovimentos() {
    const bloco = document.querySelector('[data-bloco="movimentos"]');
    if (!bloco) return;
    refsMovimentos.bloco = bloco;
    refsMovimentos.botoesCat.clear();
    assinaturaMovimentos = '';

    const mostrarTitulo = !temCabecalhoExterno(bloco);
    const categorias = [['', 'Todos'], ...CATEGORIAS_MOVIMENTOS.map((c) => [c, c])];

    const botoesCatGrupo = h('div', {
      className: 'movimentos-categorias',
      role: 'group',
      'aria-label': 'Filtrar movimentos por área pastoral'
    },
    categorias.map(([valor, rotulo]) => {
      const btn = h('button', {
        type: 'button',
        className: 'tipo-pill',
        'data-filtro-categoria': valor,
        'aria-pressed': String(valor === movimentosEstado.categoria),
        onclick: () => {
          movimentosEstado.categoria = valor;
          desenharListaMovimentos({ usarTransicao: true });
        }
      }, rotulo);
      refsMovimentos.botoesCat.set(valor, btn);
      return btn;
    }));

    const inputPesquisa = h('input', {
      type: 'search',
      id: 'movimentos-pesquisa',
      autocomplete: 'off',
      spellcheck: 'false',
      oninput: () => {
        movimentosEstado.pesquisa = inputPesquisa.value;
        desenharListaMovimentos({ usarTransicao: false });
      }
    });

    const contagem = h('p', {
      className: 'movimentos-contagem',
      role: 'status',
      'aria-live': 'polite'
    });

    const lista = h('ul', { className: 'movimentos-grelha', role: 'list' });
    const vazio = h('div', { className: 'movimentos-vazio', hidden: true },
      h('p', {}, 'Nenhum movimento corresponde aos filtros escolhidos.'),
      h('button', {
        type: 'button',
        className: 'botao',
        onclick: () => {
          movimentosEstado.categoria = '';
          movimentosEstado.pesquisa = '';
          inputPesquisa.value = '';
          desenharListaMovimentos({ usarTransicao: true });
          inputPesquisa.focus();
        }
      }, 'Limpar filtros'));

    const csps = CONTACTOS.centroSocial;
    const cartaoCsps = h('div', { className: 'cspspsje-cartao', role: 'note', 'aria-label': csps.nome },
      h('div', { className: 'cspspsje-corpo' },
        h('span', { className: 'etiqueta' }, 'Instituição parceira da paróquia'),
        h('h3', { className: 'cspspsje-titulo' }, csps.nome),
        h('p', {}, csps.resumo)),
      h('a', {
        href: csps.url,
        target: '_blank',
        rel: 'noopener noreferrer',
        className: 'botao botao--forte'
      }, `Visitar ${csps.sigla} (nova janela) ↗`));

    const filtrosSearch = h('search', { className: 'movimentos-filtros', 'aria-label': 'Pesquisar movimentos' },
      botoesCatGrupo,
      h('div', { className: 'movimentos-pesquisa-linha' },
        h('div', { className: 'campo movimentos-pesquisa-campo' },
          h('label', { htmlFor: 'movimentos-pesquisa' }, 'Pesquisar movimento ou serviço'),
          inputPesquisa),
        contagem));

    Object.assign(refsMovimentos, {
      inputPesquisa,
      contagem,
      lista,
      vazio
    });

    preencher(bloco,
      mostrarTitulo && h('div', { className: 'bloco-cabecalho' },
        h('div', {},
          h('h2', { className: 'bloco-titulo' }, 'Movimentos e Pastorais'),
          h('p', { className: 'bloco-intro' }, 'Diretório vivo atualizado diretamente pelo Painel do Cartório. As descrições com «(Exemplo)» esperam pelas palavras de cada grupo.'))),
      filtrosSearch,
      lista,
      vazio,
      cartaoCsps
    );

    desenharListaMovimentos({ usarTransicao: false });
  }

  /* ---------- Bloco 8: Boletim Pastoral e Áreas Pastorais ---------- */

  function assinaturaBoletimPublicado() {
    const pub = estado.boletim?.publicado;
    return pub ? `${pub.em}|${pub.titulo}|${pub.texto}` : '';
  }

  function desenharConteudoBoletim({ usarTransicao = false } = {}) {
    const { leitura, arquivoLista } = refsBoletim;
    if (!leitura || !arquivoLista) return;

    const pub = estado.boletim?.publicado;
    if (boletimEstado.selecionado === 'publicado' && !pub) {
      boletimEstado.selecionado = BOLETINS_ARQUIVO[0].id;
    }

    const desenharLeitor = () => {
      if (boletimEstado.selecionado === 'publicado' && pub) {
        preencher(leitura,
          h('div', { className: 'boletim-meta' },
            h('span', { className: 'etiqueta etiqueta--aberto' }, 'Publicado ao vivo no Cartório'),
            h('span', {}, `Publicado por ${pub.por}, ${momentoFmt(new Date(pub.em))}`)),
          h('h3', { className: 'boletim-titulo' }, pub.titulo),
          h('p', { className: 'boletim-texto' }, pub.texto),
          h('div', { className: 'acoes boletim-acoes' },
            h('button', {
              type: 'button',
              className: 'botao botao--forte',
              onclick: () => imprimirBloco('boletim')
            }, 'Imprimir / Guardar PDF'),
            h('a', {
              href: urlCartorio(propostaId),
              className: 'botao'
            }, 'Editar no Painel do Cartório'))
        );
      } else {
        const edicao = BOLETINS_ARQUIVO.find((b) => b.id === boletimEstado.selecionado) ?? BOLETINS_ARQUIVO[0];
        preencher(leitura,
          h('div', { className: 'boletim-meta' },
            h('span', { className: 'etiqueta etiqueta--ouro' }, edicao.edicao),
            h('span', {}, dataLonga(edicao.data))),
          h('h3', { className: 'boletim-titulo' }, edicao.titulo),
          !pub && h('p', { className: 'dica' }, 'Ainda não foi publicado um boletim novo no Painel do Cartório — a mostrar edição de demonstração.'),
          h('p', { className: 'boletim-texto' }, edicao.reflexao),
          edicao.avisos.length > 0 && h('div', {},
            h('p', {}, h('strong', {}, 'Avisos da semana:')),
            h('ul', { className: 'boletim-avisos' },
              edicao.avisos.map((av) => h('li', {}, av)))),
          edicao.destaques && h('p', { className: 'boletim-destaques' },
            h('strong', {}, 'Em destaque: '),
            edicao.destaques),
          h('div', { className: 'acoes boletim-acoes' },
            h('button', {
              type: 'button',
              className: 'botao botao--forte',
              onclick: () => imprimirBloco('boletim')
            }, 'Imprimir / Guardar PDF'),
            h('a', {
              href: urlCartorio(propostaId),
              className: 'botao'
            }, 'Publicar novo boletim no Cartório'))
        );
      }

      const itensArquivo = [
        ...(pub ? [{
          id: 'publicado',
          titulo: pub.titulo,
          subtitulo: `Edição ao vivo · ${momentoFmt(new Date(pub.em))}`
        }] : []),
        ...BOLETINS_ARQUIVO.map((b) => ({
          id: b.id,
          titulo: b.titulo,
          subtitulo: `${b.edicao} · ${dataLonga(b.data)}`
        }))
      ];

      /* Com as mesmas edições, muda só o botão escolhido: refazer a lista tirava o foco a quem usa o teclado */
      const assinatura = JSON.stringify(itensArquivo);
      if (assinatura !== boletimEstado.assinaturaArquivo) {
        boletimEstado.assinaturaArquivo = assinatura;
        const idComFoco = arquivoLista.contains(document.activeElement)
          ? document.activeElement.getAttribute('data-boletim-id')
          : null;
        preencher(arquivoLista, itensArquivo.map((item) => h('li', {},
          h('button', {
            type: 'button',
            className: 'boletim-edicao-btn',
            'data-boletim-id': item.id,
            onclick: () => {
              if (boletimEstado.selecionado === item.id) return;
              boletimEstado.selecionado = item.id;
              desenharConteudoBoletim({ usarTransicao: true });
              anunciar(`Boletim selecionado: ${item.titulo}.`);
            }
          },
          h('strong', {}, item.titulo),
          h('span', { className: 'boletim-edicao-sub' }, item.subtitulo)))));
        if (idComFoco) arquivoLista.querySelector(`[data-boletim-id="${idComFoco}"]`)?.focus();
      }
      arquivoLista.querySelectorAll('[data-boletim-id]').forEach((botao) => {
        botao.setAttribute('aria-pressed', String(botao.getAttribute('data-boletim-id') === boletimEstado.selecionado));
      });
    };

    if (usarTransicao) comTransicaoVista(desenharLeitor);
    else desenharLeitor();
  }

  function montarBoletim() {
    const bloco = document.querySelector('[data-bloco="boletim"]');
    if (!bloco) return;
    refsBoletim.bloco = bloco;
    boletimEstado.assinaturaPublicado = assinaturaBoletimPublicado();

    const mostrarTitulo = !temCabecalhoExterno(bloco);
    const leitura = h('article', { className: 'boletim-leitura' });
    const arquivoLista = h('ul', { className: 'boletim-arquivo-lista', role: 'list' });

    const arquivoAside = h('div', { className: 'boletim-arquivo' },
      h('h3', { className: 'boletim-arquivo-titulo' }, 'Edições do Boletim'),
      h('p', { className: 'dica' }, 'Escolha uma edição para ler ou imprimir.'),
      arquivoLista);

    const areasBloco = h('div', { className: 'areas-pastorais' },
      h('h3', { className: 'areas-titulo' }, 'Encontre um grupo por área'),
      h('ul', { className: 'areas-grelha', role: 'list' },
        AREAS_PASTORAIS.map((area) => h('li', {},
          h('article', { className: 'area-cartao' },
            h('h4', { className: 'area-cartao-nome' }, area.nome),
            h('p', {}, area.resumo),
            refsMovimentos.bloco && h('div', { className: 'movimento-acoes' },
              h('button', {
                type: 'button',
                className: 'botao botao--pequeno',
                onclick: () => {
                  movimentosEstado.categoria = area.categoria;
                  movimentosEstado.pesquisa = '';
                  if (refsMovimentos.inputPesquisa) refsMovimentos.inputPesquisa.value = '';
                  desenharListaMovimentos({ usarTransicao: true });
                  deslocarPara(refsMovimentos.bloco);
                  anunciar(`Movimentos filtrados pela área ${area.categoria}.`);
                }
              },
              'Ver movimentos',
              h('span', { className: 'so-leitor' }, ` da área ${area.nome}`))))))));

    Object.assign(refsBoletim, { leitura, arquivoLista });

    preencher(bloco,
      mostrarTitulo && h('div', { className: 'bloco-cabecalho' },
        h('div', {},
          h('h2', { className: 'bloco-titulo' }, 'Boletim Pastoral e Áreas Pastorais'),
          h('p', { className: 'bloco-intro' }, 'Reflexão semanal, avisos da comunidade e arquivo das últimas edições.'))),
      h('div', { className: 'boletim-layout' }, leitura, arquivoAside),
      areasBloco
    );

    desenharConteudoBoletim({ usarTransicao: false });
  }

  function sincronizarBoletimAoVivo() {
    if (!refsBoletim.bloco) return;
    const novaAssinatura = assinaturaBoletimPublicado();
    if (novaAssinatura === boletimEstado.assinaturaPublicado) return;
    boletimEstado.assinaturaPublicado = novaAssinatura;
    if (novaAssinatura) {
      boletimEstado.selecionado = 'publicado';
    } else if (boletimEstado.selecionado === 'publicado') {
      boletimEstado.selecionado = BOLETINS_ARQUIVO[0].id;
    }
    desenharConteudoBoletim({ usarTransicao: false });
  }

  /* ---------- Bloco 9: Acolhimento «Precisa de nós?» + Urgências ---------- */

  function montarAcolher() {
    const blocos = document.querySelectorAll('[data-bloco="acolher"]');
    if (!blocos.length) return;

    const portas = [
      {
        titulo: 'Estou de luto',
        texto: 'Rezamos consigo e ajudamos a preparar a celebração e o acompanhamento da família.',
        subtipo: 'Estou de luto',
        acaoForm: 'Pedir acompanhamento',
        ligar: true
      },
      {
        titulo: 'Preciso de ajuda',
        texto: 'Fale connosco. A Conferência Vicentina, o Mar Solidário e o Centro Social estão por perto.',
        subtipo: 'Preciso de ajuda',
        acaoForm: 'Pedir apoio',
        ligar: true
      },
      {
        titulo: 'Quero aproximar-me da Igreja',
        texto: 'Seja qual for o seu caminho ou pergunta, há lugar para si. Escreva-nos ou combine uma conversa.',
        subtipo: 'Quero aproximar-me da Igreja',
        acaoForm: 'Escrever à paróquia',
        ligar: false
      }
    ];

    blocos.forEach((bloco) => {
      const mostrarTitulo = !temCabecalhoExterno(bloco);
      preencher(bloco,
        mostrarTitulo && h('div', { className: 'bloco-cabecalho' },
          h('div', {},
            h('h2', { className: 'bloco-titulo' }, 'Precisa de nós?'),
            h('p', { className: 'bloco-intro' }, 'Portas abertas para escuta, proximidade e apoio concreto na nossa comunidade.'))),
        h('div', { className: 'acolher-grelha' },
          portas.map((porta) => h('article', { className: 'acolher-cartao' },
            h('h3', { className: 'acolher-cartao-titulo' }, porta.titulo),
            h('p', {}, porta.texto),
            h('div', { className: 'acolher-acoes' },
              porta.ligar
                ? h('a', { href: CONTACTOS.telefoneHref, className: 'botao' }, `Ligar: ${CONTACTOS.telefone}`)
                : h('a', { href: `mailto:${CONTACTOS.emailGeral}`, className: 'botao' }, CONTACTOS.emailGeral),
              h('button', {
                type: 'button',
                className: 'botao botao--forte',
                'data-iniciar-pedido': 'acolhimento',
                'data-subtipo': porta.subtipo
              }, porta.acaoForm))))),
        h('div', { className: 'acolher-urgencia', role: 'note', 'aria-label': 'Urgência: falecimento ou unção dos doentes' },
          h('h3', { className: 'acolher-urgencia-titulo' }, 'Urgência: falecimento ou unção dos doentes'),
          h('p', {},
            h('strong', {}, 'No horário do Cartório (2.ª a 6.ª feira, '),
            h('strong', { 'data-vivo': 'cartorio-horario' }, estado.semanal.cartorio),
            h('strong', {}, '): '),
            `ligar diretamente para ${CONTACTOS.telefone} — sem formulário online.`),
          h('p', {},
            h('strong', {}, 'Fora desse horário: '),
            CONTACTOS.urgenciaForaDeHoras,
            '.'),
          h('div', { className: 'acoes acolher-acoes' },
            h('a', { href: CONTACTOS.telefoneHref, className: 'botao botao--urgente' }, `Ligar agora: ${CONTACTOS.telefone}`))),
        h('p', { className: 'acolher-nota' }, 'Textos de acolhimento de exemplo, a rever com o pároco.')
      );
    });
  }

  /* ---------- Bloco 10: Rodapé Oficial Partilhado ---------- */

  function desenharRodape() {
    const blocos = document.querySelectorAll('[data-bloco="rodape"]');
    if (!blocos.length) return;

    const assinatura = JSON.stringify({
      missas: estado.semanal.missas,
      primeiroSabado: estado.semanal.primeiroSabado,
      capela: estado.semanal.capela,
      lausperene: estado.semanal.lausperene,
      cartorio: estado.semanal.cartorio
    });
    if (assinatura === assinaturaRodape) return;
    assinaturaRodape = assinatura;

    blocos.forEach((bloco) => {
      const mostrarTitulo = !temCabecalhoExterno(bloco);
      const mbwayLimpo = CONTACTOS.mbway.replace(/\s+/g, '');

      preencher(bloco,
        h('div', { className: 'rodape-oficial' },
          h('img', {
            className: 'logo-paroquia logo-paroquia--rodape',
            src: daRaiz(bloco.dataset.fundo === 'escuro' ? 'img/logo-paroquia-completo-branco.svg' : 'img/logo-paroquia-completo.svg'),
            alt: `Logótipo da ${CONTACTOS.paroquia}`,
            width: 592,
            height: 494,
            loading: 'lazy'
          }),
          mostrarTitulo && h('h2', { className: 'bloco-titulo' }, 'Horários, contactos e donativos'),
          h('div', { className: 'rodape-grelha' },
            /* Coluna 1: Missas */
            h('div', { className: 'rodape-coluna' },
              h('h3', { className: 'rodape-coluna-titulo' }, 'Missas'),
              [...linhasMissas(estado.semanal), ...linhasCapela(estado.semanal)].map((l) => h('p', {}, h('strong', {}, `${l.etiqueta}: `), l.valor))),

            /* Coluna 2: Lausperene */
            h('div', { className: 'rodape-coluna' },
              h('h3', { className: 'rodape-coluna-titulo' }, 'Lausperene'),
              h('p', { className: 'dica' }, 'Adoração ao Santíssimo na Igreja Paroquial'),
              linhasLausperene(estado.semanal).map((l) => h('p', {}, h('strong', {}, `${l.etiqueta}: `), l.valor))),

            /* Coluna 3: Cartório */
            h('div', { className: 'rodape-coluna' },
              h('h3', { className: 'rodape-coluna-titulo' }, 'Cartório Paroquial'),
              h('p', {}, h('strong', {}, '2.ª a 6.ª feira: '), estado.semanal.cartorio),
              h('p', {}, h('a', { href: CONTACTOS.telefoneHref, className: 'link-tactil' }, `Ligar: ${CONTACTOS.telefone}`)),
              h('p', {}, h('a', { href: `mailto:${CONTACTOS.emailCartorio}`, className: 'link-tactil' }, CONTACTOS.emailCartorio)),
              h('p', { className: 'dica' }, `${CONTACTOS.vigararia} · ${CONTACTOS.patriarcado}`)),

            /* Coluna 4: Contactos e Donativos */
            h('div', { className: 'rodape-coluna' },
              h('h3', { className: 'rodape-coluna-titulo' }, 'Contactos e Donativos'),
              h('p', {}, h('a', { href: `mailto:${CONTACTOS.emailGeral}`, className: 'link-tactil' }, CONTACTOS.emailGeral)),
              h('p', {},
                h('a', {
                  href: LIGACOES_MAPA.igreja,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'link-tactil'
                }, `${CONTACTOS.moradaIgreja} (abre o mapa)`)),
              h('p', {},
                h('a', {
                  href: CONTACTOS.facebook,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'link-tactil'
                }, `Facebook: ${CONTACTOS.facebookHandle}`)),
              h('div', { className: 'rodape-mbway' },
                h('p', {}, h('strong', {}, 'Donativos MBWAY: '), CONTACTOS.mbway),
                h('button', {
                  type: 'button',
                  className: 'botao botao--pequeno botao-copiar',
                  onclick: (ev) => {
                    const btn = ev.currentTarget;
                    window.clearTimeout(relogiosCopiar.get(btn));
                    copiarTexto(
                      mbwayLimpo,
                      `Número MBWAY (${CONTACTOS.mbway}) copiado.`,
                      `Número MBWAY para donativos: ${CONTACTOS.mbway}.`
                    ).then((ok) => {
                      if (!ok) return;
                      btn.textContent = 'MBWAY copiado';
                      relogiosCopiar.set(btn, window.setTimeout(() => { btn.textContent = 'Copiar MBWAY'; }, 3500));
                    });
                  }
                }, 'Copiar MBWAY')))),

          h('div', { className: 'rodape-barra-demo' },
            h('div', { className: 'acoes' },
              h('a', { href: urlCartorio(propostaId), className: 'botao botao--pequeno' }, 'Abrir Painel do Cartório'),
              h('a', { href: '../../index.html', className: 'botao botao--pequeno' }, 'Ver as 5 propostas')),
            h('p', { className: 'dica' },
              `Maquete de demonstração${propostaNome ? ` — ${propostaNome}` : ''}. Dados de exemplo, sem envio real de emails nem recolha de dados pessoais.`)))
      );
    });
  }

  /* ---------- Ciclo de atualização ao vivo ---------- */

  function atualizarAoVivo() {
    estado = armazem.ler();
    atualizarTextosVivos();
    desenharAviso();
    desenharEspeciais();
    desenharHoje();
    desenharHorarios();
    sincronizarFormularioAoVivo();
    if (refsMovimentos.bloco) desenharListaMovimentos({ usarTransicao: false });
    sincronizarBoletimAoVivo();
    desenharRodape();
  }

  /* Delegação única para qualquer botão [data-iniciar-pedido] (partilhado ou do hero da proposta) */
  document.addEventListener('click', (evento) => {
    const gatilho = evento.target.closest('[data-iniciar-pedido]');
    if (!gatilho) return;
    evento.preventDefault();
    irParaPedido({
      tipo: gatilho.getAttribute('data-iniciar-pedido') ?? 'missa',
      subtipo: gatilho.getAttribute('data-subtipo') ?? '',
      movimentoId: gatilho.getAttribute('data-movimento-id') ?? ''
    });
  });

  /* Salvaguarda caso alguma imagem ilustrativa não carregue */
  document.querySelectorAll('img[data-fallback-img]').forEach((img) => {
    img.addEventListener('error', () => {
      img.hidden = true;
    });
  });

  /* Montagem inicial (ordem: movimentos antes do boletim para ligar os botões das áreas) */
  obterAnunciador();
  montarSacramentos();
  montarPedidos();
  montarMovimentos();
  montarBoletim();
  montarAcolher();
  atualizarAoVivo();

  /* Sincronização em tempo real entre separadores e retorno ao separador */
  window.addEventListener('storage', (evento) => {
    if (evento.key !== null && evento.key !== motor.CHAVE) return;
    atualizarAoVivo();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) atualizarAoVivo();
  });

  window.setInterval(atualizarAoVivo, 60000);

  return {
    atualizar: atualizarAoVivo,
    irParaPedido
  };
}
