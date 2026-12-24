/* Textos dos horários em português, iguais no índice e nas 5 propostas.
   Funções puras: recebem o estado do motor e devolvem texto, sem tocar na página. */
import { diaPorConfirmar, missasDoDia, proximoDia, somarDias } from './motor-paroquia.js';
import { CAPELA } from './paroquia-data.js';

const DIAS_CURTOS = ['dom.', '2.ª', '3.ª', '4.ª', '5.ª', '6.ª', 'sáb.'];
const DIAS_ETIQUETAS = ['Domingo', '2.ª', '3.ª', '4.ª', '5.ª', '6.ª', 'Sábado'];
const ORDEM_SEMANA = [1, 2, 3, 4, 5, 6, 0];

const listFormat = new Intl.ListFormat('pt-PT');
const diaPorExtenso = new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

export const listar = (partes) => (partes.length ? listFormat.format(partes) : '');
export const diaSemanaIndice = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();
export const diaSemanaCurto = (iso) => DIAS_CURTOS[diaSemanaIndice(iso)];
export const diaTitulo = (iso) => diaPorExtenso.format(new Date(`${iso}T00:00:00Z`)).replace(/^./, (letra) => letra.toUpperCase());
export const dataCurta = (iso) => {
  const [, mes, dia] = iso.split('-');
  return `${dia}/${mes}`;
};

const HORARIO_A_CONFIRMAR = 'Horário a confirmar com a paróquia';

/* Um dia por confirmar. semMissa: a celebração própria de um dia em que não há Missa (Sexta-feira Santa) */
export const textoPorConfirmar = (semMissa) => (semMissa
  ? `Não há Missa. ${semMissa} a confirmar com a paróquia`
  : HORARIO_A_CONFIRMAR);

/* curto: sem o nome do dia especial, para sítios pequenos como o azulejo das Missas */
export function formatarProximaMissa(prox, { curto = false } = {}) {
  if (!prox) return 'Sem Missa prevista nos próximos dias';
  const prefixo = prox.hoje
    ? 'Hoje'
    : (prox.amanha ? 'Amanhã' : `${diaSemanaCurto(prox.data)} ${dataCurta(prox.data)}`);
  if (prox.porConfirmar) return `${prefixo}${curto ? '' : `, ${prox.porConfirmar}`}: horário a confirmar`;
  const sufixo = prox.especial && !curto ? ` (${prox.especial})` : '';
  return `${prefixo} às ${prox.hora}${sufixo}`;
}

/* Missa na Capela do Livramento no domingo mais próximo (hoje, se for domingo).
   É de 15 em 15 dias e falta saber em que domingos: até haver calendário confirmado pelo Cartório,
   só se dá uma data para dizer que não há Missa, nunca para prometer que há. */
export function estadoCapelaDomingo(estado, hoje) {
  const domingo = proximoDia(somarDias(hoje, -1), 0);
  const porConfirmar = diaPorConfirmar(estado, domingo) && !estado.capelaSem.includes(domingo) && estado.semanal.capela.length > 0;
  const missaCapela = porConfirmar
    ? { hora: estado.semanal.capela[0] }
    : missasDoDia(estado, domingo).find((m) => m.local === CAPELA);
  if (missaCapela) {
    return {
      rotuloDia: '',
      resumoCurto: `Dom. às ${missaCapela.hora}, de 15 em 15 dias`,
      estadoTexto: `Domingo às ${missaCapela.hora}`,
      detalhe: 'De 15 em 15 dias. Antes de ir, confirme no Cartório se há Missa.',
      etiqueta: 'A confirmar no Cartório'
    };
  }

  const especial = estado.especiais.find((e) => e.data === domingo);
  const eHoje = domingo === hoje;
  const rotuloDia = eHoje ? 'Hoje (domingo)' : diaTitulo(domingo);
  const etiqueta = 'Domingo sem Missa na Capela';
  if (especial) {
    return {
      rotuloDia,
      resumoCurto: `Horário especial em ${dataCurta(domingo)} (${especial.nome})`,
      estadoTexto: 'Sem Missa habitual neste domingo',
      detalhe: `${rotuloDia}: vigora o horário especial «${especial.nome}».`,
      etiqueta
    };
  }

  return {
    rotuloDia,
    resumoCurto: eHoje
      ? 'Sem Missa hoje (quinzenal)'
      : `Sem Missa em dom. ${dataCurta(domingo)} (quinzenal)`,
    estadoTexto: 'Sem Missa neste domingo',
    detalhe: `${rotuloDia} — celebração de 15 em 15 dias (confirmar próximo domingo no Cartório).`,
    etiqueta
  };
}

/* Horário semanal das Missas na Igreja Paroquial em linhas { etiqueta, valor }, com os dias iguais juntos como no cartaz */
export function linhasMissas({ missas, primeiroSabado = [] }) {
  const horasDe = (indice) => listar(missas[indice] ?? []) || 'Sem Missa habitual';
  const grupos = [];
  [1, 2, 3, 4, 5].forEach((indice) => {
    const valor = horasDe(indice);
    const existente = grupos.find((g) => g.valor === valor);
    if (existente) existente.dias.push(DIAS_ETIQUETAS[indice]);
    else grupos.push({ dias: [DIAS_ETIQUETAS[indice]], valor });
  });
  const notaSabado = primeiroSabado.length ? ` (no 1.º sábado do mês, também ${listar(primeiroSabado)})` : '';
  return [
    ...grupos.map((g) => ({ etiqueta: listar(g.dias), valor: g.valor })),
    { etiqueta: 'Sábado', valor: horasDe(6) + notaSabado },
    { etiqueta: 'Domingo', valor: horasDe(0) }
  ];
}

export function linhasCapela({ capela = [] }) {
  return [{ etiqueta: CAPELA, valor: capela.length ? `domingo às ${listar(capela)} (de 15 em 15 dias)` : 'Sem Missa habitual' }];
}

/* Horário semanal do Lausperene em linhas { etiqueta, valor }, com os dias seguidos juntos */
export function linhasLausperene({ lausperene }) {
  const grupos = [];
  ORDEM_SEMANA.forEach((indice) => {
    const valor = lausperene[indice] || 'Não há';
    const anterior = grupos.at(-1);
    if (anterior?.valor === valor) anterior.indices.push(indice);
    else grupos.push({ indices: [indice], valor });
  });
  return grupos.map(({ indices, valor }) => {
    const nomes = indices.map((i) => DIAS_ETIQUETAS[i]);
    const seguidos = nomes.length >= 3 && indices.every((val, i) => i === 0 || val === indices[i - 1] + 1);
    return { etiqueta: seguidos ? `${nomes[0]} a ${nomes.at(-1)}` : listar(nomes), valor };
  });
}
