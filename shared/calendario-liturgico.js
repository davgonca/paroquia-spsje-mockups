/* Ano litúrgico em Portugal: tempos, semanas, cores, domingos, solenidades e santos.
   Funções puras sobre datas «AAAA-MM-DD». Epifania e Ascensão ao domingo, como em Portugal. A rever pelo pároco. */
import { pascoa as domingoDePascoa, proximoDia, somarDias } from './motor-paroquia.js';
import { SANTOS } from './santos.js';

const DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const GRAUS = { S: 'solenidade', F: 'festa', M: 'memória', m: 'memória facultativa', D: 'comemoração' };
const PESO = { S: 0, D: 0, F: 1, M: 2, m: 3 };

const semanaDe = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();
const entre = (de, ate) => Math.round((Date.parse(ate) - Date.parse(de)) / 86400000);
const domingoAntes = (iso) => somarDias(iso, -semanaDe(iso));
const inicioDoAdvento = (anoCivil) => proximoDia(`${anoCivil}-11-26`, 0);

/* As datas móveis do ano litúrgico que termina no ano civil indicado */
export function anoLiturgico(ano) {
  const pascoa = domingoDePascoa(ano);
  const epifania = proximoDia(`${ano}-01-01`, 0);
  const fim = somarDias(inicioDoAdvento(ano), -1);
  return {
    ano,
    ciclo: 'CAB'[ano % 3],
    ferial: ano % 2 ? 'I' : 'II',
    advento: inicioDoAdvento(ano - 1),
    natal: `${ano - 1}-12-25`,
    epifania,
    batismo: somarDias(epifania, epifania >= `${ano}-01-07` ? 1 : 7),
    cinzas: somarDias(pascoa, -46),
    ramos: somarDias(pascoa, -7),
    pascoa,
    ascensao: somarDias(pascoa, 42),
    pentecostes: somarDias(pascoa, 49),
    trindade: somarDias(pascoa, 56),
    corpoDeDeus: somarDias(pascoa, 60),
    coracaoDeJesus: somarDias(pascoa, 68),
    cristoRei: somarDias(fim, -6),
    fim
  };
}

export function anoLiturgicoDe(iso) {
  const civil = Number(iso.slice(0, 4));
  return anoLiturgico(iso >= inicioDoAdvento(civil) ? civil + 1 : civil);
}

/* O lugar do dia no tempo litúrgico, ainda sem contar com os santos.
   intocavel: nenhum santo lhe passa à frente; forte: só as solenidades e as festas */
function doTempo(iso, a) {
  const semana = semanaDe(iso);
  const dia = DIAS[semana];
  const domingo = semana === 0;
  const daSemana = (n, tempo) => (domingo ? `${n}.º Domingo ${tempo}` : `${dia} da ${n}.ª semana ${tempo}`);

  if (iso < a.natal) {
    const n = Math.floor(entre(a.advento, iso) / 7) + 1;
    return { tempo: 'advento', velas: n, nome: daSemana(n, 'do Advento'), cor: domingo && n === 3 ? 'rosa' : 'roxo', intocavel: domingo, forte: iso.slice(5) >= '12-17' };
  }

  if (iso <= a.batismo) {
    const natal = (nome, resto = {}) => ({ tempo: 'natal', nome, cor: 'branco', ...resto });
    if (iso === a.natal) return natal('Natal do Senhor', { grau: 'solenidade', intocavel: true });
    if (iso === a.epifania) return natal('Epifania do Senhor', { grau: 'solenidade', intocavel: true });
    if (iso === a.batismo) return natal('Batismo do Senhor', { grau: 'festa', intocavel: true });
    const oitava = entre(a.natal, iso) + 1;
    const natalAoDomingo = semanaDe(a.natal) === 0;
    if (oitava <= 7 && (domingo || (natalAoDomingo && oitava === 6))) return natal('Sagrada Família de Jesus, Maria e José', { grau: 'festa', intocavel: true });
    if (oitava <= 7) return natal(`${oitava}.º dia da Oitava do Natal`, { forte: true });
    return natal(iso > a.epifania ? `${dia} depois da Epifania` : `${dia} do Tempo do Natal`);
  }

  if (iso >= a.cinzas && iso < a.pascoa) {
    if (iso >= a.ramos) {
      const [nome, cor] = [
        ['Domingo de Ramos na Paixão do Senhor', 'vermelho'],
        [`${dia} da Semana Santa`, 'roxo'],
        [`${dia} da Semana Santa`, 'roxo'],
        [`${dia} da Semana Santa`, 'roxo'],
        ['Quinta-feira da Ceia do Senhor', 'branco'],
        ['Sexta-feira da Paixão do Senhor', 'vermelho'],
        ['Sábado Santo', 'branco']
      ][semana];
      return { tempo: 'ramos', nome, cor, intocavel: true };
    }
    if (iso === a.cinzas) return { tempo: 'quaresma', nome: 'Quarta-feira de Cinzas', cor: 'roxo', intocavel: true };
    const passados = entre(a.cinzas, iso);
    if (passados < 4) return { tempo: 'quaresma', nome: `${dia} depois das Cinzas`, cor: 'roxo', forte: true };
    const n = Math.floor((passados - 4) / 7) + 1;
    return { tempo: 'quaresma', nome: daSemana(n, 'da Quaresma'), cor: domingo && n === 4 ? 'rosa' : 'roxo', intocavel: domingo, forte: true };
  }

  if (iso >= a.pascoa && iso <= a.pentecostes) {
    const pascal = (nome, resto = {}) => ({ tempo: 'pascoa', nome, cor: 'branco', ...resto });
    const passados = entre(a.pascoa, iso);
    if (passados === 0) return pascal('Domingo de Páscoa da Ressurreição do Senhor', { grau: 'solenidade', intocavel: true });
    if (passados < 7) return pascal(`${dia} da Oitava da Páscoa`, { intocavel: true });
    if (passados === 7) return pascal('2.º Domingo da Páscoa, da Divina Misericórdia', { intocavel: true });
    if (iso === a.ascensao) return pascal('Ascensão do Senhor', { grau: 'solenidade', intocavel: true });
    if (iso === a.pentecostes) return { tempo: 'pentecostes', nome: 'Domingo de Pentecostes', cor: 'vermelho', grau: 'solenidade', intocavel: true };
    return pascal(daSemana(Math.floor(passados / 7) + 1, 'da Páscoa'), { intocavel: domingo });
  }

  const comum = (nome, resto = {}) => ({ tempo: 'comum', nome, cor: 'verde', ...resto });
  const solene = { cor: 'branco', grau: 'solenidade', intocavel: true };
  if (iso === somarDias(a.pentecostes, 1)) return comum('Virgem Santa Maria, Mãe da Igreja', { cor: 'branco', grau: 'memória', figura: 'nossa-senhora' });
  if (iso === a.trindade) return comum('Santíssima Trindade', solene);
  if (iso === a.corpoDeDeus) return comum('Santíssimo Corpo e Sangue de Cristo', { ...solene, figura: 'corpo-de-deus' });
  if (iso === a.coracaoDeJesus) return comum('Sagrado Coração de Jesus', solene);
  if (iso === somarDias(a.coracaoDeJesus, 1)) return comum('Imaculado Coração da Virgem Santa Maria', { cor: 'branco', grau: 'festa', figura: 'nossa-senhora' });
  if (iso === a.cristoRei) return comum('Nosso Senhor Jesus Cristo, Rei do Universo', solene);
  /* Até à Quaresma conta-se para a frente, a partir do Batismo; depois do Pentecostes conta-se para trás, a partir de Cristo Rei */
  const base = domingoAntes(iso);
  const n = iso < a.cinzas
    ? Math.round(entre(domingoAntes(a.batismo), base) / 7) + 1
    : 34 - Math.round(entre(base, a.cristoRei) / 7);
  return comum(daSemana(n, 'do Tempo Comum'));
}

/* Três solenidades mudam de dia quando coincidem com celebrações de maior precedência:
   São José e Anunciação (Quaresma, Semana Santa e Oitava da Páscoa) e São João Batista (Corpo de Deus / Sagrado Coração) */
function diaDaCelebracao(mesDia, a) {
  const dia = `${mesDia >= '12-01' && `${a.ano - 1}-${mesDia}` >= a.advento ? a.ano - 1 : a.ano}-${mesDia}`;
  if (mesDia === '06-24' && (dia === a.coracaoDeJesus || dia === a.corpoDeDeus)) return somarDias(dia, -1);
  if (mesDia === '03-25' && dia >= a.ramos && dia <= somarDias(a.pascoa, 7)) return somarDias(a.pascoa, 8);
  if (mesDia === '03-19' && dia >= a.ramos) return somarDias(a.ramos, -1);
  if ((mesDia === '03-19' || mesDia === '03-25') && semanaDe(dia) === 0) return somarDias(dia, 1);
  return dia;
}

function santosDe(iso, a) {
  const mudam = ['03-19', '03-25', '06-24'];
  return SANTOS
    .filter(([mesDia]) => (mudam.includes(mesDia) ? diaDaCelebracao(mesDia, a) === iso : mesDia === iso.slice(5)))
    .map(([, nome, letra, texto, extras = {}]) => ({
      nome, letra, texto, grau: GRAUS[letra], cor: letra === 'D' ? 'roxo' : (extras.v ? 'vermelho' : 'branco'),
      senhor: Boolean(extras.senhor), padroeiro: Boolean(extras.padroeiro), figura: extras.figura
    }))
    .sort((x, y) => PESO[x.letra] - PESO[y.letra]);
}

export function diaLiturgico(iso) {
  const a = anoLiturgicoDe(iso);
  const base = doTempo(iso, a);
  const domingo = semanaDe(iso) === 0;
  const santos = santosDe(iso, a);
  const [primeiro] = santos;
  const dia = {
    data: iso, ano: a.ano, ciclo: a.ciclo, ferial: a.ferial, velas: 0, domingo, santos,
    padroeiro: santos.some((s) => s.padroeiro), ...base,
    grau: base.grau ?? (domingo ? 'domingo' : 'féria'),
    /* A pintura do dia: a da festa que dá nome ao dia, se a tiver, ou então a do tempo */
    figura: base.figura ?? base.tempo
  };
  if (!primeiro) return dia;

  const solene = primeiro.letra === 'S' || primeiro.letra === 'D';
  /* A Imaculada Conceição, padroeira de Portugal, celebra-se cá mesmo que calhe num domingo do Advento */
  const passaAFrente = (solene && (!base.intocavel || iso.endsWith('-12-08')))
    || (primeiro.letra === 'F' && !base.intocavel && (!domingo || primeiro.senhor));
  if (passaAFrente) return { ...dia, nome: primeiro.nome, grau: primeiro.grau, cor: primeiro.cor, figura: primeiro.figura ?? base.tempo, tempoNome: base.nome };
  if (primeiro.letra === 'M' && !domingo && !base.intocavel && !base.forte && dia.grau === 'féria') return { ...dia, grau: 'memória', cor: primeiro.cor };
  return dia;
}

export function celebracoesDoMes(mes) {
  const dias = [];
  for (let iso = `${mes}-01`; iso.startsWith(mes); iso = somarDias(iso, 1)) dias.push(diaLiturgico(iso));
  return dias;
}

/* As festas que marcam a roda do ano, pela ordem em que chegam */
export const FESTAS_DO_ANO = [
  { id: 'advento', nome: 'Advento', data: (ano) => anoLiturgico(ano).advento },
  { id: 'natal', nome: 'Natal', data: (ano) => anoLiturgico(ano).natal },
  { id: 'cinzas', nome: 'Cinzas', data: (ano) => anoLiturgico(ano).cinzas },
  { id: 'ramos', nome: 'Ramos', data: (ano) => anoLiturgico(ano).ramos },
  { id: 'pascoa', nome: 'Páscoa', data: (ano) => anoLiturgico(ano).pascoa },
  { id: 'pentecostes', nome: 'Pentecostes', data: (ano) => anoLiturgico(ano).pentecostes },
  { id: 'padroeiros', nome: 'São Pedro', data: (ano) => `${ano}-06-29` }
];

/* A próxima grande festa depois do dia indicado e quantos dias faltam */
export function proximaFesta(iso) {
  const { ano } = anoLiturgicoDe(iso);
  return [ano, ano + 1]
    .flatMap((a) => FESTAS_DO_ANO.map((f) => ({ id: f.id, nome: f.nome, data: f.data(a) })))
    .filter((f) => f.data > iso)
    .map((f) => ({ ...f, faltam: entre(iso, f.data) }))
    .sort((x, y) => x.faltam - y.faltam)[0];
}
