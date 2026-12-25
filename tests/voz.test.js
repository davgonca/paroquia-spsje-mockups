/* Leitura em voz alta: o que se diz, com que voz, e o que acontece quando algo a interrompe */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { diaLiturgico } from '../shared/calendario-liturgico.js';
import { comReferenciasPorExtenso, LEITURAS, referenciaPorExtenso } from '../shared/leituras.js';
import { criarLeitor, emFrases, ordinaisPorExtenso, vozPortuguesa } from '../shared/voz.js';

describe('referências ditas por extenso', () => {
  for (const [curta, dita] of [
    ['Lc 1, 57-66', 'Evangelho segundo São Lucas, capítulo 1, versículos 57 a 66'],
    ['Lc 1, 57-66.80', 'Evangelho segundo São Lucas, capítulo 1, versículos 57 a 66 e 80'],
    ['2 Sm 7, 1-5.8b-12.14a.16', 'Segundo Livro de Samuel, capítulo 7, versículos 1 a 5, 8 a 12, 14 e 16'],
    ['Is 7, 14', 'Livro de Isaías, capítulo 7, versículo 14'],
    ['Sl 24', 'Salmo 24'],
    ['Sl 113 B', 'Salmo 113 B'],
    ['At 6, 8-10; 7, 54-59', 'Atos dos Apóstolos, capítulo 6, versículos 8 a 10; capítulo 7, versículos 54 a 59'],
    ['1 Jo 1, 5–2, 2', 'Primeira Carta de São João, capítulo 1, do versículo 5 ao capítulo 2, versículo 2'],
    ['At 17, 15.22–18, 1', 'Atos dos Apóstolos, capítulo 17, versículo 15 e do versículo 22 ao capítulo 18, versículo 1'],
    ['Sir 3, 2-6.12-14 (ou Gn 15, 1-6; 21, 1-3)', 'Livro de Ben-Sirá, capítulo 3, versículos 2 a 6 e 12 a 14, ou, em alternativa, Livro do Génesis, capítulo 15, versículos 1 a 6; capítulo 21, versículos 1 a 3'],
    ['Gn 1, 1–2, 2 (e outras leituras da Vigília)', 'Livro do Génesis, capítulo 1, do versículo 1 ao capítulo 2, versículo 2, e outras leituras da Vigília']
  ]) {
    test(curta, () => assert.equal(referenciaPorExtenso(curta), dita));
  }

  test('nenhuma leitura carregada fica com abreviaturas, sinais ou letras de versículo', () => {
    for (const [iso, l] of Object.entries(LEITURAS)) {
      for (const curta of [l.primeira, l.salmo, l.segunda, l.evangelho].filter(Boolean)) {
        const dita = referenciaPorExtenso(curta);
        assert.match(dita, /^(?:Livro|Profecia|Primeir[oa]|Segund[oa]|Salmo|Atos|Carta|Evangelho)/, `${iso}: ${curta}`);
        assert.doesNotMatch(dita, /undefined|[–().-](?!Sir)|\d[a-d]/, `${iso}: ${dita}`);
      }
      const texto = comReferenciasPorExtenso(`${l.resumo} ${l.pergunta}`);
      assert.doesNotMatch(texto, /\d, \d/, `${iso}: ${texto}`);
    }
  });

  test('uma citação no meio do resumo também se diz por extenso', () => {
    assert.equal(comReferenciasPorExtenso('Na Missa da noite lê-se Lc 2, 1-14: os pastores.'),
      'Na Missa da noite lê-se o Evangelho segundo São Lucas, capítulo 2, versículos 1 a 14: os pastores.');
    assert.equal(comReferenciasPorExtenso('Lê-se 1 Cor 13, 1-13 e Rm 8, 31-39.'),
      'Lê-se a Primeira Carta de São Paulo aos Coríntios, capítulo 13, versículos 1 a 13 e a Carta de São Paulo aos Romanos, capítulo 8, versículos 31 a 39.');
    assert.equal(comReferenciasPorExtenso('Veja-se Is 53, 1-12 e At 2, 1-11.'),
      'Veja-se o Livro de Isaías, capítulo 53, versículos 1 a 12 e os Atos dos Apóstolos, capítulo 2, versículos 1 a 11.');
  });

  test('outros livros da Bíblia, salmos com versículos e siglas desconhecidas ficam legíveis', () => {
    assert.equal(referenciaPorExtenso('1 Tm 2, 1-8'), 'Primeira Carta de São Paulo a Timóteo, capítulo 2, versículos 1 a 8');
    assert.equal(referenciaPorExtenso('2 Jo 1, 4-9'), 'Segunda Carta de São João, capítulo 1, versículos 4 a 9');
    assert.equal(referenciaPorExtenso('Ct 2, 8-14'), 'Cântico dos Cânticos, capítulo 2, versículos 8 a 14');
    assert.equal(referenciaPorExtenso('1 Mac 4, 52-59'), 'Primeiro Livro dos Macabeus, capítulo 4, versículos 52 a 59');
    assert.equal(referenciaPorExtenso('Pr 31, 10-13'), 'Livro dos Provérbios, capítulo 31, versículos 10 a 13');
    assert.equal(referenciaPorExtenso('Sl 24, 4-5'), 'Salmo 24, versículos 4 a 5');
    assert.equal(referenciaPorExtenso('Xyz 1, 2-3'), 'Xyz, capítulo 1, versículos 2 a 3');
  });
});

describe('texto pronto a ouvir', () => {
  test('os ordinais dizem-se por extenso, no género certo', () => {
    assert.equal(ordinaisPorExtenso('Quarta-feira da 4.ª semana do Advento'), 'Quarta-feira da quarta semana do Advento');
    assert.equal(ordinaisPorExtenso('10.º Domingo e 34.ª semana do Tempo Comum'), 'décimo Domingo e trigésima quarta semana do Tempo Comum');
    for (const iso of Object.keys(LEITURAS)) assert.doesNotMatch(ordinaisPorExtenso(diaLiturgico(iso).nome), /\d/, iso);
  });

  test('o resumo parte-se em frases sem perder nem trocar uma letra', () => {
    assert.deepEqual(emFrases('«Se quiseres, podes curar-me.» Jesus estende a mão. Quem falta?'),
      ['«Se quiseres, podes curar-me.» ', 'Jesus estende a mão. ', 'Quem falta?']);
    assert.deepEqual(emFrases('Festa de S. Pedro e S. João na 2.ª feira. A N.ª Sr.ª do Livramento.'),
      ['Festa de S. Pedro e S. João na 2.ª feira. ', 'A N.ª Sr.ª do Livramento.']);
    /* Uma palavra que acaba como uma abreviatura («nós.», «Emaús.») fecha a frase na mesma */
    for (const fim of ['nós', 'Emaús', 'atrás', 'mês', 'avós', 'Jesus', 'pão', 'fé', 'pé']) {
      assert.deepEqual(emFrases(`Voltam ${fim}. Depois seguem.`), [`Voltam ${fim}. `, 'Depois seguem.'], fim);
    }
    for (const l of Object.values(LEITURAS)) {
      const frases = emFrases(l.resumo);
      for (const f of frases) assert.doesNotMatch(f, /\p{Ll}{2}[.!?] +\p{Lu}/u, 'duas frases numa só');
      assert.equal(frases.join(''), l.resumo);
      assert.ok(frases.every((f) => f.length < 260 && /\p{L}/u.test(f)), l.resumo);
    }
  });
});

describe('escolha da voz', () => {
  const voz = (name, lang, localService = true) => ({ name, lang, localService });

  test('portuguesa de Portugal primeiro, e de preferência a que vive no aparelho', () => {
    assert.equal(vozPortuguesa([voz('Ana', 'en-GB'), voz('Luciana', 'pt-BR'), voz('Raquel', 'pt-PT', false), voz('Joana', 'pt-PT')]).name, 'Joana');
    assert.equal(vozPortuguesa([voz('Luciana', 'pt-BR'), voz('Android', 'pt_PT')]).name, 'Android');
    assert.equal(vozPortuguesa([voz('Luciana', 'pt-BR'), voz('Raquel', 'pt-PT', false)]).name, 'Raquel');
    assert.equal(vozPortuguesa([voz('Ana', 'en-GB'), voz('Luciana', 'pt-BR')]).name, 'Luciana');
    /* No Linux a voz de Portugal diz só «pt»: reconhece-se pelo nome */
    assert.equal(vozPortuguesa([voz('Portuguese (Brazil)', 'pt-BR'), voz('Portuguese (Portugal)', 'pt')]).name, 'Portuguese (Portugal)');
    assert.equal(vozPortuguesa([voz('Ana', 'en-GB'), voz('Ptolomeu', 'ptx')]), null);
    assert.equal(vozPortuguesa([]), null);
  });
});

/* Uma voz a fingir: guarda o que lhe pedem e só acaba cada frase quando o teste manda */
function preparar(vozes = [{ name: 'Joana', lang: 'pt-PT', localService: true }]) {
  const ditas = [];
  const mudancas = [];
  let cancelamentos = 0;
  const sintese = {
    getVoices: () => vozes,
    speak(frase) { ditas.push(frase); },
    cancel() {
      cancelamentos += 1;
      const ultima = ditas.at(-1);
      if (ultima && !ultima.acabou) { ultima.acabou = true; ultima.onerror?.({ error: 'canceled' }); }
    }
  };
  class Frase { constructor(text) { this.text = text; } }
  const acabar = () => { const f = ditas.at(-1); f.acabou = true; f.onend(); };
  const leitor = criarLeitor({ sintese, Frase, aoMudar: (m) => mudancas.push(m) });
  return { leitor, ditas, acabar, sintese, ultima: () => mudancas.at(-1), cancelamentos: () => cancelamentos };
}

describe('leitor', () => {
  test('lê as frases por ordem, diz qual está a ler e no fim volta ao princípio', () => {
    const { leitor, ditas, acabar, ultima } = preparar();
    leitor.tocar(['Um.', 'Dois.']);
    assert.deepEqual(ultima(), { estado: 'a-ler', indice: 0, aviso: '' });
    assert.equal(ditas[0].lang, 'pt-PT');
    assert.equal(ditas[0].voice.name, 'Joana');
    acabar();
    assert.deepEqual(ultima(), { estado: 'a-ler', indice: 1, aviso: '' });
    acabar();
    assert.deepEqual(ultima(), { estado: 'parado', indice: -1, aviso: '' });
    assert.deepEqual(ditas.map((f) => f.text), ['Um.', 'Dois.']);
  });

  test('pausar e continuar repete a frase que ficou a meio; parar esquece-a', () => {
    const { leitor, ditas, acabar, ultima } = preparar();
    leitor.tocar(['Um.', 'Dois.']);
    acabar();
    leitor.pausar();
    assert.deepEqual(ultima(), { estado: 'em-pausa', indice: 1, aviso: '' });
    leitor.continuar();
    assert.deepEqual(ditas.map((f) => f.text), ['Um.', 'Dois.', 'Dois.']);
    leitor.parar();
    assert.deepEqual(ultima(), { estado: 'parado', indice: -1, aviso: '' });
    leitor.continuar();
    assert.equal(ditas.length, 3);
  });

  test('o fim atrasado de uma frase cancelada não faz avançar a leitura', () => {
    const { leitor, ditas, ultima } = preparar();
    leitor.tocar(['Um.', 'Dois.']);
    leitor.pausar();
    leitor.continuar();
    ditas[0].onend();
    assert.equal(ditas.length, 2);
    assert.equal(ultima().indice, 0);
  });

  test('mudar a velocidade a meio repete a frase nessa velocidade', async () => {
    const { leitor, ditas, ultima } = preparar();
    leitor.tocar(['Um.']);
    assert.equal(ditas[0].rate, 1);
    leitor.irDevagar(true);
    await new Promise((r) => { setTimeout(r, 200); });
    assert.equal(ditas.length, 2);
    assert.ok(ditas[1].rate < 0.85);
    assert.equal(ultima().estado, 'a-ler');
    leitor.irDevagar(false);
    leitor.parar();
    await new Promise((r) => { setTimeout(r, 200); });
    assert.equal(ditas.length, 2, 'parar logo a seguir não deixa uma frase à solta');
  });

  test('sem voz portuguesa não lê com sotaque estrangeiro: avisa', () => {
    const { leitor, ditas, ultima } = preparar([{ name: 'Ana', lang: 'en-GB', localService: true }]);
    leitor.tocar(['Um.']);
    assert.equal(ditas.length, 0);
    assert.deepEqual(ultima(), { estado: 'parado', indice: -1, aviso: 'sem-voz' });
  });

  test('se o aparelho ainda não mostrou as vozes, pede português de Portugal', () => {
    const { leitor, ditas } = preparar([]);
    leitor.tocar(['Um.']);
    assert.equal(ditas[0].lang, 'pt-PT');
    assert.equal(ditas[0].voice, undefined);
  });

  test('se as vozes chegam depois sem português, para e avisa em vez de continuar noutra língua', () => {
    const vozes = [];
    const { leitor, ditas, acabar, ultima } = preparar(vozes);
    leitor.tocar(['Um.', 'Dois.']);
    assert.equal(ditas.length, 1);
    vozes.push({ name: 'English', lang: 'en-US', localService: true });
    acabar();
    assert.equal(ditas.length, 1);
    assert.deepEqual(ultima(), { estado: 'parado', indice: -1, aviso: 'sem-voz' });
  });

  test('arrancar do estado parado não chama cancel() antes de speak() e salta frases vazias', () => {
    const { leitor, ditas, ultima, cancelamentos } = preparar();
    leitor.tocar(['', '   ', 'Frase válida.']);
    assert.equal(cancelamentos(), 0);
    assert.equal(ditas.length, 1);
    assert.equal(ditas[0].text, 'Frase válida.');
    assert.deepEqual(ultima(), { estado: 'a-ler', indice: 2, aviso: '' });
  });

  test('um erro da voz para a leitura com aviso; uma interrupção do telemóvel fica em pausa', () => {
    const { leitor, ditas, ultima } = preparar();
    leitor.tocar(['Um.']);
    ditas[0].onerror({ error: 'synthesis-failed' });
    assert.deepEqual(ultima(), { estado: 'parado', indice: -1, aviso: 'falhou' });
    leitor.tocar(['Um.', 'Dois.']);
    ditas[1].onerror({ error: 'interrupted' });
    assert.deepEqual(ultima(), { estado: 'em-pausa', indice: 0, aviso: '' });
  });

  test('uma voz que nunca começa não deixa a pessoa à espera em silêncio', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { leitor, ditas, ultima } = preparar();
    leitor.tocar(['Um.', 'Dois.']);
    ditas[0].onstart();
    t.mock.timers.tick(60000);
    assert.equal(ultima().estado, 'a-ler', 'uma frase que já começou pode ser comprida');
    ditas[0].onend();
    t.mock.timers.tick(60000);
    assert.deepEqual(ultima(), { estado: 'parado', indice: -1, aviso: 'falhou' });
  });
});
