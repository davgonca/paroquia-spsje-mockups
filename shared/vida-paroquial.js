/* Símbolos dos tempos litúrgicos, agenda, notícias, formas de ajudar e orações.
   A agenda e as notícias são inventadas e dizem sempre «(Exemplo)»: a paróquia substitui-as pelas verdadeiras. */
import { anoLiturgico, anoLiturgicoDe } from './calendario-liturgico.js';
import { somarDias } from './motor-paroquia.js';

export const SIMBOLOS = {
  advento: {
    tempo: 'Advento', nome: 'A coroa do Advento', alt: 'Coroa de ramos com quatro velas, pintada em azul e ocre',
    texto: 'Um círculo sem princípio nem fim, como o amor de Deus. Em cada domingo acende-se mais uma vela, até a luz ficar completa no Natal.'
  },
  natal: {
    tempo: 'Tempo do Natal', nome: 'A estrela e a manjedoura', alt: 'Estrela dourada sobre uma manjedoura, pintadas em azul e ocre',
    texto: 'Deus fez-Se pequeno e coube numa manjedoura. A estrela guiou os Magos e continua a apontar para o mesmo lugar.'
  },
  comum: {
    tempo: 'Tempo Comum', nome: 'A barca de Pedro', alt: 'Barca com o mastro em cruz sobre o mar e um peixe, pintada em azul e ocre',
    texto: 'Pedro, nosso padroeiro, era pescador, e a Igreja é a barca onde vamos todos. O peixe era o sinal com que os primeiros cristãos se reconheciam.'
  },
  quaresma: {
    tempo: 'Quaresma', nome: 'A cruz no deserto', alt: 'Cruz com uma coroa de espinhos sobre uma colina, pintada em azul e ocre',
    texto: 'Quarenta dias de caminho com Jesus no deserto. A cruz e a coroa de espinhos lembram até onde vai o seu amor por nós.'
  },
  ramos: {
    tempo: 'Semana Santa', nome: 'O ramo de palmeira', alt: 'Folha de palmeira e uma cruz pequena, pintadas em azul e ocre',
    texto: 'Com ramos na mão, o povo recebeu Jesus em Jerusalém. Poucos dias depois, acompanhamo-Lo até à cruz e ao silêncio do sepulcro.'
  },
  pascoa: {
    tempo: 'Tempo Pascal', nome: 'O círio pascal', alt: 'Círio aceso com uma cruz e as letras alfa e ómega, pintado em azul e ocre',
    texto: 'Acende-se na noite da Vigília Pascal: Cristo ressuscitou e é a nossa luz. O alfa e o ómega dizem que Ele é o princípio e o fim.'
  },
  pentecostes: {
    tempo: 'Pentecostes', nome: 'A pomba e o fogo', alt: 'Pomba a descer sobre sete chamas, pintada em azul e ocre',
    texto: 'O Espírito Santo desce como uma pomba e como línguas de fogo. As sete chamas lembram os seus sete dons.'
  },

  /* As festas com pintura própria. Quem diz em que dias aparecem é o calendário litúrgico */
  'sao-joao': {
    nome: 'A concha do Batismo', alt: 'Concha com três gotas de água a cair no rio e uma cruz de cana, pintadas em azul e ocre',
    texto: 'João, nosso padroeiro, batizou Jesus no rio Jordão. Com a concha deita-se a água nos batismos, e a cruz de cana é a que João leva nas imagens antigas.'
  },
  'sao-pedro': {
    nome: 'As chaves de Pedro', alt: 'Duas chaves cruzadas, uma dourada e outra azul, sobre uma rede de pesca, pintadas em azul e ocre',
    texto: 'Jesus prometeu a Pedro, nosso padroeiro, as chaves do Reino dos Céus. A rede lembra o pescador que a deixou para O seguir. No mesmo dia celebramos São Paulo.'
  },
  'nossa-senhora': {
    nome: 'A estrela e o lírio', alt: 'Estrela dourada sobre um lírio aberto entre dois botões, pintados em azul e ocre',
    texto: 'O lírio fala do coração puro de Maria, que disse sim a Deus. E Estrela do Mar é um dos nomes mais antigos com que lhe rezamos.'
  },
  'corpo-de-deus': {
    nome: 'O cálice e a hóstia', alt: 'Hóstia com raios sobre um cálice, entre espigas de trigo, pintados em azul e ocre',
    texto: 'O trigo faz-se pão, e no pão e no vinho é Jesus que Se dá a nós. Por isso é costume levá-Lo em procissão pelas ruas.'
  },
  'santos-e-defuntos': {
    nome: 'As velas acesas', alt: 'Cinco velas acesas, de alturas diferentes, com crisântemos em baixo, pintadas em azul e ocre',
    texto: 'Nos dois primeiros dias de novembro lembramos todos os santos, também os que ninguém conhece, e rezamos por quem já partiu. Cada chama diz que a luz de Cristo vence a noite.'
  }
};

export const CORES = {
  roxo: { nome: 'Roxo', texto: 'espera e conversão' },
  rosa: { nome: 'Rosa', texto: 'alegria a meio do caminho' },
  branco: { nome: 'Branco', texto: 'festa e luz' },
  verde: { nome: 'Verde', texto: 'esperança que cresce' },
  vermelho: { nome: 'Vermelho', texto: 'amor até ao fim e fogo do Espírito' }
};

/* ---------- Agenda ---------- */

/* semana: 0 = domingo … 6 = sábado; vezes: em que semanas do mês (vazio = todas); pausa: para no Natal, na Semana Santa e em agosto */
const ENCONTROS = [
  { titulo: 'Catequese', semana: 6, hora: '15h30', local: 'Salas da catequese', movimento: 'catequese', pausa: true },
  { titulo: 'Atividades dos escuteiros', semana: 6, hora: '17h00', local: 'Sede do Agrupamento', movimento: 'agrupamento-1246', pausa: true },
  { titulo: 'Encontro da Conferência Vicentina', semana: 1, vezes: [1, 3], hora: '21h00', local: 'Sala 2', movimento: 'conferencia-vicentina', pausa: true },
  { titulo: 'Recolha de bens do Mar Solidário', semana: 3, vezes: [2, 4], hora: '17h30', local: 'Entrada da igreja', movimento: 'mar-solidario' },
  { titulo: 'Preparação dos Ministros da Palavra', semana: 2, vezes: [2], hora: '21h00', local: 'Igreja Paroquial', movimento: 'ministros-da-palavra', pausa: true },
  { titulo: 'Ensaio dos Acólitos', semana: 0, vezes: [1], hora: '12h30', local: 'Igreja Paroquial', movimento: 'acolitos', pausa: true },
  { titulo: 'Encontro da FNA', semana: 5, vezes: [2], hora: '21h30', local: 'Sala 1', movimento: 'fna', pausa: true },
  { titulo: 'Encontro da Associação das Areias', semana: 4, vezes: [3], hora: '21h00', local: 'Areias', movimento: 'areias' }
];

const COM_DATA = [
  { data: '2026-12-23', titulo: 'Montagem do presépio da igreja', hora: '18h00', local: 'Igreja Paroquial' },
  { data: '2026-12-30', titulo: 'Visita a quem está sozinho', hora: '15h00', local: 'Encontro à porta da igreja', movimento: 'conferencia-vicentina' },
  { data: '2027-01-06', titulo: 'Cantar os Reis às famílias', hora: '20h30', local: 'Encontro à porta da igreja' },
  { data: '2027-01-14', titulo: 'Reunião do Conselho Pastoral', hora: '21h15', local: 'Sala 1' },
  { data: '2027-01-22', titulo: 'Oração pela unidade dos cristãos', hora: '21h30', local: 'Igreja Paroquial' }
];

/* Acontecimentos que mudam de data com a Páscoa */
const comPascoa = (a) => [
  ...[9, 16, 23, 30, 37].map((n) => ({ data: somarDias(a.cinzas, n), titulo: 'Via-Sacra', hora: '18h15', local: 'Igreja Paroquial' })),
  { data: `${a.ano}-05-12`, titulo: 'Terço e procissão das velas', hora: '21h30', local: 'Adro da igreja' },
  { data: `${a.ano}-06-29`, titulo: 'Festa dos padroeiros', hora: '20h00', local: 'Adro da igreja' }
];

function emPausa(iso) {
  const mesDia = iso.slice(5);
  const a = anoLiturgicoDe(iso);
  return mesDia >= '12-19' || mesDia <= '01-04' || mesDia.startsWith('08-') || (iso >= a.ramos && iso <= a.pascoa);
}

const comMarca = (a, data) => ({ data, hora: a.hora, titulo: `${a.titulo} (Exemplo)`, local: a.local, movimento: a.movimento ?? '' });
const minutos = (hora) => { const [h, m] = hora.split('h').map(Number); return h * 60 + m; };

export function acontecimentosDoDia(iso) {
  const semana = new Date(`${iso}T00:00:00Z`).getUTCDay();
  const vez = Math.ceil(Number(iso.slice(8)) / 7);
  return [
    ...ENCONTROS.filter((e) => e.semana === semana && (!e.vezes || e.vezes.includes(vez)) && !(e.pausa && emPausa(iso))),
    ...COM_DATA.filter((e) => e.data === iso),
    ...comPascoa(anoLiturgico(Number(iso.slice(0, 4)))).filter((e) => e.data === iso)
  ].map((e) => comMarca(e, iso)).sort((x, y) => minutos(x.hora) - minutos(y.hora));
}

export function proximosAcontecimentos(iso, quantos) {
  const lista = [];
  for (let n = 0; n < 400 && lista.length < quantos; n += 1) lista.push(...acontecimentosDoDia(somarDias(iso, n)));
  return lista.slice(0, quantos);
}

/* ---------- Notícias, ajuda e oração ---------- */

export const NOTICIAS = [
  { data: '2026-12-21', titulo: 'O presépio da igreja já tem casa (Exemplo)', texto: 'As famílias da catequese juntaram musgo, conchas e barro do Estoril. A montagem é na quarta-feira ao fim da tarde, e todas as mãos são bem-vindas.' },
  { data: '2026-12-20', titulo: 'A Luz da Paz de Belém chegou à paróquia (Exemplo)', texto: 'Os escuteiros trouxeram a chama acesa em Belém. Traga uma lanterna e leve-a para casa ou para quem não pode sair.' },
  { data: '2026-12-16', titulo: 'Cabazes de Natal: faltam azeite e leite (Exemplo)', texto: 'O Mar Solidário e a Conferência Vicentina estão a preparar os cabazes das famílias que acompanham. Pode deixar os bens à entrada da igreja.' },
  { data: '2026-12-09', titulo: 'Visita Pastoral: vamos preparar juntos (Exemplo)', texto: 'O senhor Bispo vem conhecer-nos de perto. Queremos ouvir todas as idades e todos os lugares da paróquia.' }
];

export const AJUDAS = [
  { id: 'tempo', titulo: 'Dar tempo', texto: 'Uma hora por semana a visitar quem está sozinho, a receber quem chega à igreja ou a ajudar na catequese.', acao: 'Oferecer o meu tempo', pedido: 'acolhimento' },
  { id: 'bens', titulo: 'Dar bens', texto: 'Alimentos, roupa em bom estado e produtos de higiene. O Mar Solidário e a Conferência Vicentina fazem-nos chegar a quem precisa.', acao: 'Falar com a Conferência Vicentina', pedido: 'movimento', movimento: 'conferencia-vicentina' },
  { id: 'voz', titulo: 'Dar voz', texto: 'Ler na Missa, servir ao altar ou cantar. Há sempre lugar para mais um, e ensinamos tudo.', acao: 'Falar com os Ministros da Palavra', pedido: 'movimento', movimento: 'ministros-da-palavra' },
  { id: 'oracao', titulo: 'Dar oração', texto: 'Ficar um bocadinho em silêncio no Lausperene, diante de Jesus, por quem mais precisa.', acao: 'Ver os horários do Lausperene', sala: 'missas' }
];

/* Orações tradicionais da Igreja, uma por intenção */
export const ORACOES = [
  { intencao: 'Pela minha família', titulo: 'Pai-nosso', linhas: ['Pai nosso, que estais nos céus,', 'santificado seja o vosso nome,', 'venha a nós o vosso reino,', 'seja feita a vossa vontade', 'assim na terra como no céu.', 'O pão nosso de cada dia nos dai hoje,', 'perdoai-nos as nossas ofensas', 'assim como nós perdoamos a quem nos tem ofendido,', 'e não nos deixeis cair em tentação,', 'mas livrai-nos do mal. Ámen.'] },
  { intencao: 'Por quem está a sofrer', titulo: 'Avé-Maria', linhas: ['Avé Maria, cheia de graça,', 'o Senhor é convosco,', 'bendita sois vós entre as mulheres,', 'e bendito é o fruto do vosso ventre, Jesus.', 'Santa Maria, Mãe de Deus,', 'rogai por nós, pecadores,', 'agora e na hora da nossa morte. Ámen.'] },
  { intencao: 'Por quem já partiu', titulo: 'Eterno descanso', linhas: ['Dai-lhe, Senhor, o eterno descanso,', 'entre os esplendores da luz perpétua.', 'Descanse em paz. Ámen.'] },
  { intencao: 'Para agradecer', titulo: 'Glória', linhas: ['Glória ao Pai e ao Filho', 'e ao Espírito Santo,', 'como era no princípio,', 'agora e sempre. Ámen.'] },
  { intencao: 'Pela paz', titulo: 'Oração de Fátima', linhas: ['Ó meu Jesus, perdoai-nos,', 'livrai-nos do fogo do inferno,', 'levai as almas todas para o Céu,', 'principalmente as que mais precisarem.'] }
];
