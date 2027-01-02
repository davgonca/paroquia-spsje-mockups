/* Botão «Ouvir» nas leituras da proposta 5, com uma voz a fingir que o teste manda acabar */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { comPagina, verificarVista } from './apoio.mjs';

/* Corre na página, antes de tudo: cada frase pedida fica guardada até o teste chamar vozFalsa.acabar() */
const comVozes = (lingua) => `(() => {
  const ditas = [];
  const vozes = [{ name: 'Voz', lang: '${lingua}', localService: true }];
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  Object.defineProperty(window, 'speechSynthesis', { value: {
    getVoices: () => vozes,
    speak(f) { ditas.push(f); f.onstart?.(); },
    cancel() { const f = ditas.at(-1); if (f && !f.acabou) { f.acabou = true; f.onerror?.({ error: 'canceled' }); } }
  } });
  window.vozFalsa = {
    ditas: () => ditas.map((f) => f.text),
    ritmos: () => ditas.map((f) => f.rate),
    calada: () => ditas.every((f) => f.acabou),
    acabar() { const f = ditas.at(-1); f.acabou = true; f.onend(); }
  };
})()`;

const caminho = 'propostas/painel-de-azulejos/index.html#sala-leituras';
const NATAL = { caminho, largura: 390, altura: 664, reducedMotion: 'reduce', agora: '2026-12-24T10:00:00Z', preparar: comVozes('pt-PT') };
const botao = (p, nome) => p.locator('#ouvir').getByRole('button', { name: nome, exact: true });
const ditas = (p) => p.evaluate(() => window.vozFalsa.ditas());
const acabar = (p) => p.evaluate(() => window.vozFalsa.acabar());
const aLer = (p) => p.locator('#leituras-corpo [data-a-ler]');

describe('ouvir as leituras', { concurrency: 4 }, () => {
  test('lê o dia, as leituras por extenso, o resumo e a pergunta, e mostra a frase que está a ler', () => comPagina(NATAL, async (p) => {
    assert.deepEqual(await ditas(p), [], 'nada começa sozinho');
    assert.equal(await botao(p, 'Parar').isVisible(), false);
    await botao(p, 'Ouvir').click();
    assert.equal(await aLer(p).textContent(), 'Quinta-feira, 24 de dezembro');
    for (let i = 0; i < 6; i += 1) await acabar(p);
    assert.deepEqual(await ditas(p), [
      'Quinta-feira, 24 de dezembro',
      'Quinta-feira da quarta semana do Advento',
      'Primeira leitura: Segundo Livro de Samuel, capítulo 7, versículos 1 a 5, 8 a 12, 14 e 16',
      'Salmo 88',
      'Evangelho segundo São Lucas, capítulo 1, versículos 67 a 79',
      'Em poucas palavras',
      'Zacarias canta: Deus não se esqueceu do seu povo.'
    ]);
    assert.equal((await aLer(p).textContent()).trim(), 'Zacarias canta: Deus não se esqueceu do seu povo.');
    await acabar(p);
    await acabar(p);
    assert.equal((await ditas(p)).at(-1), 'A quem posso levar hoje um pouco de luz?');
    await acabar(p);
    assert.equal(await aLer(p).count(), 0);
    assert.equal(await botao(p, 'Ouvir').isVisible(), true);
    assert.equal(await botao(p, 'Parar').isVisible(), false);
  }));

  test('pausar, continuar e parar com o teclado, sem perder o lugar', () => comPagina(NATAL, async (p) => {
    await botao(p, 'Ouvir').focus();
    await p.keyboard.press('Enter');
    await acabar(p);
    await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(() => window.vozFalsa.calada()), true);
    assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Continuar');
    assert.equal(await aLer(p).count(), 1);
    await p.keyboard.press('Enter');
    assert.deepEqual((await ditas(p)).slice(1), Array(2).fill('Quinta-feira da quarta semana do Advento'));
    await botao(p, 'Parar').focus();
    await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Ouvir');
    assert.equal(await p.evaluate(() => window.vozFalsa.calada()), true);
  }));

  test('«Mais devagar» vale logo e fica para o resto da visita', () => comPagina(NATAL, async (p) => {
    await botao(p, 'Ouvir').click();
    await botao(p, 'Mais devagar').click();
    assert.equal(await botao(p, 'Mais devagar').getAttribute('aria-pressed'), 'true');
    await p.waitForFunction(() => window.vozFalsa.ritmos().length === 2);
    await p.click('#leituras-depois');
    await botao(p, 'Ouvir').click();
    assert.deepEqual(await p.evaluate(() => window.vozFalsa.ritmos()), [1, 0.75, 0.75]);
  }));

  test('cala-se ao mudar de dia e ao sair da sala', () => comPagina(NATAL, async (p) => {
    await botao(p, 'Ouvir').click();
    await p.click('#leituras-depois');
    assert.equal(await p.evaluate(() => window.vozFalsa.calada()), true);
    await botao(p, 'Ouvir').click();
    assert.equal((await ditas(p)).at(-1), 'Sexta-feira, 25 de dezembro');
    await p.locator('#sala-leituras [data-voltar]').click();
    await p.locator('[data-azulejo="leituras"]').waitFor();
    assert.equal(await p.evaluate(() => window.vozFalsa.calada()), true);
  }));

  test('uma mudança feita noutro separador não interrompe a leitura', () => comPagina(NATAL, async (p) => {
    await botao(p, 'Ouvir').click();
    await p.evaluate(() => window.dispatchEvent(new StorageEvent('storage', { key: 'paroquia_spsje_vela' })));
    assert.equal(await aLer(p).count(), 1);
    assert.equal(await p.evaluate(() => window.vozFalsa.calada()), false);
  }));

  test('a oração em áudio do Passo a Rezar aparece no seu dia, mas não em dias ainda por publicar', () => comPagina(NATAL, async (p) => {
    const oracao = p.locator('#leituras-corpo').getByRole('link', { name: /Passo a Rezar/ });
    assert.equal(await oracao.getAttribute('href'), 'https://passo-a-rezar.net/reprodutor/2026-12-24');
    for (let i = 0; i < 7; i += 1) await p.click('#leituras-depois');
    assert.equal(await oracao.getAttribute('href'), 'https://passo-a-rezar.net/reprodutor/2026-12-31');
    await p.click('#leituras-depois');
    assert.equal(await oracao.count(), 0);
  }));

  test('sem voz portuguesa explica-se; sem leituras ou sem suporte não há botão', async () => {
    await Promise.all([
      comPagina({ ...NATAL, preparar: comVozes('en-GB') }, async (p) => {
        await botao(p, 'Ouvir').click();
        assert.match(await p.locator('#ouvir-aviso').textContent(), /voz em português/);
        assert.deepEqual(await ditas(p), []);
      }),
      comPagina({ ...NATAL, agora: '2027-07-14T10:00:00Z' }, async (p) => {
        assert.equal(await p.locator('#ouvir').isVisible(), false);
        assert.equal(await p.locator('#ouvir-nota').isVisible(), false);
      }),
      comPagina({ ...NATAL, preparar: 'delete window.speechSynthesis; delete Window.prototype.speechSynthesis;' }, async (p) => {
        assert.equal(await p.locator('#ouvir').isVisible(), false);
        assert.match(await p.locator('#ouvir-nota').textContent(), /navegador não consegue ler/);
      })
    ]);
  });

  for (const largura of [320, 390, 1280]) {
    for (const maior of [false, true]) {
      test(`a frase lida e os botões ficam sempre à vista a ${largura}px, letra ${maior ? 'maior' : 'normal'}`, () => comPagina({ ...NATAL, largura, agora: '2026-12-27T10:00:00Z' }, async (p) => {
        if (maior) await p.click('#btn-texto');
        await verificarVista(p, 'antes de ouvir');
        await botao(p, 'Ouvir').click();
        for (let i = 0; i < 30 && await aLer(p).count(); i += 1) {
          const { frase, comandos, altura } = await p.evaluate(() => {
            const caixa = (s) => { const { top, bottom } = document.querySelector(s).getBoundingClientRect(); return { top, bottom }; };
            return { frase: caixa('[data-a-ler]'), comandos: caixa('#ouvir'), altura: window.innerHeight };
          });
          assert.ok(comandos.top >= -1 && comandos.bottom <= altura, `botões fora do ecrã na frase ${i}: ${JSON.stringify(comandos)}`);
          assert.ok(frase.top >= comandos.bottom - 1 && frase.bottom <= altura + 1, `frase ${i} tapada: ${JSON.stringify({ frase, comandos })}`);
          if (i === 8) await verificarVista(p, 'a ouvir');
          await acabar(p);
        }
        assert.equal((await ditas(p)).at(-1), 'Que avô, avó ou vizinho posso visitar esta semana?');
      }));
    }
  }
});

describe('ouvir como a paróquia se organiza', { concurrency: 4 }, () => {
  const ORGANIZACAO = { ...NATAL, caminho: 'propostas/painel-de-azulejos/index.html#sala-organizacao' };
  const grupo = (p) => p.locator('#ouvir-organizacao');

  test('abre as áreas e lê tudo por ordem, com os dias por extenso', () => comPagina(ORGANIZACAO, async (p) => {
    assert.deepEqual(await ditas(p), [], 'nada começa sozinho');
    await grupo(p).getByRole('button', { name: 'Ouvir', exact: true }).click();
    assert.equal(await p.locator('#organizacao details:not([open])').count(), 0);
    assert.equal(await p.locator('#organizacao [data-a-ler]').textContent(), 'O Pároco');
    while (!await p.evaluate(() => window.vozFalsa.calada())) await acabar(p);
    const tudo = await ditas(p);
    assert.deepEqual(tudo.slice(0, 8), ['O Pároco', 'Conselho Pastoral', 'Secretariado Permanente', 'Conselho Económico', 'Pastorais', 'Evangelização', 'Familiar', 'Famílias com Vida']);
    for (const dita of ['Conferência Vicentina Nossa Senhora das Graças', 'Frei Miguel Negreiros, à terça-feira', 'Grupo I, à sexta-feira', 'Associação Cultural das Areias']) assert.ok(tudo.includes(dita), dita);
    assert.match(tudo.at(-1), /^O Cartório atende de segunda a sexta-feira/);
  }));

  test('cala-se ao sair da sala', () => comPagina(ORGANIZACAO, async (p) => {
    await grupo(p).getByRole('button', { name: 'Ouvir', exact: true }).click();
    await p.locator('#sala-organizacao [data-voltar]').click();
    await p.locator('[data-azulejo="movimentos"]').waitFor();
    assert.equal(await p.evaluate(() => window.vozFalsa.calada()), true);
  }));

  test('a ler, a 320px e com letra maior, a página continua em ordem', () => comPagina({ ...ORGANIZACAO, largura: 320 }, async (p) => {
    await p.click('#btn-texto');
    await grupo(p).getByRole('button', { name: 'Ouvir', exact: true }).click();
    await verificarVista(p, 'organização a ler');
  }));
});
