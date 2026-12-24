/* O ano litúrgico em Portugal: tempos, semanas, cores, domingos e santos */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { anoLiturgico, celebracoesDoMes, diaLiturgico, FESTAS_DO_ANO } from '../shared/calendario-liturgico.js';

const resumo = (iso) => { const d = diaLiturgico(iso); return [d.tempo, d.nome, d.cor]; };

describe('datas móveis', () => {
  test('o ano litúrgico de 2027 tem as datas do calendário português', () => {
    assert.deepEqual(anoLiturgico(2027), {
      ano: 2027,
      ciclo: 'B',
      ferial: 'I',
      advento: '2026-11-29',
      natal: '2026-12-25',
      epifania: '2027-01-03',
      batismo: '2027-01-10',
      cinzas: '2027-02-10',
      ramos: '2027-03-21',
      pascoa: '2027-03-28',
      ascensao: '2027-05-09',
      pentecostes: '2027-05-16',
      trindade: '2027-05-23',
      corpoDeDeus: '2027-05-27',
      coracaoDeJesus: '2027-06-04',
      cristoRei: '2027-11-21',
      fim: '2027-11-27'
    });
  });

  test('quando a Epifania calha a 7 ou 8 de janeiro, o Batismo do Senhor é na segunda-feira', () => {
    assert.equal(anoLiturgico(2024).epifania, '2024-01-07');
    assert.equal(anoLiturgico(2024).batismo, '2024-01-08');
  });

  test('o ciclo dos domingos roda A, B, C e as férias alternam I e II', () => {
    assert.deepEqual([2026, 2027, 2028, 2029].map((a) => `${anoLiturgico(a).ciclo}${anoLiturgico(a).ferial}`), ['AII', 'BI', 'CII', 'AI']);
  });
});

describe('tempo, nome e cor de cada dia', () => {
  for (const [iso, tempo, nome, cor] of [
    ['2026-11-28', 'comum', 'Sábado da 34.ª semana do Tempo Comum', 'verde'],
    ['2026-11-29', 'advento', '1.º Domingo do Advento', 'roxo'],
    ['2026-12-13', 'advento', '3.º Domingo do Advento', 'rosa'],
    ['2026-12-23', 'advento', 'Quarta-feira da 4.ª semana do Advento', 'roxo'],
    ['2026-12-25', 'natal', 'Natal do Senhor', 'branco'],
    ['2026-12-27', 'natal', 'Sagrada Família de Jesus, Maria e José', 'branco'],
    ['2026-12-29', 'natal', '5.º dia da Oitava do Natal', 'branco'],
    ['2027-01-01', 'natal', 'Santa Maria, Mãe de Deus', 'branco'],
    ['2027-01-03', 'natal', 'Epifania do Senhor', 'branco'],
    ['2027-01-05', 'natal', 'Terça-feira depois da Epifania', 'branco'],
    ['2027-01-10', 'natal', 'Batismo do Senhor', 'branco'],
    ['2027-01-11', 'comum', 'Segunda-feira da 1.ª semana do Tempo Comum', 'verde'],
    ['2027-01-17', 'comum', '2.º Domingo do Tempo Comum', 'verde'],
    ['2027-02-10', 'quaresma', 'Quarta-feira de Cinzas', 'roxo'],
    ['2027-02-11', 'quaresma', 'Quinta-feira depois das Cinzas', 'roxo'],
    ['2027-03-07', 'quaresma', '4.º Domingo da Quaresma', 'rosa'],
    ['2027-03-21', 'ramos', 'Domingo de Ramos na Paixão do Senhor', 'vermelho'],
    ['2027-03-23', 'ramos', 'Terça-feira da Semana Santa', 'roxo'],
    ['2027-03-25', 'ramos', 'Quinta-feira da Ceia do Senhor', 'branco'],
    ['2027-03-26', 'ramos', 'Sexta-feira da Paixão do Senhor', 'vermelho'],
    ['2027-03-27', 'ramos', 'Sábado Santo', 'branco'],
    ['2027-03-28', 'pascoa', 'Domingo de Páscoa da Ressurreição do Senhor', 'branco'],
    ['2027-03-30', 'pascoa', 'Terça-feira da Oitava da Páscoa', 'branco'],
    ['2027-04-04', 'pascoa', '2.º Domingo da Páscoa, da Divina Misericórdia', 'branco'],
    ['2027-05-09', 'pascoa', 'Ascensão do Senhor', 'branco'],
    ['2027-05-16', 'pentecostes', 'Domingo de Pentecostes', 'vermelho'],
    ['2027-05-17', 'comum', 'Virgem Santa Maria, Mãe da Igreja', 'branco'],
    ['2027-05-18', 'comum', 'Terça-feira da 7.ª semana do Tempo Comum', 'verde'],
    ['2027-05-23', 'comum', 'Santíssima Trindade', 'branco'],
    ['2027-05-27', 'comum', 'Santíssimo Corpo e Sangue de Cristo', 'branco'],
    ['2027-11-21', 'comum', 'Nosso Senhor Jesus Cristo, Rei do Universo', 'branco'],
    ['2027-11-28', 'advento', '1.º Domingo do Advento', 'roxo']
  ]) {
    test(`${iso}: ${nome}`, () => assert.deepEqual(resumo(iso), [tempo, nome, cor]));
  }

  test('todos os dias de seis anos têm nome, cor e tempo conhecidos', () => {
    for (let t = Date.UTC(2025, 0, 1); t < Date.UTC(2031, 0, 1); t += 86400000) {
      const iso = new Date(t).toISOString().slice(0, 10);
      const d = diaLiturgico(iso);
      assert.ok(['advento', 'natal', 'comum', 'quaresma', 'ramos', 'pascoa', 'pentecostes'].includes(d.tempo), iso);
      assert.ok(['roxo', 'rosa', 'branco', 'verde', 'vermelho'].includes(d.cor), iso);
      assert.doesNotMatch(d.nome, /undefined|NaN|\b0\.|3[5-9]\.ª/, iso);
    }
  });
});

describe('pintura do dia', () => {
  test('as festas com pintura própria mostram-na, e só no seu dia', () => {
    const figura = (iso) => diaLiturgico(iso).figura;
    for (const [iso, esperada] of [
      ['2027-06-24', 'sao-joao'], ['2033-06-23', 'sao-joao'], ['2033-06-24', 'comum'],
      ['2027-06-29', 'sao-pedro'], ['2027-05-27', 'corpo-de-deus'],
      ['2027-11-01', 'santos-e-defuntos'], ['2027-11-02', 'santos-e-defuntos'],
      ['2027-04-05', 'nossa-senhora'], ['2027-05-13', 'nossa-senhora'], ['2027-05-17', 'nossa-senhora'],
      ['2027-05-31', 'nossa-senhora'], ['2027-06-05', 'nossa-senhora'], ['2027-08-15', 'nossa-senhora'],
      ['2027-09-08', 'nossa-senhora'], ['2026-12-08', 'nossa-senhora']
    ]) {
      assert.equal(figura(iso), esperada, iso);
    }
    /* Um domingo do Tempo Comum passa à frente da Natividade da Virgem Santa Maria */
    assert.equal(figura('2030-09-08'), 'comum');
  });

  test('nos outros dias a pintura é a do tempo, também na Oitava do Natal e nas memórias', () => {
    for (const iso of ['2026-12-23', '2027-01-01', '2027-02-10', '2027-03-28', '2027-05-14', '2027-05-16', '2027-06-23', '2027-06-30', '2027-10-07']) {
      const d = diaLiturgico(iso);
      assert.equal(d.figura, d.tempo, iso);
    }
  });
});

describe('velas da coroa do Advento', () => {
  test('acende-se mais uma em cada domingo', () => {
    assert.deepEqual(['2026-11-29', '2026-12-05', '2026-12-06', '2026-12-13', '2026-12-20', '2026-12-24'].map((d) => diaLiturgico(d).velas), [1, 1, 2, 3, 4, 4]);
    assert.equal(diaLiturgico('2026-12-25').velas, 0);
  });
});

describe('santos e solenidades', () => {
  test('um dia com memória mostra o santo sem mudar o tempo', () => {
    const d = diaLiturgico('2027-01-28');
    assert.equal(d.santos[0].nome, 'São Tomás de Aquino');
    assert.equal(d.santos[0].grau, 'memória');
    assert.equal(d.nome, 'Quinta-feira da 3.ª semana do Tempo Comum');
    assert.equal(d.cor, 'branco');
  });

  test('os padroeiros da paróquia são solenidade, com a cor certa', () => {
    const joao = diaLiturgico('2027-06-24');
    assert.deepEqual([joao.nome, joao.cor, joao.grau], ['Nascimento de São João Batista', 'branco', 'solenidade']);
    const pedro = diaLiturgico('2027-06-29');
    assert.deepEqual([pedro.nome, pedro.cor, pedro.grau], ['São Pedro e São Paulo, Apóstolos', 'vermelho', 'solenidade']);
    assert.ok(joao.padroeiro && pedro.padroeiro);
  });

  test('São Vicente é solenidade no Patriarcado de Lisboa', () => {
    assert.deepEqual([diaLiturgico('2027-01-22').nome, diaLiturgico('2027-01-22').grau], ['São Vicente, diácono e mártir', 'solenidade']);
  });

  test('o Imaculado Coração da Virgem Santa Maria é festa em Portugal', () => {
    const d = diaLiturgico('2027-06-05');
    assert.deepEqual([d.nome, d.cor, d.grau], ['Imaculado Coração da Virgem Santa Maria', 'branco', 'festa']);
    /* Uma solenidade no mesmo dia continua a ter precedência */
    assert.equal(diaLiturgico('2030-06-29').nome, 'São Pedro e São Paulo, Apóstolos');
  });

  test('ao domingo, uma memória cede o lugar ao domingo mas continua visível', () => {
    const d = diaLiturgico('2027-01-24');
    assert.equal(d.nome, '3.º Domingo do Tempo Comum');
    assert.equal(d.cor, 'verde');
    assert.equal(d.santos[0].nome, 'São Francisco de Sales');
  });

  test('a Anunciação que calha na Semana Santa passa para depois da Oitava da Páscoa', () => {
    assert.notEqual(diaLiturgico('2027-03-25').nome, 'Anunciação do Senhor');
    assert.equal(diaLiturgico('2027-04-05').nome, 'Anunciação do Senhor');
    assert.equal(diaLiturgico('2026-03-25').nome, 'Anunciação do Senhor');
  });

  test('São José que calha num domingo da Quaresma passa para segunda-feira', () => {
    assert.equal(diaLiturgico('2028-03-19').nome, '3.º Domingo da Quaresma');
    assert.equal(diaLiturgico('2028-03-20').nome, 'São José, esposo da Virgem Santa Maria');
  });

  test('São João Batista passa para 23 de junho quando coincide com o Sagrado Coração ou Corpo de Deus', () => {
    /* 2033: Sagrado Coração de Jesus cai a 24 de junho */
    assert.equal(diaLiturgico('2033-06-24').nome, 'Sagrado Coração de Jesus');
    assert.equal(diaLiturgico('2033-06-23').nome, 'Nascimento de São João Batista');
    assert.equal(diaLiturgico('2033-06-23').padroeiro, true);
    /* 2038: Corpo de Deus cai a 24 de junho */
    assert.equal(diaLiturgico('2038-06-24').nome, 'Santíssimo Corpo e Sangue de Cristo');
    assert.equal(diaLiturgico('2038-06-23').nome, 'Nascimento de São João Batista');
  });

  test('cada santo tem uma frase que se percebe', () => {
    for (let t = Date.UTC(2027, 0, 1); t < Date.UTC(2028, 0, 1); t += 86400000) {
      for (const santo of diaLiturgico(new Date(t).toISOString().slice(0, 10)).santos) {
        assert.ok(santo.texto.length >= 30 && santo.texto.endsWith('.'), santo.nome);
      }
    }
  });
});

describe('mês e grandes festas', () => {
  test('o mês traz um dia por cada data, pela ordem', () => {
    const janeiro = celebracoesDoMes('2027-01');
    assert.equal(janeiro.length, 31);
    assert.equal(janeiro[0].data, '2027-01-01');
    assert.equal(janeiro[30].data, '2027-01-31');
  });

  test('as grandes festas têm data em qualquer ano', () => {
    const datas = Object.fromEntries(FESTAS_DO_ANO.map((f) => [f.id, f.data(2027)]));
    assert.equal(datas.natal, '2026-12-25');
    assert.equal(datas.pascoa, '2027-03-28');
    assert.equal(datas.padroeiros, '2027-06-29');
  });
});
