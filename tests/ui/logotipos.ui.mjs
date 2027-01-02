/* O logótipo da paróquia e os símbolos dos movimentos nas páginas */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGINAS } from '../apoio-paginas.js';
import { abrirSalaDe, comPagina } from './apoio.mjs';
import { LOGOTIPOS_MOVIMENTOS, MOVIMENTOS } from '../../shared/paroquia-data.js';

const PROPOSTAS = PAGINAS.filter((p) => p.startsWith('propostas/'));

/* Uma imagem conta como vista quando tem tamanho e o ficheiro abriu mesmo */
const medir = (img) => img.evaluate(async (e) => {
  e.scrollIntoView({ block: 'center', behavior: 'instant' });
  await e.decode();
  const { width, height } = e.getBoundingClientRect();
  return { largura: width, altura: height, proporcao: (width / height) / (e.naturalWidth / e.naturalHeight), ficheiro: new URL(e.currentSrc).pathname.split('/').pop() };
});

/* Luz do fundo que está mesmo por trás do logótipo, de 0 (preto) a 1 (branco) */
const luzDoFundo = (img) => img.evaluate((e) => {
  for (let x = e.parentElement; x; x = x.parentElement) {
    const [r, g, b, a = 1] = getComputedStyle(x).backgroundColor.match(/[\d.]+/g).map(Number);
    if (a > 0.5) return (r + g + b) / 765;
  }
  return 1;
});

describe('logótipo da paróquia', { concurrency: 4 }, () => {
  for (const caminho of PROPOSTAS) {
    for (const largura of [390, 1280]) {
      test(`${caminho} (${largura}px): verdadeiro no cabeçalho e no rodapé, na cor que se vê sobre o fundo`, () => comPagina({ caminho, largura, reducedMotion: 'reduce' }, async (p) => {
        const logos = p.locator('img.logo-paroquia');
        assert.equal(await logos.count(), 2);
        for (const [logo, minimo] of [[logos.nth(0), 60], [logos.nth(1), 130]]) {
          const { altura, proporcao, ficheiro } = await medir(logo);
          assert.ok(altura >= minimo, `${ficheiro}: ${altura}px`);
          assert.ok(Math.abs(proporcao - 1) < 0.02, `${ficheiro}: deformado (${proporcao})`);
          assert.equal(ficheiro, await luzDoFundo(logo) < 0.5 ? 'logo-paroquia-completo-branco.svg' : 'logo-paroquia-completo.svg');
        }
      }));
    }

    test(`${caminho}: na impressão sai um só logótipo, escuro sobre o papel branco`, () => comPagina({ caminho, reducedMotion: 'reduce' }, async (p) => {
      await p.emulateMedia({ media: 'print' });
      const logos = await p.locator('img.logo-paroquia').evaluateAll((imgs) => imgs.filter((e) => e.checkVisibility())
        .map((e) => ({ branco: e.src.includes('branco'), filtro: getComputedStyle(e).filter })));
      assert.equal(logos.length, 1);
      assert.equal(logos[0].filtro, logos[0].branco ? 'invert(1)' : 'none');
    }));
  }
});

describe('símbolos dos movimentos', { concurrency: 4 }, () => {
  for (const caminho of PROPOSTAS) {
    test(`${caminho}: cada cartão mostra o símbolo do seu movimento, inteiro e sem repetir o nome aos leitores de ecrã`, () => comPagina({ caminho, reducedMotion: 'reduce' }, async (p) => {
      await abrirSalaDe(p, '[data-bloco="movimentos"]');
      assert.equal(await p.locator('.movimento-cartao').count(), MOVIMENTOS.length);
      for (const { id, nome } of MOVIMENTOS) {
        const img = p.locator(`.movimento-cartao[data-movimento-id="${id}"] img`);
        assert.equal(await img.count(), LOGOTIPOS_MOVIMENTOS[id] ? 1 : 0, nome);
        if (!LOGOTIPOS_MOVIMENTOS[id]) continue;
        const { altura, proporcao, ficheiro } = await medir(img);
        assert.equal(ficheiro, `${id}.webp`);
        assert.ok(altura >= 50 && Math.abs(proporcao - 1) < 0.02, `${nome}: ${altura}px, ${proporcao}`);
        assert.equal(await img.getAttribute('alt'), '');
      }
    }));
  }

  test('quem já tinha aberto o site com a lista antiga passa a ver os grupos novos', () => comPagina({
    caminho: 'propostas/casa-comum/index.html',
    preparar: () => {
      if (sessionStorage.preparado) return;
      sessionStorage.preparado = 'sim';
      addEventListener('DOMContentLoaded', () => {
        const antigo = { id: 'coro-paroquial', nome: 'Coro Paroquial', resumo: 'Animação litúrgica e canto nas celebrações dominicais e solenidades (exemplo a confirmar).', categoria: 'Liturgia', exemplo: true, email: '' };
        import(new URL('../../shared/motor-paroquia.js', location.href)).then((m) => {
          const { movimentosEdicao, ...estado } = m.estadoInicial(new Date());
          localStorage.setItem(m.CHAVE, JSON.stringify({ ...estado, movimentos: [...estado.movimentos.slice(0, 8), antigo] }));
        });
      });
    }
  }, async (p) => {
    await p.waitForFunction(() => localStorage.getItem('paroquia_spsje_demo_v1'));
    await p.reload({ waitUntil: 'networkidle' });
    const nomes = await p.locator('.movimento-nome').allTextContents();
    assert.ok(nomes.includes('Legião de Maria') && nomes.includes('Grupos de Vida'));
    assert.ok(!nomes.includes('Coro Paroquial'));
  }));

  test('a página das cinco propostas mostra os mesmos movimentos, e os filtros funcionam', () => comPagina({ caminho: 'index.html', reducedMotion: 'reduce' }, async (p) => {
    await p.click('#tab-p3');
    const nomes = p.locator('.mov-item:visible strong');
    assert.deepEqual(await nomes.allTextContents(), MOVIMENTOS.map((m) => m.nome));
    await p.click('[data-mov-filter="caridade"]');
    assert.deepEqual((await nomes.allTextContents()).sort(), ['Conferência Vicentina N.ª Sr.ª das Graças', 'Mar Solidário', 'Movimento de Apoio a Doentes']);
  }));

  test('a página das cinco propostas acompanha o que o Cartório muda, sem perder o filtro escolhido', () => comPagina({ caminho: 'index.html', reducedMotion: 'reduce' }, async (p, ctx) => {
    await p.click('#tab-p3');
    await p.click('[data-mov-filter="caridade"]');
    const cartorio = await ctx.newPage();
    await cartorio.goto(p.url());
    await cartorio.evaluate(async () => {
      const m = await import('./shared/motor-paroquia.js');
      let estado = m.estadoInicial(new Date());
      estado = m.guardarMovimento(estado, { id: 'mar-solidario', nome: 'Mar Solidário renovado (Exemplo)', resumo: 'Texto novo (Exemplo).' });
      estado = m.guardarMovimento(estado, { id: '', nome: 'Grupo de caridade novo (Exemplo)', resumo: 'Criado agora (Exemplo).', categoria: 'Caridade e Ação Social' });
      estado = m.guardarMovimento(estado, { id: '', nome: 'Grupo de liturgia novo (Exemplo)', resumo: 'Criado agora (Exemplo).', categoria: 'Liturgia' });
      localStorage.setItem(m.CHAVE, JSON.stringify(estado));
    });
    const nomes = p.locator('.mov-item:visible strong');
    await nomes.filter({ hasText: 'Mar Solidário renovado (Exemplo)' }).waitFor();
    assert.deepEqual((await nomes.allTextContents()).sort(), ['Conferência Vicentina N.ª Sr.ª das Graças', 'Grupo de caridade novo (Exemplo)', 'Mar Solidário renovado (Exemplo)', 'Movimento de Apoio a Doentes']);
    assert.equal(await p.locator('[data-mov-filter="caridade"]').getAttribute('aria-pressed'), 'true');
    await p.click('[data-mov-filter="todos"]');
    assert.equal(await p.locator('.mov-item:visible').count(), MOVIMENTOS.length + 2);
    await cartorio.close();
  }));

  for (const [largura, maior] of [[320, true], [768, false], [768, true], [900, true], [1024, true], [1280, false]]) {
    test(`na página das cinco propostas, os textos cabem no cartão a ${largura}px, letra ${maior ? 'maior' : 'normal'}`, () => comPagina({ caminho: 'index.html', largura, reducedMotion: 'reduce' }, async (p) => {
      if (maior) await p.click('#btn-texto');
      await p.click('#tab-p3');
      const fora = await p.locator('.mov-item').evaluateAll((cartoes) => cartoes.filter((c) => {
        const limite = c.getBoundingClientRect().right;
        return [...c.querySelectorAll('*')].some((e) => {
          const texto = document.createRange();
          texto.selectNodeContents(e);
          return Math.max(e.getBoundingClientRect().right, texto.getBoundingClientRect().right) > limite + 0.5;
        });
      }).map((c) => c.querySelector('strong').textContent));
      assert.deepEqual(fora, []);
    }));
  }
});
