/* Adaptador de transporte para submissão e reencaminhamento de pedidos.
   Não acede ao DOM nem guarda segredos no navegador. */
import { criarArmazem, reencaminharPedido, registarPedido } from './motor-paroquia.js';

export const MAX_EMAILS_SIMULADOS = 30;
const MODOS_VALIDOS = new Set(['demo', 'producao']);

function validarEndpoint(endpoint) {
  const destino = String(endpoint ?? '').trim();
  if (!destino) {
    throw new Error('Endereço de envio em produção não configurado.');
  }
  const eRelativo = destino.startsWith('/') && !destino.startsWith('//');
  /* Os pedidos levam nomes e dados religiosos (RGPD art. 9.º): nunca sem cifra */
  const eHttps = /^https:\/\/[^\s]+$/i.test(destino);
  if (!eRelativo && !eHttps) {
    throw new Error('Endereço de envio em produção inválido. Utilize um caminho relativo (/api/pedidos) ou um endereço https://.');
  }
  return destino;
}

function criarRegistoSimulado(pedido, email, instante) {
  return {
    idPedido: pedido.id,
    enviadoEm: instante.toISOString(),
    para: email.para,
    cc: email.cc,
    assunto: email.assunto,
    responderA: email.responderA,
    prioridade: email.prioridade,
    modo: email.modo,
    rotaLabel: email.rotaLabel,
    corpo: email.corpo
  };
}

export function criarTransporte({
  modo = 'demo',
  armazem,
  endpoint = '',
  fetchFn = globalThis.fetch,
  agora = () => new Date()
} = {}) {
  if (!MODOS_VALIDOS.has(modo)) {
    throw new Error('Modo de transporte inválido. Utilize «demo» ou «producao».');
  }

  const armazemEfetivo = armazem ?? criarArmazem(null, agora);
  const invocarFetch = fetchFn === globalThis.fetch && typeof globalThis.fetch === 'function'
    ? (...args) => globalThis.fetch(...args)
    : fetchFn;

  async function submeterPedido(dados, papel = 'secretariado') {
    if (String(dados?.website ?? '').trim() !== '') {
      return {
        bloqueado: true,
        pedido: null,
        email: null,
        entregueVia: 'honeypot'
      };
    }

    const { website: _honeypot, ...dadosLimpos } = dados ?? {};

    if (modo === 'demo') {
      const instante = agora();
      const estadoAtual = armazemEfetivo.ler();
      const proximoEstado = registarPedido(estadoAtual, dadosLimpos, papel, instante);
      const pedido = proximoEstado.pedidos.at(-1);
      const email = reencaminharPedido(proximoEstado, pedido);
      const anteriores = Array.isArray(proximoEstado.emailsSimulados) ? proximoEstado.emailsSimulados : [];
      const registo = criarRegistoSimulado(pedido, email, instante);
      const estadoComEmail = {
        ...proximoEstado,
        emailsSimulados: [registo, ...anteriores].slice(0, MAX_EMAILS_SIMULADOS)
      };
      const guardado = armazemEfetivo.guardar(estadoComEmail);
      return {
        bloqueado: false,
        pedido: structuredClone(pedido),
        email: structuredClone(email),
        guardado,
        entregueVia: 'demo'
      };
    }

    const urlDestino = validarEndpoint(endpoint);
    if (typeof invocarFetch !== 'function') {
      throw new Error('Cliente HTTP indisponível neste ambiente.');
    }

    const instante = agora();
    const estadoAtual = armazemEfetivo.ler();
    const proximoEstado = registarPedido(estadoAtual, dadosLimpos, papel, instante);
    const pedido = proximoEstado.pedidos.at(-1);
    const email = reencaminharPedido(proximoEstado, pedido);

    let resposta;
    try {
      resposta = await invocarFetch(urlDestino, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          pedido,
          reencaminhamento: email
        })
      });
    } catch (causa) {
      throw new Error(
        'Não foi possível contactar o serviço de envio da paróquia. Tente novamente ou ligue para o Cartório.',
        { cause: causa }
      );
    }

    if (!resposta || !resposta.ok) {
      const codigo = resposta?.status;
      if (codigo === 429) {
        throw new Error('Demasiados pedidos num curto espaço de tempo. Aguarde alguns minutos e tente novamente.');
      }
      const sufixo = Number.isInteger(codigo) ? ` (erro ${codigo})` : '';
      throw new Error(`Não foi possível enviar o pedido neste momento${sufixo}. Tente novamente ou contacte o Cartório.`);
    }

    return {
      bloqueado: false,
      pedido: structuredClone(pedido),
      email: structuredClone(email),
      entregueVia: 'http'
    };
  }

  function listarEmailsSimulados() {
    const lista = armazemEfetivo.ler()?.emailsSimulados;
    return Array.isArray(lista) ? lista.map((item) => ({ ...item })) : [];
  }

  return {
    modo,
    submeterPedido,
    listarEmailsSimulados
  };
}
