/* Regras do Painel do Cartório. Não toca na página: cada operação recebe um
   estado e devolve outro, sem alterar o anterior. */
import { CAPELA, EMAIL_CARTORIO, IGREJA, MOVIMENTOS, SEMANAL } from './paroquia-data.js';

export const CHAVE = 'paroquia_spsje_demo_v1';
export const DIAS_SEM_RESPOSTA = 3;
export const DIAS_DESTAQUE = 15;

export const TIPOS = {
  missa: 'Missa',
  batizado: 'Batizado',
  casamento: 'Casamento',
  catequese: 'Catequese',
  certidao: 'Certidão',
  funeral: 'Funeral'
};
export const ESTADOS = { novo: 'Novo', analise: 'Em análise', confirmado: 'Confirmado', concluido: 'Concluído' };
export const ORIGENS = { site: 'Site', telefone: 'Telefone', balcao: 'Balcão' };
export const INTENCOES = ['Sufrágio', 'Ação de graças', 'Intenção particular'];
export const EQUIPA = ['Ana (Exemplo)', 'Rui (Exemplo)', 'Pároco'];
export const PAPEIS = {
  secretariado: { nome: 'Secretariado', pessoa: 'Ana (Exemplo)', assinatura: 'Cartório Paroquial' },
  paroco: { nome: 'Pároco / Coordenação', pessoa: 'Pároco', assinatura: 'Pároco / Coordenação' }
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
const eData = (texto) => /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(Date.parse(texto));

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
const eFimDeSemana = (dia) => [0, 6].includes(diaDaSemana(dia));

/* ---------- Horários ---------- */

const minutos = (hora) => {
  const [h, m] = hora.split('h').map(Number);
  return h * 60 + m;
};

/* «09h30» e «9H30» passam a «9h30»; o que não for uma hora dá null */
function lerHora(texto) {
  const [, h, m] = limpo(texto).match(/^(\d{1,2})h(\d{2})$/i) ?? [];
  return h === undefined || Number(h) > 23 || Number(m) > 59 ? null : `${Number(h)}h${m}`;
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

const especialDe = (estado, dia) => estado.especiais.find((e) => e.data === dia);

export function missasDoDia(estado, dia) {
  const especial = especialDe(estado, dia);
  if (especial) return especial.missas.map((hora) => ({ hora, local: IGREJA }));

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
  const fechado = eFimDeSemana(dia) || Boolean(especial?.cartorioFechado);
  return {
    especial: especial?.nome ?? '',
    missas: missasDoDia(estado, dia),
    lausperene: especial ? especial.lausperene : estado.semanal.lausperene[diaDaSemana(dia)],
    cartorio: fechado ? 'Fechado' : estado.semanal.cartorio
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

export function especiaisEmDestaque(estado, hoje) {
  const limite = somarDias(hoje, DIAS_DESTAQUE);
  return estado.especiais.filter((e) => e.data >= hoje && e.data <= limite);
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

export const eUrgente = (pedido) => pedido.tipo === 'funeral' && pedido.estado !== 'concluido';

/* Funerais primeiro, depois quem espera resposta; em cada grupo, do mais antigo para o mais recente */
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
  const usados = pedidos.filter((p) => p.id.startsWith(prefixo)).map((p) => Number(p.id.slice(prefixo.length)));
  return prefixo + String(Math.max(0, ...usados) + 1).padStart(3, '0');
}

function validarMissa(estado, { data, hora, local }, agora) {
  if (!eData(limpo(data)) || data < hojeEmLisboa(agora)) return { data: 'Escolha uma data a partir de hoje' };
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
  if (!Object.hasOwn(ORIGENS, dados.origem)) campos.origem = 'Escolha como chegou o pedido';
  if (!limpo(dados.nome)) campos.nome = 'Escreva o nome de quem pede';
  if (!limpo(dados.contacto)) campos.contacto = 'Escreva um telefone ou email';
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
      autor: dados.origem === 'site' ? 'Site' : PAPEIS[papel].assinatura,
      tipo: 'registo',
      texto: `Pedido recebido (${ORIGENS[dados.origem]})`
    }]
  };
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

/* ---------- Aviso ao Cartório ---------- */

/* O email só diz que chegou um pedido: nomes, contactos e intenções ficam no painel */
export function emailDeAviso(pedido) {
  return {
    para: EMAIL_CARTORIO,
    assunto: `Novo pedido ${pedido.id}`,
    texto: `Chegou um novo pedido: ${TIPOS[pedido.tipo]}. Abra o Painel do Cartório para o ver e responder.`
  };
}

export const PEDIDO_DO_SITE = {
  tipo: 'batizado',
  origem: 'site',
  nome: 'Sofia (Exemplo)',
  contacto: '000 000 008',
  pormenores: 'Gostava de batizar o meu filho em maio. Como devo começar?'
};

/* ---------- Aviso e movimentos do site ---------- */

export function guardarAviso(estado, { ativo, texto }) {
  if (ativo && !limpo(texto)) throw erro('Escreva o texto do aviso', { texto: 'Escreva o texto do aviso' });
  return alterar(estado, (e) => { e.aviso = { ativo: Boolean(ativo), texto: limpo(texto) }; });
}

export function guardarMovimento(estado, dados) {
  const nome = limpo(dados.nome);
  const resumo = limpo(dados.resumo);
  const campos = { ...(!nome && { nome: 'Escreva o nome' }), ...(!resumo && { resumo: 'Escreva o resumo' }) };
  if (Object.keys(campos).length) throw erro('Falta preencher alguns campos', campos);
  return alterar(estado, (e) => {
    const existente = e.movimentos.find((x) => x.id === dados.id);
    if (existente) Object.assign(existente, { nome, resumo });
    else e.movimentos.push({ id: `movimento-${e.movimentos.length + 1}`, nome, resumo });
  });
}

/* ---------- Boletim ---------- */

const soParoco = (papel) => {
  if (papel !== 'paroco') throw erro('Só o pároco pode fazer isto');
};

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
    if (!eFimDeSemana(dia)) faltam -= 1;
  }
  return dia;
}

export function proximoDia(hoje, semana) {
  return somarDias(hoje, ((semana - diaDaSemana(hoje) + 6) % 7) + 1);
}

export function estadoInicial(agora) {
  const hoje = hojeEmLisboa(agora);
  const domingo = proximoDia(hoje, 0);
  const missa = { data: domingo, hora: '11h30', local: IGREJA };
  const exemplos = [
    { diasUteis: 8, tipo: 'batizado', origem: 'site', estado: 'analise', responsavel: 'Ana (Exemplo)', nome: 'Marta e Tiago (Exemplo)', contacto: '000 000 001', pormenores: 'Gostávamos de batizar a nossa filha na primavera. Que documentos são precisos?', resposta: 'Bom dia. Enviámos a lista de documentos e propomos uma conversa no Cartório.' },
    { diasUteis: 7, tipo: 'catequese', origem: 'site', estado: 'concluido', responsavel: 'Rui (Exemplo)', nome: 'Encarregada de educação (Exemplo)', contacto: '000 000 002', pormenores: 'Inscrição no 3.º ano. Prefere o sábado de manhã.', resposta: 'Inscrição feita. Até sábado!' },
    { diasUteis: 6, tipo: 'missa', origem: 'telefone', estado: 'confirmado', responsavel: 'Ana (Exemplo)', nome: 'Helena (Exemplo)', contacto: '000 000 003', pormenores: '', tipoIntencao: 'Sufrágio', intencao: 'Por António e Maria (Exemplo)', ...missa, resposta: 'A sua intenção está confirmada.' },
    { diasUteis: 5, tipo: 'certidao', origem: 'site', estado: 'novo', responsavel: '', nome: 'Pedro (Exemplo)', contacto: '000 000 004', pormenores: 'Certidão de Batismo, para casamento. Batizado por volta de 1994.' },
    { diasUteis: 2, tipo: 'casamento', origem: 'balcao', estado: 'analise', responsavel: 'Pároco', nome: 'Inês e Duarte (Exemplo)', contacto: '000 000 005', pormenores: 'Querem casar no próximo verão e perguntam pela preparação.' },
    { diasUteis: 1, tipo: 'missa', origem: 'site', estado: 'novo', responsavel: '', nome: 'Família (Exemplo)', contacto: '000 000 006', pormenores: '', tipoIntencao: 'Ação de graças', intencao: 'Pelos 25 anos de casamento de Rosa e Luís (Exemplo)', ...missa },
    { diasUteis: 1, tipo: 'funeral', origem: 'telefone', estado: 'novo', responsavel: '', nome: 'Filha do falecido (Exemplo)', contacto: '000 000 007', pormenores: 'A família pede para falar com o pároco e combinar a celebração.' }
  ];
  return {
    versao: 1,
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
    especiais: [{ data: proximoDia(somarDias(hoje, 7), 3), nome: 'Dia festivo (Exemplo)', missas: ['12h00'], lausperene: '', cartorioFechado: true }],
    boletim: {
      delegadoAte: '',
      rascunho: { titulo: 'Boletim da semana (Exemplo)', texto: 'Texto de exemplo para experimentar a publicação.' },
      publicado: null
    }
  };
}

/* ---------- Armazenamento ---------- */

function eEstadoValido(e) {
  return Boolean(e) && e.versao === 1
    && Array.isArray(e.pedidos) && e.pedidos.every((p) => p && typeof p.id === 'string' && Array.isArray(p.historico))
    && [e.especiais, e.capelaSem, e.movimentos, e.semanal?.missas].every(Array.isArray)
    && Boolean(e.aviso) && Boolean(e.boletim?.rascunho);
}

/* Guarda no navegador; se este bloquear, continua a funcionar em memória */
export function criarArmazem(armazenamento, agora) {
  let memoria = null;
  const guardar = (estado) => {
    memoria = estado;
    try {
      armazenamento.setItem(CHAVE, JSON.stringify(estado));
      memoria = null;
    } catch { /* fica em memória */ }
  };
  const ler = () => {
    if (memoria) return memoria;
    try {
      const guardado = JSON.parse(armazenamento.getItem(CHAVE));
      if (eEstadoValido(guardado)) return guardado;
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
