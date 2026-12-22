/* Dados oficiais da paróquia (cartaz) usados pelas maquetes. */

export const IGREJA = 'Igreja Paroquial';
export const CAPELA = 'Capela de N.ª Sr.ª do Livramento';

/* Listas por dia da semana: 0 = domingo … 6 = sábado */
export const SEMANAL = {
  missas: [
    ['10h00', '11h30', '19h00'],
    ['19h00'],
    ['19h00'],
    ['10h00', '19h00'],
    ['19h00'],
    ['10h00', '19h00'],
    ['19h00']
  ],
  primeiroSabado: ['10h00'],
  capela: ['10h30'],
  lausperene: [
    '17h00–18h45',
    '10h00–13h00 e 17h00–18h45',
    '10h40–18h45',
    '10h40–18h45',
    '10h40–18h45',
    '17h00–18h45',
    '17h00–18h45'
  ],
  cartorio: '10h00–12h00 e 16h00–18h00'
};

export const EMAIL_CARTORIO = 'cartorio@paroquiaspedroesjoao.pt';

export const MOVIMENTOS = [
  { id: 'agrupamento-1246', nome: 'Agrupamento 1246', resumo: 'Educação pelo escutismo dos 6 aos 22 anos.' },
  { id: 'fna', nome: 'FNA', resumo: 'Fraternidade de Nuno Álvares: serviço e fraternidade.' },
  { id: 'mar-solidario', nome: 'Mar Solidário', resumo: 'Apoio próximo e solidariedade ativa na comunidade.' },
  { id: 'conferencia-vicentina', nome: 'Conferência Vicentina', resumo: 'Acompanhamento de famílias carenciadas da paróquia.' },
  { id: 'ministros-da-palavra', nome: 'Ministros da Palavra', resumo: 'Proclamação da Palavra nas celebrações litúrgicas.' },
  { id: 'acolitos', nome: 'Acólitos', resumo: 'Serviço ao altar nas Eucaristias e solenidades.' },
  { id: 'areias', nome: 'Areias', resumo: 'Núcleo das Areias (descrição a completar pelo grupo).' },
  { id: 'catequese', nome: 'Catequese Paroquial', resumo: 'Acompanhamento de crianças e jovens na fé.' }
];
