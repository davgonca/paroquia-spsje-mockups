/* Dados oficiais da paróquia (cartaz e especificação) usados pelas maquetes e pelo Painel do Cartório. */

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

/* Feriados nacionais obrigatórios (Código do Trabalho, art. 234.º), em que o Cartório está encerrado.
   Os fixos são mês-dia; os móveis contam-se em dias a partir da Páscoa: Sexta-feira Santa, Páscoa e Corpo de Deus. */
export const FERIADOS_FIXOS = ['01-01', '04-25', '05-01', '06-10', '08-15', '10-05', '11-01', '12-01', '12-08', '12-25'];
export const FERIADOS_MOVEIS = [-2, 0, 60];

/* Dias (mês-dia) com horário próprio, que muda de ano para ano: até o Cartório criar o horário especial,
   as páginas dizem que está por confirmar e nunca mostram as horas da semana. */
export const DIAS_POR_CONFIRMAR = {
  '12-24': 'Véspera de Natal',
  '12-25': 'Natal',
  '12-31': 'Véspera de Ano Novo',
  '01-01': 'Ano Novo'
};

/* Tríduo Pascal (dias relativos à Páscoa): celebrações próprias que variam de ano para ano.
   O terceiro valor é a celebração de um dia em que nunca há Missa. */
export const DIAS_MOVEIS_POR_CONFIRMAR = [
  [-3, 'Quinta-feira Santa'],
  [-2, 'Sexta-feira Santa', 'Celebração da Paixão'],
  [-1, 'Sábado Santo']
];

export const EMAIL_CARTORIO = 'cartorio@paroquiaspedroesjoao.pt';
export const EMAIL_GERAL = 'geral@paroquiaspedroesjoao.pt';

export const CONTACTOS = {
  paroquia: 'Paróquia de São Pedro e São João do Estoril',
  patriarcado: 'Patriarcado de Lisboa',
  vigararia: 'Vigararia de Cascais',
  paroco: 'Padre Paulo Jorge Ferregatão Neves Figueira',
  moradaIgreja: 'Praceta Padre João Cabeçadas, 60, 2765-486 Estoril',
  moradaCapela: 'Largo do Livramento, 2765-382 Estoril',
  telefone: '+351 21 466 1819',
  telefoneHref: 'tel:+351214661819',
  urgenciaForaDeHoras: 'Contacto a indicar pela paróquia',
  emailGeral: EMAIL_GERAL,
  emailCartorio: EMAIL_CARTORIO,
  facebook: 'https://www.facebook.com/spedrosjoao/',
  facebookHandle: '@spedrosjoao',
  mbway: '91 742 70 53',
  comunidades: [
    'São Pedro do Estoril',
    'São João do Estoril',
    'Areias',
    'Atibá',
    'Livramento',
    'Galiza'
  ],
  centroSocial: {
    nome: 'Centro Social Paroquial de S. Pedro e S. João do Estoril (CSPSPSJE)',
    sigla: 'CSPSPSJE',
    url: 'https://cspspsje.pt/inicio/',
    resumo: 'Creche, Pré-Escolar, Apoio Domiciliário, Centro de Dia e Espaço ConVida.'
  }
};

/* Abrem o Google Maps já com o caminho até lá. São ligações e não um mapa dentro da página,
   que enviava dados de quem visita para a Google e obrigava a pedir consentimento */
const caminhoAte = (morada) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(morada)}`;
export const LIGACOES_MAPA = {
  igreja: caminhoAte(CONTACTOS.moradaIgreja),
  capela: caminhoAte(CONTACTOS.moradaCapela)
};

export const SACRAMENTOS = [
  {
    id: 'batismo',
    nome: 'Batismo',
    tipoPedido: 'batizado',
    resumo: 'Porta de entrada na vida cristã e na comunidade paroquial. Inclui um breve encontro de preparação com os pais e padrinhos antes da celebração.',
    antecedencia: 'Recomendada com antecedência mínima de 1 a 2 meses (prazo exato a confirmar com o Cartório).',
    passos: [
      'Enviar o pedido inicial ou contactar o Cartório para verificar datas disponíveis.',
      'Entregar presencialmente a documentação necessária no Cartório Paroquial.',
      'Participar na conversa de preparação com pais e padrinhos.'
    ],
    documentos: [
      'Assento de nascimento da criança (apresentado presencialmente no Cartório).',
      'Comprovativo de idoneidade dos padrinhos (emitido pela paróquia de residência, quando aplicável).'
    ],
    notaRgpd: 'Por proteção de dados (RGPD), não envie fotografias nem cópias de Cartão de Cidadão pelo site; os documentos são tratados presencialmente.',
    notaParoco: 'Datas e horários de celebração a confirmar com o Cartório.',
    acaoLabel: 'Iniciar pedido de Batismo',
    urgenciaTelefonica: false,
    subtipos: ['Criança', 'Jovem ou Adulto']
  },
  {
    id: 'eucaristia',
    nome: 'Eucaristia — 1.ª Comunhão e Catequese',
    tipoPedido: 'catequese',
    resumo: 'A preparação para a 1.ª Comunhão decorre integrada no percurso da Catequese Paroquial, acompanhando crianças e jovens do 1.º ao 10.º ano.',
    antecedencia: 'Inscrições habituais no início do ano pastoral (setembro/outubro), com acolhimento durante o ano quando necessário.',
    passos: [
      'Preencher o pedido de contacto/pré-inscrição através do formulário ou no Cartório.',
      'Confirmar o ano de catequese e o horário de grupo com a coordenação.',
      'Participar nas reuniões de pais e celebrações comunitárias do ano.'
    ],
    documentos: [
      'Indicação do ano escolar e paróquia de batismo (se batizado noutra paróquia, entregue posteriormente no Cartório).'
    ],
    notaRgpd: 'Nesta maquete de demonstração, nunca introduza dados reais de menores. Em produção, a inscrição exige consentimento do encarregado de educação (RGPD art. 9.º).',
    notaParoco: 'Horários dos grupos de catequese confirmados no início de cada ano pastoral.',
    acaoLabel: 'Iniciar pedido de Catequese',
    urgenciaTelefonica: false,
    subtipos: ['1.º ao 3.º ano (incl. 1.ª Comunhão)', '4.º ao 6.º ano', '7.º ao 10.º ano']
  },
  {
    id: 'crisma',
    nome: 'Confirmação (Crisma) — Jovens e Adultos',
    tipoPedido: 'crisma',
    resumo: 'Sacramento que confirma a graça do Batismo pelo dom do Espírito Santo, com dois percursos distintos: Jovens (em continuidade com a Catequese) e Adultos.',
    antecedencia: 'Inscrição no início do ano pastoral para jovens (9.º/10.º ano) ou antes de cada ciclo de preparação de adultos na paróquia/Vigararia.',
    passos: [
      'Indicar no pedido se procura o percurso de Jovens ou o percurso de Adultos.',
      'Reunir com a equipa responsável para confirmar calendário de encontros.',
      'Entregar presencialmente a certidão de batismo recente para o processo canónico.'
    ],
    documentos: [
      'Certidão de batismo recente (emitida há menos de 6 meses, entregue presencialmente).',
      'Identificação do padrinho ou madrinha de Crisma.'
    ],
    notaRgpd: 'Os dados pessoais servem apenas para organizar o contacto da preparação; não envie anexos de identificação pelo site.',
    notaParoco: 'Calendário de preparação de adultos articulado com a paróquia e a Vigararia de Cascais.',
    acaoLabel: 'Iniciar pedido de Crisma',
    urgenciaTelefonica: false,
    subtipos: ['Jovens (Catequese 9.º/10.º ano)', 'Adultos']
  },
  {
    id: 'reconciliacao',
    nome: 'Reconciliação (Confissões)',
    tipoPedido: null,
    resumo: 'Sacramento do perdão e da paz interior. O encontro é sempre pessoal e confidencial, sem qualquer formulário escrito.',
    antecedencia: 'Pode ser combinado pessoalmente antes ou depois das celebrações, ou por marcação através do Cartório.',
    passos: [
      'Consultar no Cartório ou junto da sacristia os momentos disponíveis com o pároco.',
      'Para um acompanhamento mais tranquilo, combinar diretamente uma conversa pessoal.'
    ],
    documentos: [],
    notaRgpd: 'Não existe formulário online para Confissões, para nunca recolher matérias de consciência nem dados íntimos por escrito.',
    notaParoco: 'O horário regular de confissões não consta do cartaz oficial e aguarda confirmação do pároco.',
    acaoLabel: 'Contactar o Cartório / Acolhimento',
    urgenciaTelefonica: false,
    subtipos: []
  },
  {
    id: 'uncao',
    nome: 'Unção dos Doentes',
    tipoPedido: null,
    resumo: 'Sacramento de conforto, força e paz para quem enfrenta doença grave, idade avançada ou preparação para uma intervenção cirúrgica.',
    antecedencia: 'Não existe formulário online para a Unção dos Doentes. Contacte diretamente o Cartório por telefone (+351 21 466 1819), no horário de atendimento.',
    passos: [
      'Telefonar diretamente para o Cartório Paroquial (+351 21 466 1819) — não esperar por resposta escrita.',
      'Indicar apenas o nome de contacto, o telefone e o local da visita (casa, lar ou hospital), para o pároco combinar o momento da celebração.',
      'Fora do horário do Cartório, usar o contacto de urgência assim que for indicado pela paróquia.'
    ],
    documentos: [],
    notaRgpd: 'Proteção reforçada (RGPD art. 9.º): não há formulário online para nunca recolher dados clínicos ou diagnósticos por escrito na internet.',
    notaParoco: 'Fora do horário do Cartório: «Contacto a indicar pela paróquia».',
    acaoLabel: 'Ligar para o Cartório',
    urgenciaTelefonica: true,
    subtipos: []
  },
  {
    id: 'matrimonio',
    nome: 'Matrimónio',
    tipoPedido: 'casamento',
    resumo: 'Acompanhamento dos noivos na preparação espiritual e canónica para celebrar o casamento na Igreja.',
    antecedencia: 'Recomendada com cerca de 6 meses de antecedência para o processo canónico e preparação de noivos (prazo exato a confirmar com o Cartório).',
    passos: [
      'Contactar o Cartório com antecedência para reservar data e abrir o processo.',
      'Realizar o percurso de preparação de noivos (CPM ou acompanhamento indicado).',
      'Entregar presencialmente as certidões de batismo recentes e tratar do processo civil.'
    ],
    documentos: [
      'Certidões de batismo recentes dos noivos (entregues presencialmente no Cartório).',
      'Processo civil de casamento (certificado para casamento católico) e comprovativo de preparação de noivos.'
    ],
    notaRgpd: 'Não anexe documentos civis ou de identificação pelo site; todo o processo documental decorre no Cartório.',
    notaParoco: 'Antecedência exata e datas disponíveis a confirmar com o Cartório Paroquial.',
    acaoLabel: 'Iniciar pedido de Matrimónio',
    urgenciaTelefonica: false,
    subtipos: ['Celebração na Igreja Paroquial', 'Preparação / Processo noutra paróquia']
  }
];

export const NOTA_ORDEM = {
  id: 'ordem',
  titulo: '7.º Sacramento — Ordem (Sacerdócio e Diaconado)',
  texto: 'O Sacramento da Ordem não tem formulário administrativo paroquial. Quem sente inquietação vocacional ou deseja discernir o chamamento ao sacerdócio ou ao diaconado é convidado a conversar pessoalmente com o pároco, Padre Paulo Figueira, ou a conhecer o acompanhamento vocacional do Patriarcado de Lisboa através da porta de acolhimento.',
  acaoLabel: 'Pedir conversa pastoral',
  tipoPedido: 'acolhimento'
};

export const CATEGORIAS_MOVIMENTOS = [
  'Liturgia',
  'Caridade e Ação Social',
  'Juventude e Escutismo',
  'Formação e Comunidade'
];

/* Os 17 movimentos são reais. As descrições com «(Exemplo)» esperam pelas palavras de cada responsável. */
export const MOVIMENTOS = [
  {
    id: 'agrupamento-1246',
    nome: 'Agrupamento 1246 — Escuteiros (CNE)',
    resumo: 'Educação pelo escutismo dos 6 aos 22 anos.',
    categoria: 'Juventude e Escutismo',
    exemplo: false,
    email: ''
  },
  {
    id: 'fna',
    nome: 'FNA — Fraternidade de Nuno Álvares',
    resumo: 'Fraternidade de Nuno Álvares: serviço e fraternidade de antigos escuteiros.',
    categoria: 'Juventude e Escutismo',
    exemplo: false,
    email: ''
  },
  {
    id: 'mar-solidario',
    nome: 'Mar Solidário',
    resumo: 'Apoio próximo e solidariedade ativa na comunidade.',
    categoria: 'Caridade e Ação Social',
    exemplo: false,
    email: ''
  },
  {
    id: 'conferencia-vicentina',
    nome: 'Conferência Vicentina',
    resumo: 'Acompanhamento de famílias carenciadas da paróquia.',
    categoria: 'Caridade e Ação Social',
    exemplo: false,
    email: ''
  },
  {
    id: 'ministros-da-palavra',
    nome: 'Ministros da Palavra e Extraordinários da Comunhão',
    resumo: 'Proclamação da Palavra e distribuição da Comunhão nas celebrações litúrgicas.',
    categoria: 'Liturgia',
    exemplo: false,
    email: ''
  },
  {
    id: 'acolitos',
    nome: 'Acólitos',
    resumo: 'Serviço ao altar nas Eucaristias e solenidades.',
    categoria: 'Liturgia',
    exemplo: false,
    email: ''
  },
  {
    id: 'areias',
    nome: 'Areias',
    resumo: 'Núcleo das Areias (descrição a completar pelo núcleo).',
    categoria: 'Formação e Comunidade',
    exemplo: false,
    email: ''
  },
  {
    id: 'catequese',
    nome: 'Catequese Paroquial',
    resumo: 'Acompanhamento de crianças e jovens na fé (1.º ao 10.º ano).',
    categoria: 'Formação e Comunidade',
    exemplo: false,
    email: ''
  },
  {
    id: 'renovamento-carismatico',
    nome: 'Renovamento Carismático',
    resumo: 'Grupo de oração, com louvor e escuta da Palavra (Exemplo).',
    categoria: 'Formação e Comunidade',
    exemplo: false,
    email: ''
  },
  {
    id: 'liam',
    nome: 'LIAM — Liga Intensificadora da Ação Missionária',
    resumo: 'Oração pelas missões e apoio aos missionários (Exemplo).',
    categoria: 'Formação e Comunidade',
    exemplo: false,
    email: ''
  },
  {
    id: 'geracoes-grupo-coral',
    nome: 'Gerações — Grupo Coral',
    resumo: 'Canto nas celebrações, com vozes de várias idades (Exemplo).',
    categoria: 'Liturgia',
    exemplo: false,
    email: ''
  },
  {
    id: 'fe-e-luz',
    nome: 'Comunidade Fé e Luz',
    resumo: 'Encontro, amizade e oração com pessoas com deficiência intelectual, famílias e amigos (Exemplo).',
    categoria: 'Formação e Comunidade',
    exemplo: false,
    email: ''
  },
  {
    id: 'familias-com-vida',
    nome: 'Famílias com Vida',
    resumo: 'Encontros de famílias para rezar, conversar e crescer em conjunto (Exemplo).',
    categoria: 'Formação e Comunidade',
    exemplo: false,
    email: ''
  },
  {
    id: 'apoio-a-doentes',
    nome: 'Movimento de Apoio a Doentes',
    resumo: 'Visita e companhia a quem está doente (Exemplo).',
    categoria: 'Caridade e Ação Social',
    exemplo: false,
    email: ''
  },
  {
    id: 'grupos-biblicos',
    nome: 'Grupos Bíblicos',
    resumo: 'Leitura e partilha da Bíblia em pequenos grupos (Exemplo).',
    categoria: 'Formação e Comunidade',
    exemplo: false,
    email: ''
  },
  {
    id: 'legiao-de-maria',
    nome: 'Legião de Maria',
    resumo: 'Oração do Terço e visita a quem precisa (Exemplo).',
    categoria: 'Formação e Comunidade',
    exemplo: false,
    email: ''
  },
  {
    id: 'grupos-de-vida',
    nome: 'Grupos de Vida',
    resumo: 'Pequenos grupos que se encontram para rezar e partilhar a vida (Exemplo).',
    categoria: 'Formação e Comunidade',
    exemplo: false,
    email: ''
  }
];

/* Símbolos dos movimentos, a partir dos logótipos entregues pelo David a 30 de dezembro de 2026: só limpos e recortados.
   O caminho conta da raiz do projeto. Faltam os do Agrupamento 1246, das Areias e da Catequese. */
export const LOGOTIPOS_MOVIMENTOS = {
  'acolitos': { ficheiro: 'img/movimentos/acolitos.webp', largura: 344, altura: 320 },
  'apoio-a-doentes': { ficheiro: 'img/movimentos/apoio-a-doentes.webp', largura: 320, altura: 320 },
  'conferencia-vicentina': { ficheiro: 'img/movimentos/conferencia-vicentina.webp', largura: 320, altura: 320 },
  'familias-com-vida': { ficheiro: 'img/movimentos/familias-com-vida.webp', largura: 400, altura: 224 },
  'fe-e-luz': { ficheiro: 'img/movimentos/fe-e-luz.webp', largura: 316, altura: 320 },
  'fna': { ficheiro: 'img/movimentos/fna.webp', largura: 249, altura: 320 },
  'geracoes-grupo-coral': { ficheiro: 'img/movimentos/geracoes-grupo-coral.webp', largura: 237, altura: 320 },
  'grupos-biblicos': { ficheiro: 'img/movimentos/grupos-biblicos.webp', largura: 320, altura: 320 },
  'grupos-de-vida': { ficheiro: 'img/movimentos/grupos-de-vida.webp', largura: 191, altura: 320 },
  'legiao-de-maria': { ficheiro: 'img/movimentos/legiao-de-maria.webp', largura: 164, altura: 320 },
  'liam': { ficheiro: 'img/movimentos/liam.webp', largura: 319, altura: 320 },
  'mar-solidario': { ficheiro: 'img/movimentos/mar-solidario.webp', largura: 400, altura: 185 },
  'ministros-da-palavra': { ficheiro: 'img/movimentos/ministros-da-palavra.webp', largura: 251, altura: 320 },
  'renovamento-carismatico': { ficheiro: 'img/movimentos/renovamento-carismatico.webp', largura: 225, altura: 320 }
};

export const AREAS_PASTORAIS = [
  {
    id: 'liturgia',
    nome: 'Liturgia e Celebração',
    categoria: 'Liturgia',
    resumo: 'Preparação e dignidade das Eucaristias, do Lausperene e dos tempos litúrgicos, em serviço ao altar e à Palavra.'
  },
  {
    id: 'caridade',
    nome: 'Caridade e Ação Social',
    categoria: 'Caridade e Ação Social',
    resumo: 'Proximidade concreta às famílias e pessoas mais frágeis da comunidade, em articulação com o Centro Social Paroquial.'
  },
  {
    id: 'juventude',
    nome: 'Juventude e Escutismo',
    categoria: 'Juventude e Escutismo',
    resumo: 'Caminhada educativa, serviço e espírito de comunidade para crianças, jovens e antigos escuteiros.'
  },
  {
    id: 'formacao',
    nome: 'Formação, Catequese e Comunidade',
    categoria: 'Formação e Comunidade',
    resumo: 'Iniciação cristã, preparação dos Sacramentos, acompanhamento das famílias e dinamização dos núcleos locais.'
  }
];

export const BOLETINS_ARQUIVO = [
  {
    id: 'boletim-demo-3',
    edicao: 'Edição de demonstração n.º 3 (Exemplo)',
    data: '2026-12-20',
    titulo: 'Preparar o coração para o Natal em comunidade (Exemplo)',
    reflexao: 'Nestes últimos dias de Advento, a Igreja convida-nos a abrandar o passo e a fazer espaço para o encontro — na Eucaristia, no silêncio do Lausperene e na atenção a quem está mais só na nossa freguesia.',
    avisos: [
      'Consulte os horários especiais das celebrações festivas no topo do site.',
      'O Cartório Paroquial funciona de 2.ª a 6.ª feira, das 10h00 às 12h00 e das 16h00 às 18h00.',
      'Recolha solidária de bens essenciais em articulação com o Mar Solidário e a Conferência Vicentina.'
    ],
    destaques: 'Agrupamento 1246 (Luz da Paz de Belém — exemplo) e preparação litúrgica das celebrações com os Acólitos e Ministros da Palavra.'
  },
  {
    id: 'boletim-demo-2',
    edicao: 'Edição de demonstração n.º 2 (Exemplo)',
    data: '2026-12-13',
    titulo: 'Alegria do serviço próximo na nossa paróquia (Exemplo)',
    reflexao: 'A alegria cristã cresce quando se partilha. Agradecemos a todos os movimentos e voluntários que sustentam discretamente a vida diária da paróquia ao longo de todo o ano.',
    avisos: [
      'Lausperene de 2.ª feira a domingo nos horários habituais na Igreja Paroquial.',
      'Pedidos de intenção de Missa e informações sobre Sacramentos disponíveis no Cartório e no formulário de demonstração.'
    ],
    destaques: 'Catequese Paroquial (encontro com encarregados de educação — exemplo) e acompanhamento de famílias pela Conferência Vicentina.'
  },
  {
    id: 'boletim-demo-1',
    edicao: 'Edição de demonstração n.º 1 (Exemplo)',
    data: '2026-12-06',
    titulo: 'Caminhar juntos rumo à Visita Pastoral (Exemplo)',
    reflexao: 'A Visita Pastoral é um tempo de escuta e renovação para todas as comunidades — São Pedro, São João, Areias, Atibá, Livramento e Galiza — reunindo gerações à volta da mesma mesa.',
    avisos: [
      'Missa do 1.º sábado do mês às 10h00 na Igreja Paroquial.',
      'Missa quinzenal na Capela de N.ª Sr.ª do Livramento ao domingo às 10h30 (confirmar calendário no Cartório).'
    ],
    destaques: 'Equipa da Visita Pastoral e representantes de todos os movimentos e núcleos paroquiais.'
  }
];

export const ROTAS_REENCAMINHAMENTO = {
  missa: {
    para: EMAIL_CARTORIO,
    cc: '',
    prioridade: 'normal',
    rotaLabel: 'Cartório Paroquial'
  },
  batizado: {
    para: EMAIL_CARTORIO,
    cc: '',
    prioridade: 'normal',
    rotaLabel: 'Cartório Paroquial'
  },
  casamento: {
    para: EMAIL_CARTORIO,
    cc: '',
    prioridade: 'normal',
    rotaLabel: 'Cartório Paroquial'
  },
  crisma: {
    para: EMAIL_CARTORIO,
    cc: '',
    prioridade: 'normal',
    rotaLabel: 'Cartório Paroquial (Crisma)'
  },
  catequese: {
    para: EMAIL_CARTORIO,
    cc: '',
    prioridade: 'normal',
    rotaLabel: 'Cartório Paroquial (Catequese)'
  },
  uncao: {
    para: EMAIL_CARTORIO,
    cc: '',
    ccUrgente: EMAIL_GERAL,
    prioridade: 'normal',
    rotaLabel: 'Cartório Paroquial (Unção dos Doentes — telefone/balcão)'
  },
  certidao: {
    para: EMAIL_CARTORIO,
    cc: '',
    prioridade: 'normal',
    rotaLabel: 'Cartório Paroquial'
  },
  funeral: {
    para: EMAIL_CARTORIO,
    cc: EMAIL_GERAL,
    prioridade: 'alta',
    rotaLabel: 'Cartório Paroquial e Pároco (Urgente)'
  },
  acolhimento: {
    para: EMAIL_GERAL,
    cc: '',
    prioridade: 'normal',
    rotaLabel: 'Acolhimento / Contacto Geral'
  },
  movimento: {
    para: EMAIL_CARTORIO,
    cc: '',
    ccQuandoProprio: EMAIL_CARTORIO,
    prioridade: 'normal',
    rotaLabel: 'Cartório Paroquial (encaminha para o movimento)'
  }
};
