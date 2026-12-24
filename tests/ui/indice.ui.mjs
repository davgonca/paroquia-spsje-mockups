/* Página inicial: horários certos em cada dia e folha «Dar opinião» */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { comPagina } from './apoio.mjs';

const opcao = (p, nome, valor) => p.locator(`label:has(input[name="${nome}"])`, { hasText: valor });

describe('página inicial', { concurrency: 4 }, () => {
  /* O computador de quem visita está noutro fuso: a hora certa é sempre a de Lisboa */
  for (const [quando, agora, missa, lausperene] of [
    ['terça à tarde', '2026-12-22T15:00:00Z', 'Hoje às 19h00', '10h40–18h45'],
    ['terça à noite', '2026-12-22T21:00:00Z', 'Amanhã às 10h00', '10h40–18h45'],
    ['domingo entre Missas', '2026-12-20T10:15:00Z', 'Hoje às 11h30', '17h00–18h45'],
    ['1.º sábado do mês', '2027-01-02T09:00:00Z', 'Hoje às 10h00', '17h00–18h45'],
    ['2.º sábado do mês', '2027-01-09T09:00:00Z', 'Hoje às 19h00', '17h00–18h45'],
    ['segunda no horário de verão, 19h30', '2027-07-05T18:30:00Z', 'Amanhã às 19h00', '10h00–13h00 e 17h00–18h45']
  ]) {
    test(`próxima Missa e Lausperene: ${quando}`, () => comPagina({ agora, timezoneId: 'America/New_York' }, async (p) => {
      const mostrados = async (tipo) => [...new Set(await p.locator(`[data-hoje=${tipo}]`).allTextContents())];
      assert.deepEqual(await mostrados('missa'), [missa]);
      assert.deepEqual(await mostrados('lausperene'), [lausperene]);
    }));
  }

  test('«Dar opinião» prepara o texto para copiar e não envia nem guarda nada', () => comPagina({
    largura: 390, permissions: ['clipboard-read', 'clipboard-write']
  }, async (p) => {
    await p.getByRole('tab', { name: 'Dar opinião' }).click();
    await p.click('#btn-copiar');
    assert.match(await p.locator('#opiniao-estado').textContent(), /^Responda a pelo menos/);
    const pedidos = [];
    p.on('request', (r) => pedidos.push(r.url()));
    await opcao(p, 'q1-segunda', '2. Casa Comum').click();
    await opcao(p, 'q1-primeira', '2. Casa Comum').click();
    assert.equal(await p.locator('input[name=q1-segunda][value^="2."]').isChecked(), false, 'a mesma proposta não conta duas vezes');
    await opcao(p, 'q3', 'Horários').click();
    await opcao(p, 'q3', 'Boletim').click();
    assert.equal(await p.locator('input[name=q3]:disabled').count(), 3, 'no máximo duas prioridades');
    await p.fill('#q1-porque', 'É calma & "bonita"');
    await p.click('#btn-copiar');
    await p.locator('#opiniao-estado', { hasText: 'Respostas copiadas' }).waitFor();
    const copiado = await p.evaluate(() => navigator.clipboard.readText());
    assert.match(copiado, /Primeira escolha: 2\. Casa Comum/);
    assert.match(copiado, /É calma & "bonita"/);
    assert.deepEqual(pedidos, []);
    assert.equal(await p.evaluate(() => localStorage.length + sessionStorage.length), 0);
  }));

  test('«Dar opinião» deixa o texto selecionado quando não consegue copiar', () => comPagina({
    preparar: () => Object.defineProperty(navigator, 'clipboard', { value: undefined })
  }, async (p) => {
    await p.getByRole('tab', { name: 'Dar opinião' }).click();
    await p.fill('#q4', 'x');
    await p.click('#btn-copiar');
    await p.locator('#opiniao-estado', { hasText: 'Não foi possível' }).waitFor();
    assert.equal(await p.evaluate(() => document.activeElement.id), 'opiniao-texto');
  }));

  test('a miniatura da proposta 5 mostra a pintura do dia, também nas festas', async () => {
    await Promise.all([['2027-06-24', 'sao-joao'], ['2027-06-30', 'comum']].map(([dia, figura]) => comPagina({ agora: `${dia}T10:00:00Z` }, async (p) => {
      const fontes = await p.locator('[data-figura-do-tempo]').evaluateAll((imgs) => imgs.map((img) => img.getAttribute('src')));
      assert.deepEqual([...new Set(fontes)], [`img/painel/${figura}.webp`], dia);
    })));
  });
});
