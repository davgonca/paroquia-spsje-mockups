/* Perguntas frequentes e lista «Por fazer» da proposta 5, «Painel de Azulejos».
   As respostas só dizem o que já está confirmado em paroquia-data.js e no horário vivo;
   no resto dizem «a confirmar com a paróquia» e nunca adivinham. */
import { linhasCapela, linhasMissas } from './horarios-texto.js';
import { CAPELA, CONTACTOS, LIGACOES_MAPA } from './paroquia-data.js';

const LIGAR = { texto: `Ligar: ${CONTACTOS.telefone}`, href: CONTACTOS.telefoneHref };
const SACRAMENTOS = { texto: 'Ver os passos e os documentos', sala: 'sacramentos' };

/* Cada ação leva a uma sala da proposta (sala), abre o formulário já no tipo certo (pedido) ou é uma ligação (href) */
export function perguntasFrequentes({ semanal }) {
  const atendimento = `O Cartório atende de 2.ª a 6.ª feira, ${semanal.cartorio}.`;
  return [
    {
      id: 'missas',
      pergunta: 'A que horas há Missa?',
      resposta: [
        ...linhasMissas(semanal).map((l) => `${l.etiqueta}: ${l.valor}.`),
        /* Falta saber em que domingos há Missa na Capela: a hora nunca vai sem este aviso */
        ...linhasCapela(semanal).map((l) => `${l.etiqueta}: ${l.valor}.${semanal.capela.length ? ' Antes de ir, confirme no Cartório se há Missa.' : ''}`),
        'No Natal, no Ano Novo, na Páscoa e noutros dias de festa o horário pode mudar. Veja sempre a página das Missas antes de sair de casa.'
      ],
      acoes: [{ texto: 'Ver Missas e horários', sala: 'missas' }]
    },
    {
      id: 'chegar',
      pergunta: 'Onde fica a igreja e como chego?',
      resposta: [
        `Igreja Paroquial: ${CONTACTOS.moradaIgreja}.`,
        `${CAPELA}: ${CONTACTOS.moradaCapela}.`,
        'Estacionamento, rampa e lugares para cadeira de rodas: a confirmar com a paróquia. Se precisar de ajuda para entrar, ligue antes de vir.'
      ],
      acoes: [
        { texto: 'Mapa da igreja', href: LIGACOES_MAPA.igreja, fora: true },
        { texto: 'Mapa da Capela', href: LIGACOES_MAPA.capela, fora: true },
        LIGAR
      ]
    },
    {
      id: 'confissoes',
      pergunta: 'Quando me posso confessar?',
      resposta: [
        'Pode combinar com o pároco antes ou depois das celebrações, ou marcar através do Cartório.',
        'Os dias e as horas certas das confissões estão a confirmar com a paróquia.'
      ],
      acoes: [LIGAR]
    },
    {
      id: 'intencao',
      pergunta: 'Como marco uma intenção de Missa?',
      resposta: [
        'Escolha a data e a hora e escreva por quem quer que se reze. O Cartório recebe o pedido e responde-lhe.',
        'A oferta habitual por uma intenção está a confirmar com o Cartório.'
      ],
      acoes: [{ texto: 'Pedir uma intenção', pedido: 'missa' }]
    },
    {
      id: 'batismo',
      pergunta: 'Como batizo o meu filho?',
      resposta: [
        'Fale connosco 1 a 2 meses antes. Primeiro vê-se a data, depois há uma conversa de preparação com os pais e os padrinhos.',
        'Os documentos entregam-se em mão, no Cartório: não envie cópias pelo site.',
        'O prazo exato e as datas estão a confirmar com o Cartório.'
      ],
      acoes: [{ texto: 'Pedir o Batismo', pedido: 'batizado' }, SACRAMENTOS]
    },
    {
      id: 'catequese',
      pergunta: 'Como o inscrevo na catequese?',
      resposta: [
        'A catequese vai do 1.º ao 10.º ano. As inscrições são em setembro e outubro e, quando é preciso, também se entra a meio do ano.',
        'O dia e a hora de cada grupo estão a confirmar com a paróquia.'
      ],
      acoes: [{ texto: 'Pedir a inscrição', pedido: 'catequese' }, SACRAMENTOS]
    },
    {
      id: 'casamento',
      pergunta: 'Queremos casar pela Igreja: quando começamos?',
      resposta: [
        'Cerca de 6 meses antes, para haver tempo para o processo e para a preparação dos noivos.',
        'O prazo exato e as datas livres estão a confirmar com o Cartório. Fale connosco antes de marcar a festa.'
      ],
      acoes: [{ texto: 'Pedir o Matrimónio', pedido: 'casamento' }, SACRAMENTOS]
    },
    {
      id: 'falecimento',
      pergunta: 'Morreu alguém da família: o que faço?',
      resposta: [
        'Sentimos muito a sua perda. Ligue para a paróquia, sem preencher nada, e combinamos consigo a celebração.',
        atendimento,
        'O contacto fora deste horário está a confirmar com a paróquia.'
      ],
      acoes: [LIGAR, { texto: 'Estamos aqui', sala: 'acolher' }]
    },
    {
      id: 'doentes',
      pergunta: 'Como peço a Unção ou uma visita para um doente?',
      resposta: [
        'Ligue para o Cartório. Basta o nome, um telefone e o local: casa, lar ou hospital. Não precisa de contar a doença, e por isso não há formulário.',
        atendimento,
        'A Comunhão levada a casa e o contacto fora deste horário estão a confirmar com a paróquia.'
      ],
      acoes: [LIGAR]
    },
    {
      id: 'donativo',
      pergunta: 'Como faço um donativo?',
      resposta: [
        `Por MB WAY, para o número ${CONTACTOS.mbway.replaceAll(' ', '\u00A0')}. Qualquer valor ajuda.`,
        'O IBAN e o recibo de donativo estão a confirmar com a paróquia.'
      ],
      acoes: [{ texto: 'Ver como ajudar', sala: 'ajudar' }]
    }
  ];
}

/* O que falta confirmar para o site ser oficial. É uma lista de trabalho: sai quando o site for publicado a sério */
export const POR_FAZER = [
  { titulo: 'Missas de 31 de dezembro e 1 de janeiro', texto: 'As horas na igreja e na Capela.', quem: 'Pároco e Cartório' },
  { titulo: 'Confissões', texto: 'Os dias e as horas certas.', quem: 'Pároco' },
  { titulo: 'Urgências', texto: 'A quem ligar fora do horário do Cartório, por um doente grave ou um falecimento.', quem: 'Pároco' },
  { titulo: 'Estacionamento e rampa', texto: 'Onde deixar o carro, por onde entra uma cadeira de rodas e onde fica durante a Missa.', quem: 'Cartório' },
  { titulo: 'Quem somos', texto: 'O pároco, a equipa e a história da paróquia.', quem: 'Pároco' },
  { titulo: 'O que faz cada grupo', texto: 'A descrição, o dia e o lugar de encontro, pelas palavras do próprio grupo.', quem: 'Responsável de cada grupo' },
  { titulo: 'História dos azulejos', texto: 'Quem pintou o painel da igreja, quando, e o que conta.', quem: 'Pároco' },
  { titulo: 'Comunhão a doentes em casa', texto: 'Como se pede e quem a leva.', quem: 'Pároco e Ministros Extraordinários da Comunhão' },
  { titulo: 'Horários da catequese', texto: 'O dia, a hora e a sala de cada ano.', quem: 'Catequese' },
  { titulo: 'Proteção de menores', texto: 'As regras da paróquia e a quem falar.', quem: 'Pároco' },
  { titulo: 'Avisos', texto: 'Se há uma lista de email ou um grupo para receber os avisos da semana.', quem: 'Cartório' },
  { titulo: 'Donativos', texto: 'O IBAN, os recibos e a oferta habitual por uma intenção de Missa.', quem: 'Cartório' },
  { titulo: 'Página em inglês', texto: 'Se faz falta para quem vem de fora, e quem revê a tradução.', quem: 'Pároco e Cartório' }
];
