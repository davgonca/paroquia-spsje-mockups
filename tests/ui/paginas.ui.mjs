/* Todas as páginas, todos os separadores, em três larguras e com letra normal e maior */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGINAS } from '../apoio-paginas.js';
import { comPagina, verificarVista } from './apoio.mjs';

const tamanhoDaLetra = (p) => p.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
const botaoTexto = (p) => p.getByRole('button', { name: /^Texto maior/ });

describe('páginas', { concurrency: 4 }, () => {
  for (const caminho of PAGINAS) {
    for (const largura of [320, 390, 1440]) {
      for (const maior of [false, true]) {
        test(`${caminho} a ${largura}px, letra ${maior ? 'maior' : 'normal'}`, async () => {
          await comPagina({ caminho, largura, reducedMotion: 'reduce' }, async (p) => {
            if (maior) await botaoTexto(p).click();
            const separadores = await p.getByRole('tab').all();
            for (const separador of separadores.length ? separadores : [null]) {
              await separador?.click();
              await p.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
              await verificarVista(p, (await separador?.textContent())?.trim() ?? 'página inteira');
            }
          });
        });
      }
    }

    test(`${caminho}: «Texto maior» aumenta e volta atrás`, async () => {
      await comPagina({ caminho }, async (p) => {
        const antes = await tamanhoDaLetra(p);
        await botaoTexto(p).click();
        assert.ok(await tamanhoDaLetra(p) >= antes * 1.15);
        await botaoTexto(p).click();
        assert.equal(await tamanhoDaLetra(p), antes);
      });
    });

    test(`${caminho}: «Pausar movimento» para tudo o que se mexe`, async () => {
      await comPagina({ caminho, reducedMotion: 'no-preference' }, async (p) => {
        await p.getByRole('button', { name: 'Pausar movimento' }).click();
        await p.getByRole('button', { name: 'Retomar movimento' }).waitFor();
        const aMexer = await p.evaluate(() => document.getAnimations()
          .filter((a) => a.playState === 'running' && a.effect.getComputedTiming().duration > 1).length);
        assert.equal(aMexer, 0);
      });
    });

    test(`${caminho}: a primeira tecla Tab oferece «Saltar para…»`, async () => {
      await comPagina({ caminho }, async (p) => {
        await p.keyboard.press('Tab');
        assert.match(await p.evaluate(() => document.activeElement.textContent), /^\s*Saltar para/);
      });
    });
  }
});
