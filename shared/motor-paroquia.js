/* Regras do Painel do Cartório e do Site Público. Não toca na página: cada operação
   recebe um estado e devolve outro, sem alterar o anterior. */
import {
  CAPELA,
  CATEGORIAS_MOVIMENTOS,
  DIAS_MOVEIS_POR_CONFIRMAR,
  DIAS_POR_CONFIRMAR,
  EMAIL_CARTORIO,
  EMAIL_GERAL,
  FERIADOS_FIXOS,
  FERIADOS_MOVEIS,
  IGREJA,
  MOVIMENTOS,
  ROTAS_REENCAMINHAMENTO,
  SEMANAL
} from './paroquia-data.js';

export const CHAVE = 'paroquia_spsje_demo_v1';
export const DIAS_SEM_RESPOSTA = 3;
export const DIAS_DESTAQUE = 15;
export const A_CONFIRMAR = 'A confirmar com a paróquia';

export const TIPOS = {
  missa: 'Missa',
  batizado: 'Batizado',
  casamento: 'Casamento',
  crisma: 'Crisma',
  catequese: 'Catequese',
  uncao: 'Unção dos Doentes',
  certidao: 'Certidão',
  funeral: 'Funeral',
  acolhimento: 'Acolhimento',
  movimento: 'Movimento'
};
export const ESTADOS = { novo: 'Novo', analise: 'Em análise', confirmado: 'Confirmado', concluido: 'Concluído' };
export const ORIGENS = { site: 'Site', telefone: 'Telefone', balcao: 'Balcão' };
export const INTENCOES = ['Sufrágio', 'Ação de graças', 'Intenção particular'];
export const EQUIPA = ['Ana (Exemplo)', 'Rui (Exemplo)', 'Pároco'];
export const PAPEIS = {
  secretariado: { nome: 'Secretariado', pessoa: 'Ana (Exemplo)', assinatura: 'Cartório Paroquial' },
  paroco: { nome: 'Pároco / Coordenação', pessoa: 'Pároco', assinatura: 'Pároco / Coordenação' }
};
export const MODOS_EMAIL = {
  resumo_estruturado: 'Resumo estruturado seguro (envia os campos mínimos para responder por email)',
  aviso_minimo: 'Aviso mínimo RGPD (sem nome, contacto nem detalhes no corpo do email)'
};

/* ---------- Utilitários ---------- */

function erro(mensagem, campos = {}) {
  return Object.assign(new Error(mensagem), { campos });
}

function alterar(estado, mudanca) {
  const novo = structuredClone(estado);
  mudanca(novo);
  return novo;
}

const limpo = (texto) => String(texto ?? '').trim();
const eData = (texto) => /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(Date.parse(texto)) && somarDias(texto, 0) === texto;
const eEmail = (texto) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpo(texto));

/* ---------- Datas ---------- */

const formatoDia = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Lisbon' });

export function hojeEmLisboa(agora) {
  return formatoDia.format(agora);
}

export function somarDias(dia, n) {
  const data = new Date(dia + 'T00:00:00Z');
  data.setUTCDate(data.getUTCDate() + n);
  return data.toISOString().slice(0, 10);
}

const diaDaSemana = (dia) => new Date(dia + 'T00:00:00Z').getUTCDay();
const formatoHora = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/* Domingo de Páscoa no calendário gregoriano (algoritmo de Meeus, Jones e Butcher) */
export function pascoa(ano) {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7;
  const f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114;
  /* Quatro algarismos: a meio de escrever uma data, o navegador dá anos como «0027» */
  return `${String(ano).padStart(4, '0')}-${String(Math.floor(f / 31)).padStart(2, '0')}-${String((f % 31) + 1).padStart(2, '0')}`;
}

function eFeriado(dia) {
  const domingoDePascoa = pascoa(Number(dia.slice(0, 4)));
  return FERIADOS_FIXOS.includes(dia.slice(5))
    || FERIADOS_MOVEIS.some((distancia) => somarDias(domingoDePascoa, distancia) === dia);
}

/* Fins de semana e feriados: o Cartório está sempre encerrado */
const eDiaDeDescanso = (dia) => [0, 6].includes(diaDaSemana(dia)) || eFeriado(dia);

/* ---------- Horários ---------- */

const minutos = (hora) => {
  const [h, m] = hora.split('h').map(Number);
  return h * 60 + m;
};

/* Aceita «10h00», «10:00», «10h», «09:30», «9h» e normaliza para «10h00» / «9h30»; inválido dá null */
export function lerHora(texto) {
  const match = limpo(texto).match(/^(\d{1,2})(?:h(\d{2})?|:(\d{2}))$/i);
  if (!match) return null;
  const [, h, mh, mc] = match;
  const m = mh ?? mc ?? '00';
  return Number(h) > 23 || Number(m) > 59 ? null : `${Number(h)}h${m}`;
}

function lerHoras(texto) {
  const horas = limpo(texto).split(/\s*[,;]\s*|\s+e\s+|\s+/).filter(Boolean).map(lerHora);
  if (horas.includes(null)) {
    const dica = 'Escreva as horas assim: 10h00, 19h00';
    throw erro(dica, { missas: dica });
  }
  return [...new Set(horas)].sort((a, b) => minutos(a) - minutos(b));
}

function lerPeriodos(texto) {
  const periodos = limpo(texto).split(/\s*[,;]\s*|\s+e\s+/).map((p) => p.split(/\s*[–-]\s*/).map(lerHora));
  const certo = periodos.every(([inicio, fim, resto], i) =>
    inicio && fim && resto === undefined && minutos(inicio) < minutos(fim)
    && (i === 0 || minutos(inicio) >= minutos(periodos[i - 1][1])));
  if (!certo) {
    const dica = 'Escreva os períodos assim: 10h00–12h00, 16h00–18h00';
    throw erro(dica, { cartorio: dica });
  }
  return periodos.map((p) => p.join('–')).join(' e ');
}

function analisarPeriodos(texto) {
  const valor = limpo(texto);
  if (!valor || valor === 'Fechado') return [];
  return valor
    .split(/\s*[,;]\s*|\s+e\s+/)
    .map((p) => p.split(/\s*[–-]\s*/).map(lerHora))
    .filter(([inicio, fim, resto]) => inicio && fim && resto === undefined && minutos(inicio) < minutos(fim))
    .map(([inicio, fim]) => ({
      inicio,
      fim,
      inicioMin: minutos(inicio),
      fimMin: minutos(fim),
      texto: `${inicio}–${fim}`
    }));
}

const especialDe = (estado, dia) => estado.especiais.find((e) => e.data === dia);

/* [distância à Páscoa, nome, celebração própria de um dia sem Missa] ou undefined */
function diaDoTriduo(dia) {
  const domingoDePascoa = pascoa(Number(dia.slice(0, 4)));
  return DIAS_MOVEIS_POR_CONFIRMAR.find(([distancia]) => somarDias(domingoDePascoa, distancia) === dia);
}

/* «Natal», «Véspera de Natal», «Sexta-feira Santa»… ou '': o nome do dia, se tiver horário próprio que o Cartório ainda não criou */
export function diaPorConfirmar(estado, dia) {
  if (especialDe(estado, dia)) return '';
  return DIAS_POR_CONFIRMAR[dia.slice(5)] ?? diaDoTriduo(dia)?.[1] ?? '';
}

/* «Celebração da Paixão» na Sexta-feira Santa por confirmar, em que nunca há Missa; '' nos outros dias */
export function celebracaoSemMissa(estado, dia) {
  return especialDe(estado, dia) ? '' : diaDoTriduo(dia)?.[2] ?? '';
}

export function missasDoDia(estado, dia) {
  const especial = especialDe(estado, dia);
  if (especial) return especial.missas.map((hora) => ({ hora, local: IGREJA }));
  if (diaPorConfirmar(estado, dia)) return [];

  const { missas, primeiroSabado, capela } = estado.semanal;
  const semana = diaDaSemana(dia);
  const lista = missas[semana].map((hora) => ({ hora, local: IGREJA }));
  if (semana === 6 && Number(dia.slice(8)) <= 7) {
    lista.push(...primeiroSabado.map((hora) => ({ hora, local: IGREJA })));
  }
  if (semana === 0 && !estado.capelaSem.includes(dia)) lista.push(...capela.map((hora) => ({ hora, local: CAPELA })));
  return lista.sort((a, b) => minutos(a.hora) - minutos(b.hora));
}

/* As de hoje que já começaram ficam de fora */
export function missasDisponiveis(estado, dia, agora) {
  const hoje = hojeEmLisboa(agora);
  if (dia < hoje) return [];
  const passou = dia === hoje ? minutos(formatoHora.format(agora).replace(':', 'h')) : -1;
  return missasDoDia(estado, dia).filter((m) => minutos(m.hora) > passou);
}

export function horarioDoDia(estado, dia) {
  const especial = especialDe(estado, dia);
  const porConfirmar = diaPorConfirmar(estado, dia);
  const fechado = eDiaDeDescanso(dia) || Boolean(especial?.cartorioFechado);
  const lausperene = porConfirmar ? A_CONFIRMAR : estado.semanal.lausperene[diaDaSemana(dia)];
  return {
    especial: especial?.nome ?? '',
    porConfirmar,
    semMissa: celebracaoSemMissa(estado, dia),
    missas: missasDoDia(estado, dia),
    lausperene: especial ? especial.lausperene : lausperene,
    cartorio: fechado ? 'Fechado' : (porConfirmar ? A_CONFIRMAR : estado.semanal.cartorio)
  };
}

/* Próxima Missa da Igreja Paroquial (até 14 dias à frente; Capela do Livramento é mostrada à parte).
   Um dia por confirmar é anunciado sem hora, a não ser que se peçam só as Missas confirmadas.
   A Sexta-feira Santa é saltada: nesse dia não há Missa. */
export function proximaMissa(estado, agora, { soConfirmadas = false } = {}) {
  const hoje = hojeEmLisboa(agora);
  for (let offset = 0; offset <= 14; offset += 1) {
    const data = somarDias(hoje, offset);
    const porConfirmar = diaPorConfirmar(estado, data);
    if (porConfirmar && !soConfirmadas && !celebracaoSemMissa(estado, data)) {
      return { data, hora: '', local: IGREJA, hoje: offset === 0, amanha: offset === 1, especial: '', porConfirmar };
    }
    const candidatas = (offset === 0 ? missasDisponiveis(estado, data, agora) : missasDoDia(estado, data))
      .filter((m) => m.local === IGREJA);
    if (candidatas.length) {
      const primeira = candidatas[0];
      return {
        data,
        hora: primeira.hora,
        local: primeira.local,
        hoje: offset === 0,
        amanha: offset === 1,
        especial: especialDe(estado, data)?.nome ?? ''
      };
    }
  }
  return null;
}

/* Estado atual do Cartório em Europe/Lisbon e próxima abertura quando fechado.
   Num dia por confirmar que não seja feriado não se diz que está aberto nem fechado (porConfirmar: true). */
export function estadoCartorio(estado, agora) {
  const hoje = hojeEmLisboa(agora);
  const agoraMin = minutos(formatoHora.format(agora).replace(':', 'h'));
  const infoHoje = horarioDoDia(estado, hoje);
  if (infoHoje.cartorio === A_CONFIRMAR) {
    return { aberto: false, porConfirmar: true, horarioHoje: A_CONFIRMAR, especial: '', proximoDia: null, proximoHorario: '' };
  }
  const periodosHoje = analisarPeriodos(infoHoje.cartorio);
  const aberto = periodosHoje.some((p) => agoraMin >= p.inicioMin && agoraMin < p.fimMin);

  if (aberto) {
    return {
      aberto: true,
      horarioHoje: infoHoje.cartorio,
      especial: infoHoje.especial,
      proximoDia: null,
      proximoHorario: ''
    };
  }

  const seguinteHoje = periodosHoje.find((p) => p.inicioMin > agoraMin);
  if (seguinteHoje) {
    return {
      aberto: false,
      horarioHoje: infoHoje.cartorio,
      especial: infoHoje.especial,
      proximoDia: hoje,
      proximoHorario: seguinteHoje.texto
    };
  }

  for (let offset = 1; offset <= 14; offset += 1) {
    const dia = somarDias(hoje, offset);
    const horario = horarioDoDia(estado, dia).cartorio;
    const periodos = horario === A_CONFIRMAR ? [{ texto: 'a confirmar' }] : analisarPeriodos(horario);
    if (periodos.length) {
      return {
        aberto: false,
        horarioHoje: infoHoje.cartorio,
        especial: infoHoje.especial,
        proximoDia: dia,
        proximoHorario: periodos[0].texto
      };
    }
  }

  return {
    aberto: false,
    horarioHoje: infoHoje.cartorio,
    especial: infoHoje.especial,
    proximoDia: null,
    proximoHorario: ''
  };
}

export function guardarEspecial(estado, dados) {
  const data = limpo(dados.data);
  const nome = limpo(dados.nome);
  if (!eData(data)) throw erro('Escolha a data', { data: 'Escolha a data' });
  if (!nome) throw erro('Escreva o nome do dia', { nome: 'Escreva o nome do dia, por exemplo: Natal' });
  const especial = {
    data, nome,
    missas: lerHoras(dados.missas),
    lausperene: limpo(dados.lausperene),
    cartorioFechado: Boolean(dados.cartorioFechado)
  };
  return alterar(estado, (e) => {
    e.especiais = [...e.especiais.filter((x) => x.data !== data), especial]
      .sort((a, b) => a.data.localeCompare(b.data));
  });
}

export function removerEspecial(estado, data) {
  return alterar(estado, (e) => { e.especiais = e.especiais.filter((x) => x.data !== data); });
}

export function guardarMissasDaSemana(estado, semana, texto) {
  const horas = lerHoras(texto);
  return alterar(estado, (e) => { e.semanal.missas[semana] = horas; });
}

export function guardarHorarioCartorio(estado, texto) {
  const cartorio = lerPeriodos(texto);
  return alterar(estado, (e) => { e.semanal.cartorio = cartorio; });
}

/* A Missa na Capela é de 15 em 15 dias: liga-se ou desliga-se cada domingo */
export function mudarCapela(estado, domingo, haMissa) {
  return alterar(estado, (e) => {
    e.capelaSem = e.capelaSem.filter((dia) => dia !== domingo);
    if (!haMissa) e.capelaSem.push(domingo);
  });
}

/* Horários especiais dos próximos dias, com os dias que ainda estão por confirmar (porConfirmar: true) */
export function especiaisEmDestaque(estado, hoje) {
  const limite = somarDias(hoje, DIAS_DESTAQUE);
  const porConfirmar = Array.from({ length: DIAS_DESTAQUE + 1 }, (_, i) => somarDias(hoje, i))
    .filter((data) => diaPorConfirmar(estado, data))
    .map((data) => ({
      data, nome: diaPorConfirmar(estado, data), porConfirmar: true, semMissa: celebracaoSemMissa(estado, data),
      missas: [], lausperene: '', cartorioFechado: horarioDoDia(estado, data).cartorio === 'Fechado'
    }));
  return [...estado.especiais.filter((e) => e.data >= hoje && e.data <= limite), ...porConfirmar]
    .sort((a, b) => a.data.localeCompare(b.data));
}

/* ---------- Pedidos ---------- */

export function diasUteisDesde(estado, inicio, fim) {
  let total = 0;
  for (let dia = somarDias(inicio, 1); dia <= fim; dia = somarDias(dia, 1)) {
    if (horarioDoDia(estado, dia).cartorio !== 'Fechado') total += 1;
  }
  return total;
}

const esperaResposta = (pedido) => (pedido.estado === 'novo' || pedido.estado === 'analise')
  && !pedido.historico.some((h) => h.tipo === 'resposta');

export function estaSemResposta(estado, pedido, hoje) {
  const criado = hojeEmLisboa(new Date(pedido.criadoEm));
  return esperaResposta(pedido) && diasUteisDesde(estado, criado, hoje) > DIAS_SEM_RESPOSTA;
}

export const eUrgente = (pedido) =>
  (pedido.tipo === 'funeral' || (pedido.tipo === 'uncao' && Boolean(pedido.urgente)))
  && pedido.estado !== 'concluido';

/* Funerais e Unções urgentes primeiro, depois quem espera resposta; em cada grupo, do mais antigo para o mais recente */
export function ordenarPedidos(pedidos) {
  const grupo = (p) => {
    if (eUrgente(p)) return 0;
    if (esperaResposta(p)) return 1;
    return { novo: 2, analise: 2, confirmado: 3, concluido: 4 }[p.estado];
  };
  return [...pedidos].sort((a, b) => grupo(a) - grupo(b) || a.criadoEm.localeCompare(b.criadoEm));
}

export function contarPorEstado(pedidos) {
  const contagem = { novo: 0, analise: 0, confirmado: 0, concluido: 0 };
  pedidos.forEach((p) => { contagem[p.estado] += 1; });
  return contagem;
}

export function filtrarPedidos(estado, filtros, papel, hoje) {
  return ordenarPedidos(estado.pedidos.filter((p) =>
    (!filtros.tipo || p.tipo === filtros.tipo)
    && (!filtros.estado || p.estado === filtros.estado)
    && (!filtros.semResposta || estaSemResposta(estado, p, hoje))
    && (!filtros.meus || p.responsavel === PAPEIS[papel].pessoa)));
}

function proximoCodigo(pedidos, ano) {
  const prefixo = `PED-${ano}-`;
  const usados = pedidos
    .filter((p) => p.id.startsWith(prefixo))
    .map((p) => Number(p.id.slice(prefixo.length)))
    .filter(Number.isFinite);
  return prefixo + String(Math.max(0, ...usados) + 1).padStart(3, '0');
}

function validarMissa(estado, { data, hora, local }, agora) {
  if (!eData(limpo(data)) || data < hojeEmLisboa(agora)) return { data: 'Escolha uma data a partir de hoje' };
  const porConfirmar = diaPorConfirmar(estado, data);
  if (celebracaoSemMissa(estado, data)) return { data: `Neste dia (${porConfirmar}) não há Missa. Escolha outro dia.` };
  if (porConfirmar) return { data: `O horário deste dia (${porConfirmar}) ainda está por confirmar. Escolha outro dia.` };
  const existe = missasDisponiveis(estado, data, agora).some((m) => m.hora === hora && m.local === local);
  return existe ? {} : { hora: 'Escolha uma das Missas desse dia' };
}

const validarIntencao = ({ tipoIntencao, intencao }) => ({
  ...(!INTENCOES.includes(tipoIntencao) && { tipoIntencao: 'Escolha o tipo de intenção' }),
  ...(!limpo(intencao) && { intencao: 'Escreva a intenção' })
});

export function registarPedido(estado, dados, papel, agora) {
  const hoje = hojeEmLisboa(agora);
  const campos = {};
  if (!Object.hasOwn(TIPOS, dados.tipo)) campos.tipo = 'Escolha o tipo de pedido';
  else if (dados.tipo === 'uncao' && dados.origem === 'site') {
    campos.tipo = 'A Unção dos Doentes não tem formulário no site; contacte o Cartório por telefone';
  }
  if (!Object.hasOwn(ORIGENS, dados.origem)) campos.origem = 'Escolha como chegou o pedido';
  if (!limpo(dados.nome)) campos.nome = 'Escreva o nome de quem pede';
  if (!limpo(dados.contacto)) campos.contacto = 'Escreva um telefone ou email';
  if (limpo(dados.emailContacto) && !eEmail(dados.emailContacto)) {
    campos.emailContacto = 'Escreva um endereço de email válido';
  }
  if (dados.origem === 'site' && dados.consentimentoRgpd !== true) {
    campos.consentimentoRgpd = 'É necessário confirmar o consentimento de proteção de dados (RGPD)';
  }
  if (dados.tipo === 'missa') Object.assign(campos, validarIntencao(dados), validarMissa(estado, dados, agora));
  if (Object.keys(campos).length) throw erro('Falta preencher alguns campos', campos);

  const pedido = {
    id: proximoCodigo(estado.pedidos, hoje.slice(0, 4)),
    tipo: dados.tipo,
    origem: dados.origem,
    estado: 'novo',
    nome: limpo(dados.nome),
    contacto: limpo(dados.contacto),
    pormenores: limpo(dados.pormenores),
    responsavel: '',
    criadoEm: agora.toISOString(),
    historico: [{
      em: agora.toISOString(),
      autor: dados.origem === 'site' ? 'Site' : (PAPEIS[papel]?.assinatura ?? PAPEIS.secretariado.assinatura),
      tipo: 'registo',
      texto: `Pedido recebido (${ORIGENS[dados.origem]})`
    }]
  };
  if (limpo(dados.emailContacto)) pedido.emailContacto = limpo(dados.emailContacto);
  if (limpo(dados.subtipo)) pedido.subtipo = limpo(dados.subtipo);
  if (limpo(dados.movimentoId)) pedido.movimentoId = limpo(dados.movimentoId);
  if (dados.tipo === 'uncao' || dados.urgente !== undefined) pedido.urgente = Boolean(dados.urgente);
  if (dados.origem === 'site') pedido.consentimentoRgpd = true;
  if (dados.tipo === 'missa') {
    Object.assign(pedido, {
      tipoIntencao: dados.tipoIntencao, intencao: limpo(dados.intencao),
      data: dados.data, hora: dados.hora, local: dados.local
    });
  }
  return alterar(estado, (e) => { e.pedidos.push(pedido); });
}

function alterarPedido(estado, id, papel, agora, mudanca) {
  return alterar(estado, (e) => {
    const pedido = e.pedidos.find((p) => p.id === id);
    if (!pedido) throw erro('Este pedido já não existe');
    const entrada = mudanca(pedido);
    pedido.historico.push({ em: agora.toISOString(), autor: PAPEIS[papel].assinatura, ...entrada });
  });
}

export function mudarEstado(estado, id, novoEstado, papel, agora) {
  if (!Object.hasOwn(ESTADOS, novoEstado)) throw erro('Escolha um estado da lista');
  return alterarPedido(estado, id, papel, agora, (p) => {
    p.estado = novoEstado;
    return { tipo: 'estado', texto: `Passou a «${ESTADOS[novoEstado]}»` };
  });
}

export function atribuir(estado, id, pessoa, papel, agora) {
  if (pessoa && !EQUIPA.includes(pessoa)) throw erro('Escolha uma pessoa da equipa');
  return alterarPedido(estado, id, papel, agora, (p) => {
    p.responsavel = pessoa;
    return { tipo: 'responsavel', texto: pessoa ? `Responsável: ${pessoa}` : 'Ficou sem responsável' };
  });
}

export function remarcarMissa(estado, id, { data, hora, local }, papel, agora) {
  const campos = validarMissa(estado, { data, hora, local }, agora);
  if (Object.keys(campos).length) throw erro('Escolha outra Missa', campos);
  return alterarPedido(estado, id, papel, agora, (p) => {
    Object.assign(p, { data, hora, local });
    return { tipo: 'missa', texto: `Missa remarcada para ${data.split('-').reverse().join('/')}, ${hora}, ${local}` };
  });
}

export function responder(estado, id, texto, papel, agora) {
  if (!limpo(texto)) throw erro('Escreva a resposta', { resposta: 'Escreva a resposta' });
  return alterarPedido(estado, id, papel, agora, () => ({ tipo: 'resposta', texto: limpo(texto) }));
}

export function acrescentarNota(estado, id, texto, reservada, papel, agora) {
  if (reservada && papel !== 'paroco') throw erro('Só o pároco pode escrever notas reservadas');
  if (!limpo(texto)) throw erro('Escreva a nota', { nota: 'Escreva a nota' });
  return alterarPedido(estado, id, papel, agora, () => ({ tipo: 'nota', texto: limpo(texto), reservada: Boolean(reservada) }));
}

export function historicoVisivel(pedido, papel) {
  return pedido.historico.map((h) =>
    (h.reservada && papel !== 'paroco' ? { ...h, texto: 'Nota reservada ao pároco' } : h));
}

/* ---------- Intenções por Missa ---------- */

export function intencoesDaMissa(estado, data, hora, local) {
  const desta = estado.pedidos.filter((p) => p.tipo === 'missa' && p.data === data && p.hora === hora && p.local === local);
  const aceites = desta.filter((p) => p.estado === 'confirmado' || p.estado === 'concluido');
  return {
    confirmadas: aceites.map((p) => ({ tipo: p.tipoIntencao, intencao: p.intencao })),
    porConfirmar: desta.length - aceites.length
  };
}

/* Um horário especial pode apagar uma Missa que já tinha intenções marcadas */
export function perdeuMissa(estado, pedido, hoje) {
  return pedido.tipo === 'missa' && pedido.estado !== 'concluido' && pedido.data >= hoje
    && !missasDoDia(estado, pedido.data).some((m) => m.hora === pedido.hora && m.local === pedido.local);
}

export function proximaMissaComIntencoes(estado, hoje) {
  const [primeiro] = estado.pedidos
    .filter((p) => p.tipo === 'missa' && p.data >= hoje && !perdeuMissa(estado, p, hoje))
    .sort((a, b) => a.data.localeCompare(b.data) || minutos(a.hora) - minutos(b.hora));
  return primeiro ? { data: primeiro.data, hora: primeiro.hora, local: primeiro.local } : null;
}

/* ---------- Permissões, Aviso e Reencaminhamento para Email ---------- */

function soParoco(papel) {
  if (papel !== 'paroco') throw erro('Só o pároco pode fazer isto');
}

/* O email só diz que chegou um pedido: nomes, contactos e intenções ficam no painel */
export function emailDeAviso(pedido) {
  const nomeTipo = Object.hasOwn(TIPOS, pedido.tipo) ? TIPOS[pedido.tipo] : 'Pedido';
  return {
    para: EMAIL_CARTORIO,
    assunto: `Novo pedido ${pedido.id}`,
    texto: `Chegou um novo pedido: ${nomeTipo}. Abra o Painel do Cartório para o ver e responder.`
  };
}

export function mudarModoEmail(estado, modo, papel) {
  soParoco(papel);
  if (!Object.hasOwn(MODOS_EMAIL, modo)) {
    throw erro('Escolha um modo de email válido', { modoEmail: 'Escolha um modo de email válido' });
  }
  return alterar(estado, (e) => {
    e.reencaminhamento = { ...(e.reencaminhamento ?? {}), modoEmail: modo };
  });
}

function resolverDestino(estado, pedido) {
  const rota = Object.hasOwn(ROTAS_REENCAMINHAMENTO, pedido.tipo)
    ? ROTAS_REENCAMINHAMENTO[pedido.tipo]
    : {
      para: EMAIL_GERAL,
      cc: '',
      prioridade: 'normal',
      rotaLabel: 'Contacto Geral'
    };
  const nomeTipo = Object.hasOwn(TIPOS, pedido.tipo) ? TIPOS[pedido.tipo] : 'Pedido';

  if (pedido.tipo === 'movimento') {
    const listaMovs = Array.isArray(estado?.movimentos) ? estado.movimentos : MOVIMENTOS;
    const movEstado = pedido.movimentoId ? listaMovs.find((x) => x.id === pedido.movimentoId) : null;
    const movOficial = pedido.movimentoId ? MOVIMENTOS.find((x) => x.id === pedido.movimentoId) : null;
    const mov = movEstado ?? movOficial;
    const emailMov = movEstado && typeof movEstado.email === 'string' ? movEstado.email : movOficial?.email;
    const temProprio = Boolean(mov && eEmail(emailMov));
    const destinoPadrao = rota.para ?? EMAIL_CARTORIO;
    const para = temProprio ? limpo(emailMov) : destinoPadrao;
    const ccPadrao = rota.ccQuandoProprio ?? EMAIL_CARTORIO;
    const cc = temProprio && para.toLowerCase() !== ccPadrao.toLowerCase() ? ccPadrao : '';
    const assunto = mov ? `[Movimento: ${mov.nome}] ${pedido.id}` : `[Movimento] ${pedido.id}`;
    const rotaLabel = mov ? (temProprio ? mov.nome : `${mov.nome} (via Cartório)`) : rota.rotaLabel;
    return { para, cc, prioridade: rota.prioridade, assunto, rotaLabel, mov };
  }

  const urgente = pedido.tipo === 'funeral' || (pedido.tipo === 'uncao' && Boolean(pedido.urgente));
  const para = rota.para;
  const cc = pedido.tipo === 'uncao'
    ? (urgente ? (rota.ccUrgente ?? EMAIL_GERAL) : '')
    : (rota.cc ?? '');
  const prioridade = urgente ? 'alta' : (rota.prioridade ?? 'normal');
  const assunto = urgente ? `[URGENTE · ${nomeTipo}] ${pedido.id}` : `[${nomeTipo}] ${pedido.id}`;
  return { para, cc, prioridade, assunto, rotaLabel: rota.rotaLabel, mov: null };
}

export function reencaminharPedido(estado, pedido) {
  const modo = Object.hasOwn(MODOS_EMAIL, estado?.reencaminhamento?.modoEmail)
    ? estado.reencaminhamento.modoEmail
    : 'resumo_estruturado';
  const nomeTipo = Object.hasOwn(TIPOS, pedido.tipo) ? TIPOS[pedido.tipo] : 'Pedido';
  const origemTexto = Object.hasOwn(ORIGENS, pedido.origem) ? ORIGENS[pedido.origem] : pedido.origem;
  const { para, cc, prioridade, assunto, rotaLabel, mov } = resolverDestino(estado, pedido);

  if (modo === 'aviso_minimo') {
    const avisoRgpd = 'RGPD Art. 9.º (Modo Aviso Mínimo): esta notificação não contém dados pessoais, contactos nem detalhes do pedido. Consulte os dados completos exclusivamente no Painel do Cartório autenticado.';
    const corpo = [
      'Novo pedido recebido na Paróquia de S. Pedro e S. João do Estoril.',
      `Código: ${pedido.id}`,
      `Tipo: ${nomeTipo}`,
      `Origem: ${origemTexto}`,
      `Prioridade: ${prioridade === 'alta' ? 'Alta (Urgente)' : 'Normal'}`,
      '',
      'Por proteção de dados (RGPD Art. 9.º), os dados pessoais e detalhes não seguem neste email.',
      `Abra o Painel do Cartório para consultar e responder: #pedido=${pedido.id}`
    ].join('\n');
    return { para, cc, assunto, responderA: '', prioridade, modo, corpo, avisoRgpd, rotaLabel };
  }

  const responderA = eEmail(pedido.emailContacto)
    ? limpo(pedido.emailContacto)
    : (eEmail(pedido.contacto) ? limpo(pedido.contacto) : '');
  const avisoRgpd = 'RGPD Art. 9.º (Modo Resumo Estruturado): mensagem confidencial destinada apenas ao tratamento pastoral e administrativo deste pedido. Não reencaminhar indevidamente e eliminar após conclusão segundo a política da paróquia.'
    + (pedido.tipo === 'uncao' ? ' Não registar nem retransmitir diagnósticos ou dados clínicos.' : '');

  const linhas = [
    'Paróquia de S. Pedro e S. João do Estoril — Novo pedido',
    `Código: ${pedido.id}`,
    `Tipo: ${nomeTipo}${pedido.subtipo ? ` (${pedido.subtipo})` : ''}`,
    `Origem: ${origemTexto}`,
    `Prioridade: ${prioridade === 'alta' ? 'Alta (Urgente)' : 'Normal'}`,
    `Destino: ${rotaLabel}`
  ];
  if (mov) linhas.push(`Movimento: ${mov.nome}`);
  linhas.push('', `Quem pede: ${pedido.nome}`, `Contacto: ${pedido.contacto}`);
  if (pedido.emailContacto) linhas.push(`Email de resposta: ${pedido.emailContacto}`);
  if (pedido.tipo === 'missa') {
    const dataPt = pedido.data ? pedido.data.split('-').reverse().join('/') : '';
    linhas.push(
      `Missa: ${dataPt}${pedido.hora ? `, ${pedido.hora}` : ''}${pedido.local ? ` — ${pedido.local}` : ''}`,
      `Tipo de intenção: ${pedido.tipoIntencao ?? ''}`,
      `Intenção: ${pedido.intencao ?? ''}`
    );
  }
  if (pedido.pormenores) linhas.push(`Resumo / pormenores: ${pedido.pormenores}`);
  linhas.push('', `Abrir no Painel do Cartório: #pedido=${pedido.id}`, '---', avisoRgpd);

  return {
    para,
    cc,
    assunto,
    responderA,
    prioridade,
    modo,
    corpo: linhas.join('\n'),
    avisoRgpd,
    rotaLabel
  };
}

export const PEDIDO_DO_SITE = {
  tipo: 'batizado',
  origem: 'site',
  nome: 'Sofia (Exemplo)',
  contacto: '000 000 008',
  pormenores: 'Gostava de batizar o meu filho em maio. Como devo começar?',
  consentimentoRgpd: true
};

/* ---------- Aviso e movimentos do site ---------- */

export function guardarAviso(estado, { ativo, texto }) {
  if (ativo && !limpo(texto)) throw erro('Escreva o texto do aviso', { texto: 'Escreva o texto do aviso' });
  return alterar(estado, (e) => { e.aviso = { ativo: Boolean(ativo), texto: limpo(texto) }; });
}

export function guardarMovimento(estado, dados) {
  const nome = limpo(dados.nome);
  const resumo = limpo(dados.resumo);
  const email = limpo(dados.email);
  const campos = {
    ...(!nome && { nome: 'Escreva o nome' }),
    ...(!resumo && { resumo: 'Escreva o resumo' }),
    ...(email && !eEmail(email) && { email: 'Escreva um endereço de email válido' })
  };
  if (Object.keys(campos).length) throw erro('Falta preencher alguns campos', campos);
  return alterar(estado, (e) => {
    const existente = e.movimentos.find((x) => x.id === dados.id);
    if (existente) {
      Object.assign(existente, { nome, resumo });
      if (CATEGORIAS_MOVIMENTOS.includes(dados.categoria)) existente.categoria = dados.categoria;
      if (dados.email !== undefined) existente.email = email;
      if (dados.exemplo !== undefined) existente.exemplo = Boolean(dados.exemplo);
    } else {
      const categoria = CATEGORIAS_MOVIMENTOS.includes(dados.categoria)
        ? dados.categoria
        : CATEGORIAS_MOVIMENTOS[3];
      e.movimentos.push({
        id: `movimento-${e.movimentos.length + 1}`,
        nome,
        resumo,
        categoria,
        exemplo: Boolean(dados.exemplo),
        email
      });
    }
  });
}

/* ---------- Boletim ---------- */

export function podePublicar(estado, papel, hoje) {
  return papel === 'paroco' || Boolean(estado.boletim.delegadoAte && hoje <= estado.boletim.delegadoAte);
}

export function delegar(estado, ate, papel, agora) {
  soParoco(papel);
  if (!eData(ate) || ate < hojeEmLisboa(agora)) {
    throw erro('Escolha uma data a partir de hoje', { ate: 'Escolha uma data a partir de hoje' });
  }
  return alterar(estado, (e) => { e.boletim.delegadoAte = ate; });
}

export function terminarDelegacao(estado, papel) {
  soParoco(papel);
  return alterar(estado, (e) => { e.boletim.delegadoAte = ''; });
}

export function guardarRascunho(estado, { titulo, texto }) {
  return alterar(estado, (e) => { e.boletim.rascunho = { titulo: limpo(titulo), texto: limpo(texto) }; });
}

export function publicarBoletim(estado, papel, agora) {
  if (!podePublicar(estado, papel, hojeEmLisboa(agora))) throw erro('A publicação está reservada ao pároco');
  const { titulo, texto } = estado.boletim.rascunho;
  if (!titulo) throw erro('Escreva o título', { titulo: 'Escreva o título' });
  if (!texto) throw erro('Escreva o texto', { texto: 'Escreva o texto' });
  return alterar(estado, (e) => {
    e.boletim.publicado = { titulo, texto, em: agora.toISOString(), por: PAPEIS[papel].assinatura };
  });
}

/* ---------- Dados de exemplo ---------- */

function diaUtilAnterior(hoje, n) {
  let dia = hoje;
  for (let faltam = n; faltam > 0;) {
    dia = somarDias(dia, -1);
    if (!eDiaDeDescanso(dia)) faltam -= 1;
  }
  return dia;
}

export function proximoDia(hoje, semana) {
  return somarDias(hoje, ((semana - diaDaSemana(hoje) + 6) % 7) + 1);
}

export function estadoInicial(agora) {
  const hoje = hojeEmLisboa(agora);
  const semEspeciais = { especiais: [] };
  let domingo = proximoDia(hoje, 0);
  while (diaPorConfirmar(semEspeciais, domingo)) domingo = somarDias(domingo, 7);
  let dataEspecial = proximoDia(somarDias(hoje, 7), 3);
  while (diaPorConfirmar(semEspeciais, dataEspecial)) dataEspecial = somarDias(dataEspecial, 7);
  const missa = { data: domingo, hora: '11h30', local: IGREJA };
  const exemplos = [
    { diasUteis: 8, tipo: 'batizado', origem: 'site', consentimentoRgpd: true, estado: 'analise', responsavel: 'Ana (Exemplo)', nome: 'Marta e Tiago (Exemplo)', contacto: '000 000 001', pormenores: 'Gostávamos de batizar a nossa filha na primavera. Que documentos são precisos?', resposta: 'Bom dia. Enviámos a lista de documentos e propomos uma conversa no Cartório.' },
    { diasUteis: 7, tipo: 'catequese', origem: 'site', consentimentoRgpd: true, estado: 'concluido', responsavel: 'Rui (Exemplo)', nome: 'Encarregada de educação (Exemplo)', contacto: '000 000 002', pormenores: 'Inscrição no 3.º ano. Prefere o sábado de manhã.', resposta: 'Inscrição feita. Até sábado!' },
    { diasUteis: 6, tipo: 'missa', origem: 'telefone', estado: 'confirmado', responsavel: 'Ana (Exemplo)', nome: 'Helena (Exemplo)', contacto: '000 000 003', pormenores: '', tipoIntencao: 'Sufrágio', intencao: 'Por António e Maria (Exemplo)', ...missa, resposta: 'A sua intenção está confirmada.' },
    { diasUteis: 5, tipo: 'certidao', origem: 'site', consentimentoRgpd: true, estado: 'novo', responsavel: '', nome: 'Pedro (Exemplo)', contacto: '000 000 004', pormenores: 'Certidão de Batismo, para casamento. Batizado por volta de 1994.' },
    { diasUteis: 2, tipo: 'casamento', origem: 'balcao', estado: 'analise', responsavel: 'Pároco', nome: 'Inês e Duarte (Exemplo)', contacto: '000 000 005', pormenores: 'Querem casar no próximo verão e perguntam pela preparação.' },
    { diasUteis: 1, tipo: 'missa', origem: 'site', consentimentoRgpd: true, estado: 'novo', responsavel: '', nome: 'Família (Exemplo)', contacto: '000 000 006', pormenores: '', tipoIntencao: 'Ação de graças', intencao: 'Pelos 25 anos de casamento de Rosa e Luís (Exemplo)', ...missa },
    { diasUteis: 1, tipo: 'funeral', origem: 'telefone', estado: 'novo', responsavel: '', nome: 'Filha do falecido (Exemplo)', contacto: '000 000 007', pormenores: 'A família pede para falar com o pároco e combinar a celebração.' }
  ];
  return {
    versao: 2,
    pedidos: exemplos.map(({ diasUteis, resposta, ...dados }, i) => {
      const dia = diaUtilAnterior(hoje, diasUteis);
      const criadoEm = `${dia}T10:${String(10 + i)}:00.000Z`;
      const historico = [{ em: criadoEm, autor: dados.origem === 'site' ? 'Site' : PAPEIS.secretariado.assinatura, tipo: 'registo', texto: `Pedido recebido (${ORIGENS[dados.origem]})` }];
      if (resposta) historico.push({ em: `${dia}T16:${String(10 + i)}:00.000Z`, autor: PAPEIS.secretariado.assinatura, tipo: 'resposta', texto: resposta });
      return { id: `PED-${hoje.slice(0, 4)}-${String(i + 1).padStart(3, '0')}`, ...dados, criadoEm, historico };
    }),
    semanal: structuredClone(SEMANAL),
    capelaSem: [],
    aviso: { ativo: false, texto: '' },
    movimentos: structuredClone(MOVIMENTOS),
    movimentosEdicao: MOVIMENTOS_EDICAO,
    especiais: [{ data: dataEspecial, nome: 'Dia festivo (Exemplo)', missas: ['12h00'], lausperene: '', cartorioFechado: true }],
    boletim: {
      delegadoAte: '',
      rascunho: { titulo: 'Boletim da semana (Exemplo)', texto: 'Texto de exemplo para experimentar a publicação.' },
      publicado: null
    },
    reencaminhamento: { modoEmail: 'resumo_estruturado' },
    emailsSimulados: []
  };
}

/* ---------- Armazenamento e Migração ---------- */

function eEstruturaBaseValida(e) {
  return Boolean(e) && typeof e === 'object'
    && Array.isArray(e.pedidos) && e.pedidos.every((p) => p && typeof p.id === 'string' && Array.isArray(p.historico))
    && [e.especiais, e.capelaSem, e.movimentos, e.semanal?.missas, e.semanal?.lausperene, e.semanal?.capela, e.semanal?.primeiroSabado].every(Array.isArray)
    && e.semanal.missas.length === 7 && e.semanal.missas.every(Array.isArray)
    && e.semanal.lausperene.length === 7
    && typeof e.semanal.cartorio === 'string'
    && e.movimentos.every((mov) => mov && typeof mov.id === 'string')
    && Boolean(e.aviso) && Boolean(e.boletim?.rascunho);
}

function eEstadoValidoV1(e) {
  return eEstruturaBaseValida(e) && e.versao === 1;
}

function eEstadoValidoV2(e) {
  return eEstruturaBaseValida(e) && e.versao === 2
    && Boolean(e.reencaminhamento) && Object.hasOwn(MODOS_EMAIL, e.reencaminhamento.modoEmail)
    && Array.isArray(e.emailsSimulados);
}

/* Edição da lista de movimentos. A 2 (dezembro de 2026) trouxe os movimentos reais no lugar dos exemplos;
   a 3 (janeiro de 2027) trouxe os grupos e os nomes do organograma da paróquia. */
const MOVIMENTOS_EDICAO = 3;
/* Os exemplos tal como vinham no site: um que já não esteja assim foi escrito pelo Cartório e nunca se tira */
const EXEMPLOS_RETIRADOS = {
  'coro-paroquial': { nome: 'Coro Paroquial', resumo: 'Animação litúrgica e canto nas celebrações dominicais e solenidades (exemplo a confirmar).', categoria: 'Liturgia', exemplo: true, email: '' },
  'grupo-de-jovens': { nome: 'Grupo de Jovens', resumo: 'Encontros de partilha, oração e serviço para jovens da paróquia (exemplo a confirmar).', categoria: 'Juventude e Escutismo', exemplo: true, email: '' },
  'ministros-comunhao': { nome: 'Ministros Extraordinários da Comunhão', resumo: 'Apoio na distribuição da Comunhão na igreja e visita a doentes (exemplo a confirmar).', categoria: 'Liturgia', exemplo: true, email: '' },
  'pastoral-familiar': { nome: 'Pastoral Familiar', resumo: 'Acompanhamento de casais, preparação para o Matrimónio e vida em família (exemplo a confirmar).', categoria: 'Formação e Comunidade', exemplo: true, email: '' }
};
const eExemploIntacto = (mov) => Object.hasOwn(EXEMPLOS_RETIRADOS, mov.id)
  && Object.entries(EXEMPLOS_RETIRADOS[mov.id]).every(([campo, valor]) => mov[campo] === valor);
/* Textos do site que entretanto mudaram: só se trocam onde ainda estão como vinham */
const TEXTOS_ANTERIORES = {
  'ministros-da-palavra': { nome: 'Ministros da Palavra', resumo: 'Proclamação da Palavra nas celebrações litúrgicas.' },
  'conferencia-vicentina': { nome: 'Conferência Vicentina' },
  areias: { nome: 'Areias', resumo: 'Núcleo das Areias (descrição a completar pelo núcleo).' },
  'grupos-biblicos': { resumo: 'Leitura e partilha da Bíblia em pequenos grupos (Exemplo).' }
};

/* Quem já abriu o site tem uma lista antiga guardada: junta-lhe os grupos novos e tira os exemplos em que ninguém tocou,
   sem mexer no que o Cartório escreveu nem nos grupos a que alguém já fez um pedido.
   O Grupo de Jovens era um exemplo e afinal existe: se ninguém lhe tocou, recebe o texto de agora. */
function atualizarMovimentos(estado) {
  if (estado.movimentosEdicao >= MOVIMENTOS_EDICAO) return estado;
  const guardados = new Map(estado.movimentos.filter((mov) => !eExemploIntacto(mov)).map((mov) => [mov.id, mov]));
  const comPedido = new Set(estado.pedidos.map((p) => p.movimentoId));
  const oficiais = MOVIMENTOS.map((mov) => {
    const guardado = guardados.get(mov.id);
    if (!guardado) return structuredClone(mov);
    const textos = Object.entries(TEXTOS_ANTERIORES[mov.id] ?? {})
      .filter(([campo, texto]) => guardado[campo] === texto)
      .map(([campo]) => [campo, mov[campo]]);
    return { ...guardado, ...Object.fromEntries(textos) };
  });
  const outros = estado.movimentos.filter((mov) => !MOVIMENTOS_POR_ID.has(mov.id)
    && !(eExemploIntacto(mov) && !comPedido.has(mov.id)));
  return { ...estado, movimentos: [...oficiais, ...outros], movimentosEdicao: MOVIMENTOS_EDICAO };
}

const MOVIMENTOS_POR_ID = new Map(MOVIMENTOS.map((mov) => [mov.id, mov]));

/* Migra de forma pura um estado versao: 1 válido para versao: 2 */
export function migrarEstado(estado) {
  if (eEstadoValidoV2(estado)) return structuredClone(estado);
  if (!eEstadoValidoV1(estado)) return null;
  const migrado = structuredClone(estado);
  migrado.versao = 2;
  const modoAtual = Object.hasOwn(MODOS_EMAIL, migrado.reencaminhamento?.modoEmail)
    ? migrado.reencaminhamento.modoEmail
    : 'resumo_estruturado';
  migrado.reencaminhamento = { modoEmail: modoAtual };
  migrado.emailsSimulados = Array.isArray(migrado.emailsSimulados) ? migrado.emailsSimulados : [];
  migrado.movimentos = migrado.movimentos.map((mov) => {
    const ref = MOVIMENTOS_POR_ID.get(mov.id);
    const categoria = CATEGORIAS_MOVIMENTOS.includes(mov.categoria)
      ? mov.categoria
      : (ref?.categoria ?? CATEGORIAS_MOVIMENTOS[3]);
    return {
      ...mov,
      categoria,
      exemplo: typeof mov.exemplo === 'boolean' ? mov.exemplo : Boolean(ref?.exemplo),
      email: mov.email !== undefined ? limpo(mov.email) : (ref?.email ?? '')
    };
  });
  return migrado;
}

/* Guarda no navegador; se este bloquear, continua a funcionar em memória.
   guardar() devolve true só quando ficou mesmo no navegador, à vista das outras páginas. */
export function criarArmazem(armazenamento, agora) {
  let memoria = null;
  const guardar = (estado) => {
    memoria = estado;
    try {
      armazenamento.setItem(CHAVE, JSON.stringify(estado));
      memoria = null;
      return true;
    } catch {
      return false; /* fica em memória */
    }
  };
  const ler = () => {
    if (memoria) return memoria;
    try {
      const guardado = JSON.parse(armazenamento.getItem(CHAVE));
      if (eEstadoValidoV2(guardado)) return atualizarMovimentos(guardado);
      if (eEstadoValidoV1(guardado)) return atualizarMovimentos(migrarEstado(guardado));
    } catch { /* dados ilegíveis ou bloqueados: recomeça com os exemplos */ }
    return estadoInicial(agora());
  };
  return {
    ler,
    guardar,
    repor() {
      guardar(estadoInicial(agora()));
      return ler();
    }
  };
}
