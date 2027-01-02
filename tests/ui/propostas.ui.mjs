/* Comportamento comum às 5 propostas e ao índice: horários vivos, formulário, Boletim, impressão e telemóvel */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTACTOS, LIGACOES_MAPA } from '../../shared/paroquia-data.js';
import { PAGINAS } from '../apoio-paginas.js';
import { abrirSalaDe, BASE, comPagina, verificarVista } from './apoio.mjs';

const PROPOSTAS = PAGINAS.filter((p) => p.startsWith('propostas/'));
const CASA = 'propostas/casa-comum/index.html';
const CHAVE = 'paroquia_spsje_demo_v1';
const semArmazenamento = () => Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } });

/* Faz no Painel do Cartório, noutro separador, uma alteração que as páginas abertas recebem ao vivo */
async function noCartorio(ctx, usar) {
  const painel = await ctx.newPage();
  await painel.clock.setFixedTime(new Date('2026-12-22T15:00:00Z'));
  await painel.goto(`${BASE}cartorio/index.html`, { waitUntil: 'networkidle' });
  await painel.click('#tab-conteudos');
  await usar(painel);
  await painel.close();
}

async function criarEspecial(painel, data, nome, missas) {
  await painel.fill('#e-data', data);
  await painel.fill('#e-nome', nome);
  await painel.fill('#e-missas', missas);
  await painel.click('#e-guardar');
}

/* Contraste de cada texto visível com o fundo opaco mais próximo */
const contrasteMinimo = (p) => p.evaluate(() => {
  const cor = (texto) => { const [r, g, b, a = 1] = texto.match(/[\d.]+/g).map(Number); return { rgb: [r, g, b], a }; };
  const luz = ({ rgb }) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
  const fundo = (e) => { for (let x = e; x; x = x.parentElement) { const c = cor(getComputedStyle(x).backgroundColor); if (c.a > 0.5) return c; } return { rgb: [255, 255, 255] }; };
  const palidos = [];
  for (const e of document.querySelectorAll('body *')) {
    if (!e.checkVisibility() || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const [a, b] = [luz(cor(getComputedStyle(e).color)), luz(fundo(e))].sort((x, y) => y - x);
    if ((a + 0.05) / (b + 0.05) < 7) palidos.push(`${e.className || e.tagName}: ${e.textContent.trim().slice(0, 30)}`);
  }
  return palidos;
});

describe('horários vivos', { concurrency: 4 }, () => {
  test('no dia de Natal o Cartório aparece fechado em todas as páginas', async () => {
    for (const caminho of ['index.html', ...PROPOSTAS]) {
      await comPagina({ caminho, agora: '2026-12-25T11:00:00Z' }, async (p) => {
        assert.doesNotMatch(await p.locator('body').textContent(), /Aberto agora/, caminho);
      });
    }
  });

  for (const caminho of ['index.html', ...PROPOSTAS]) {
    test(`${caminho}: na véspera e no dia de Natal diz que o horário está por confirmar, sem dar horas`, async () => {
      await comPagina({ caminho, agora: '2026-12-24T11:00:00Z' }, async (p) => {
        const texto = await p.locator('body').textContent();
        assert.match(texto, /Hoje, Véspera de Natal: horário a confirmar/);
        assert.doesNotMatch(texto, /Hoje às|Hoje na Igreja Paroquial: Missa|\(Hoje\)|Aberto agora|Fechado (?:agora|neste momento|· abre)/);
        assert.match(texto, /Véspera de Natal \([^)]*24[^)]*\): ?Horário a confirmar com a paróquia/);
        assert.match(texto, /Natal \([^)]*25[^)]*\): ?Horário a confirmar com a paróquia/);
        const etiquetaCartorio = p.locator('[data-bloco="hoje"] .etiqueta', { hasText: 'Horário a confirmar' });
        if (await etiquetaCartorio.count()) {
          assert.match(await etiquetaCartorio.first().getAttribute('class'), /etiqueta--ouro/);
          assert.doesNotMatch(await etiquetaCartorio.first().getAttribute('class'), /etiqueta--fechado/);
        }
        const estadoVivo = p.locator('[data-vivo="cartorio-estado"]');
        if (await estadoVivo.count()) {
          assert.equal(await estadoVivo.first().getAttribute('data-aberto'), 'por-confirmar');
        }
      });
      await comPagina({ caminho, agora: '2026-12-25T09:00:00Z' }, async (p) => {
        const texto = await p.locator('body').textContent();
        assert.match(texto, /Hoje, Natal: horário a confirmar/);
        assert.doesNotMatch(texto, /Hoje às|Hoje na Igreja Paroquial: Missa|\(Hoje\)/);
      });
    });
  }

  test('na noite anterior a um dia por confirmar, o Cartório não promete que abre amanhã', async () => {
    for (const caminho of ['index.html', CASA]) {
      await comPagina({ caminho, agora: '2026-12-23T19:00:00Z' }, async (p) => {
        const texto = await p.locator('body').textContent();
        assert.doesNotMatch(texto, /abre amanhã \(a confirmar\)|Próxima abertura: amanhã, a confirmar/, caminho);
        assert.match(texto, /amanhã: (?:horário )?a confirmar/i, caminho);
      });
    }
  });

  for (const caminho of ['index.html', ...PROPOSTAS]) {
    test(`${caminho}: na Sexta-feira Santa diz que não há Missa e não a anuncia como próxima`, () => comPagina({ caminho, agora: '2027-03-26T09:00:00Z' }, async (p) => {
      const texto = await p.locator('body').textContent();
      assert.match(texto, /Sexta-feira Santa \([^)]*26[^)]*\): ?Não há Missa\. Celebração da Paixão a confirmar com a paróquia/);
      assert.match(texto, /Amanhã, Sábado Santo: horário a confirmar/);
      assert.doesNotMatch(texto, /Hoje, Sexta-feira Santa|Hoje às|Hoje na Igreja Paroquial: Missa/);
    }));
  }

  test('na Sexta-feira Santa nem o formulário nem o Cartório deixam marcar uma Missa', async () => {
    await comPagina({ caminho: CASA, agora: '2027-03-22T09:00:00Z' }, async (p) => {
      await p.fill('#pedido-data', '2027-03-26');
      assert.match(await p.locator('#pedido-hora').textContent(), /Sexta-feira Santa: não há Missa/);
      await p.locator('.pedido-alerta--info', { hasText: 'Na Sexta-feira Santa não há Missa' }).waitFor();
    });
    await comPagina({ caminho: 'cartorio/index.html', agora: '2027-03-22T09:00:00Z' }, async (p) => {
      await p.evaluate(() => {
        const data = document.getElementById('i-data');
        data.value = '2027-03-26';
        data.dispatchEvent(new Event('input', { bubbles: true }));
      });
      assert.match(await p.locator('#i-missa').textContent(), /Sexta-feira Santa: não há Missa/);
      assert.match(await p.locator('.previa-semana').textContent(), /Sexta-feira SantaMissas: não há/);
    });
  });

  test('um ano escrito só com dois algarismos não rebenta o formulário nem o Cartório', async () => {
    const escrever = (p, id) => p.evaluate((campo) => {
      const data = document.getElementById(campo);
      data.value = '0027-12-02';
      data.dispatchEvent(new Event('input', { bubbles: true }));
    }, id);
    await comPagina({ caminho: CASA }, async (p) => {
      await escrever(p, 'pedido-data');
      assert.match(await p.locator('#pedido-hora').textContent(), /Não há Missas disponíveis neste dia/);
    });
    await comPagina({ caminho: 'cartorio/index.html' }, async (p) => {
      await escrever(p, 'i-data');
      await p.evaluate(() => {
        const capela = document.getElementById('capela');
        capela.checked = false;
        capela.dispatchEvent(new Event('change', { bubbles: true }));
      });
      await p.locator('[role="status"]', { hasText: 'Missa na Capela atualizada' }).waitFor({ state: 'attached', timeout: 5000 });
    });
  });

  test('o formulário não deixa marcar no dia de Natal e começa num dia com Missa', () => comPagina({ caminho: CASA, agora: '2026-12-25T09:00:00Z' }, async (p) => {
    assert.equal(await p.inputValue('#pedido-data'), '2026-12-26');
    await p.fill('#pedido-data', '2026-12-25');
    assert.match(await p.locator('#pedido-hora').textContent(), /Natal: horário a confirmar/);
    await p.locator('.pedido-alerta--info', { hasText: 'O horário deste dia (Natal) ainda está por confirmar' }).waitFor();
  }));

  test('um pedido já marcado para o Natal aparece no Cartório como horário a confirmar', () => comPagina({ caminho: 'cartorio/index.html' }, async (p) => {
    await p.evaluate(async ([base, chave]) => {
      const { estadoInicial } = await import(`${base}shared/motor-paroquia.js`);
      const estado = estadoInicial(new Date());
      const pedido = estado.pedidos.find((x) => x.tipo === 'missa' && x.estado === 'novo');
      Object.assign(pedido, { data: '2026-12-25', hora: '19h00', nome: 'Marcação de Natal (Exemplo)' });
      localStorage.setItem(chave, JSON.stringify(estado));
    }, [BASE, CHAVE]);
    await p.reload({ waitUntil: 'networkidle' });
    const linha = p.locator('#lista li', { hasText: 'Marcação de Natal' });
    assert.match(await linha.textContent(), /Horário a confirmar/);
    await linha.getByRole('button').first().click();
    assert.match(await p.locator('#form-remarcar').textContent(), /horário deste dia \(Natal\) ainda está por confirmar/);
    await p.fill('#x-data', '2026-12-26');
    assert.match(await p.locator('#x-hora').textContent(), /19h00/);
  }));

  test('o horário especial criado no Cartório substitui o aviso de Natal por confirmar', () => comPagina({ caminho: CASA }, async (p, ctx) => {
    assert.match(await p.locator('[data-bloco="especiais"]').first().textContent(), /Natal.*Horário a confirmar/);
    await noCartorio(ctx, async (painel) => {
      assert.match(await painel.locator('#previa').textContent(), /Natal.*a confirmar com a paróquia/i);
      await criarEspecial(painel, '2026-12-25', 'Natal', '11h30');
    });
    await p.locator('[data-bloco="especiais"]', { hasText: 'Missa às 11h30' }).first().waitFor();
    assert.doesNotMatch(await p.locator('[data-bloco="especiais"]').first().textContent(), /(?<!Véspera de )Natal \([^)]*\):Horário a confirmar/);
  }));

  test('o índice não mostra nenhuma hora que o horário guardado já não tem', () => comPagina({}, async (p) => {
    await p.evaluate(async ([base, chave]) => {
      const { estadoInicial } = await import(`${base}shared/motor-paroquia.js`);
      const estado = estadoInicial(new Date());
      estado.especiais = [];
      Object.assign(estado.semanal, {
        missas: Array(7).fill(['8h15']), primeiroSabado: ['8h15'], capela: ['8h15'],
        lausperene: Array(7).fill('8h15–8h45'), cartorio: '8h15–8h45'
      });
      localStorage.setItem(chave, JSON.stringify(estado));
    }, [BASE, CHAVE]);
    await p.reload({ waitUntil: 'networkidle' });
    const visto = await p.evaluate(() => document.body.textContent.match(/\d{1,2}h(?:\d{2})?/g));
    assert.deepEqual([...new Set(visto)].sort(), ['8h15', '8h45']);
  }));

  test('o índice mostra os dias agrupados como no cartaz', () => comPagina({}, async (p) => {
    const rodape = await p.locator('.rodape-paroquia').first().evaluate((e) => e.textContent.replace(/\s+/g, ' '));
    for (const linha of [/2\.ª, 3\.ª e 5\.ª: 19h00/, /4\.ª e 6\.ª: 10h00 e 19h00/, /Sábado: 19h00 \(no 1\.º sábado do mês, também 10h00\)/, /Domingo: 10h00, 11h30 e 19h00/, /3\.ª a 5\.ª: 10h40–18h45/]) {
      assert.match(rodape, linha);
    }
    assert.match(rodape, /Livramento: domingo às 10h30 \(de 15 em 15 dias\)/);
    const igreja = p.locator('.white-panel', { hasText: 'Igreja Paroquial' });
    assert.doesNotMatch(await igreja.textContent(), /Livramento/);
  }));

  test('o índice e as propostas dizem o mesmo quando a Capela não tem Missa no próximo domingo', () => comPagina({ caminho: CASA }, async (p, ctx) => {
    await p.evaluate(async ([base, chave]) => {
      const { estadoInicial, mudarCapela } = await import(`${base}shared/motor-paroquia.js`);
      localStorage.setItem(chave, JSON.stringify(mudarCapela(estadoInicial(new Date()), '2026-12-27', false)));
    }, [BASE, CHAVE]);
    const indice = await ctx.newPage();
    await indice.clock.setFixedTime(new Date('2026-12-22T15:00:00Z'));
    await indice.goto(BASE, { waitUntil: 'networkidle' });
    assert.deepEqual([...new Set(await indice.locator('[data-hoje="capela"]').allTextContents())], ['Sem Missa em dom. 27/12 (quinzenal)']);
  }));

  test('o índice não promete Missa na Capela numa data por confirmar', () => comPagina({}, async (p) => {
    assert.deepEqual([...new Set(await p.locator('[data-hoje="capela"]').allTextContents())], ['Dom. às 10h30, de 15 em 15 dias']);
  }));

  for (const caminho of PROPOSTAS) {
    test(`${caminho}: não promete Missa na Capela numa data por confirmar`, () => comPagina({ caminho }, async (p) => {
      const cartoes = p.locator('.hoje-cartao, .horarios-capela-box').filter({ hasText: 'Livramento' });
      const textos = [...await cartoes.allTextContents(), ...await p.locator('[data-vivo="capela"]').allTextContents()];
      assert.ok(textos.length >= 2);
      for (const texto of textos) {
        assert.match(texto, /de 15 em 15 dias/i);
        assert.doesNotMatch(texto, /27\/12|27 de|Com Missa/);
      }
      await abrirSalaDe(p, '#pedido-data');
      await p.fill('#pedido-data', '2026-12-27');
      assert.match(await p.locator('#pedido-hora').textContent(), /Livramento \(quinzenal, a confirmar\)/);
    }));
  }

  test('o Painel do Cartório também mostra a Missa da Capela como por confirmar', () => comPagina({ caminho: 'cartorio/index.html' }, async (p) => {
    await p.click('#tab-conteudos');
    assert.match(await p.locator('#capela-texto').textContent(), /^Pode haver Missa na Capela.*27.*Desligue se não houver\.$/);
    assert.match(await p.locator('#previa').textContent(), /10h30 \(Capela, a confirmar\)/);
  }));
});

describe('formulário de pedidos', { concurrency: 4 }, () => {
  test('repetir o mesmo tipo de pedido não apaga o que já foi escrito', () => comPagina({ caminho: CASA, reducedMotion: 'reduce' }, async (p) => {
    const preenchido = () => p.evaluate(() => ['pedido-data', 'pedido-hora', 'pedido-intencao'].map((id) => document.getElementById(id).value));
    await p.fill('#pedido-data', '2027-01-03');
    await p.selectOption('#pedido-hora', '19h00|Igreja Paroquial');
    await p.fill('#pedido-intencao', 'Por X (Exemplo)');
    const antes = await preenchido();
    await p.locator('[data-bloco="horarios"] [data-iniciar-pedido="missa"]').click();
    assert.deepEqual(await preenchido(), antes);
    await p.click('[data-tipo-pedido="missa"]');
    assert.deepEqual(await preenchido(), antes);
  }));

  test('repetir o tipo aplica o subtipo ou o movimento do novo botão', () => comPagina({ caminho: CASA, reducedMotion: 'reduce' }, async (p) => {
    await p.locator('[data-subtipo="Estou de luto"]').click();
    await p.locator('[data-subtipo="Preciso de ajuda"]').click();
    assert.equal(await p.inputValue('#pedido-subtipo'), 'Preciso de ajuda');
    await p.locator('button[data-movimento-id="agrupamento-1246"]').click();
    await p.locator('button[data-movimento-id="acolitos"]').click();
    assert.equal(await p.inputValue('#pedido-movimento'), 'acolitos');
  }));

  test('do guia do Batismo fala-se com a equipa de preparação, já escolhida no formulário', () => comPagina({ caminho: CASA, reducedMotion: 'reduce' }, async (p) => {
    const batismo = p.locator('[data-sacramento="batismo"]');
    await batismo.getByRole('button', { name: 'Falar com a equipa de preparação' }).click();
    assert.equal(await p.locator('[data-tipo-pedido="movimento"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await p.locator('#pedido-movimento option:checked').textContent(), 'Preparação para o Batismo (CPB)');
    assert.equal(await p.locator('[data-sacramento]').getByRole('button', { name: 'Falar com a equipa de preparação' }).count(), 1);
  }));

  test('depois de enviar, um novo pedido do mesmo tipo começa limpo e com data', () => comPagina({ caminho: CASA, reducedMotion: 'reduce' }, async (p) => {
    await p.fill('#pedido-intencao', 'Por X (Exemplo)');
    await p.fill('#pedido-nome', 'A (Exemplo)');
    await p.fill('#pedido-contacto', '000');
    await p.check('#pedido-rgpd');
    await p.click('#pedido-submeter');
    await p.locator('[data-pedido-id]').waitFor();
    await p.getByRole('button', { name: 'Fazer outro pedido' }).click();
    assert.equal(await p.inputValue('#pedido-intencao'), '');
    assert.equal(await p.inputValue('#pedido-data'), '2026-12-22');
  }));

  test('se a Missa escolhida desaparece, o formulário avisa e pede nova escolha', () => comPagina({ caminho: CASA, reducedMotion: 'reduce' }, async (p, ctx) => {
    await p.fill('#pedido-data', '2026-12-27');
    await p.selectOption('#pedido-hora', '19h00|Igreja Paroquial');
    await p.fill('#pedido-intencao', 'Por X (Exemplo)');
    await p.fill('#pedido-nome', 'A (Exemplo)');
    await p.fill('#pedido-contacto', '000');
    await p.check('#pedido-rgpd');
    await noCartorio(ctx, (painel) => criarEspecial(painel, '2026-12-27', 'Festa (Exemplo)', '12h00, 18h00'));

    await p.locator('.pedido-contexto', { hasText: /19h00.*já não está disponível/ }).waitFor();
    assert.equal(await p.inputValue('#pedido-hora'), '');
    assert.equal(await p.inputValue('#pedido-intencao'), 'Por X (Exemplo)');
    await p.click('#pedido-submeter');
    assert.equal(await p.locator('[data-pedido-id]').count(), 0);
    assert.equal(await p.evaluate(() => document.activeElement.id), 'pedido-hora');

    await p.selectOption('#pedido-hora', '18h00|Igreja Paroquial');
    await p.click('#pedido-submeter');
    await p.locator('[data-pedido-id]').waitFor();
  }));

  test('com o armazenamento bloqueado, a confirmação não promete o que o Painel não mostra', () => comPagina({
    caminho: CASA, reducedMotion: 'reduce', preparar: semArmazenamento
  }, async (p) => {
    await p.click('[data-tipo-pedido="certidao"]');
    await p.fill('#pedido-nome', 'A (Exemplo)');
    await p.fill('#pedido-contacto', '000');
    await p.check('#pedido-rgpd');
    await p.click('#pedido-submeter');
    const confirmacao = await p.locator('[data-pedido-id]').textContent();
    assert.doesNotMatch(confirmacao, /já aparece no Painel/);
    assert.match(confirmacao, /não aparece no Painel/);
    assert.equal(await p.locator('[data-ver-no-cartorio]').count(), 0);
  }));
});

describe('propostas', { concurrency: 4 }, () => {
  for (const caminho of PROPOSTAS) {
    test(`${caminho}: escolher uma edição do Boletim mantém o foco no botão`, () => comPagina({ caminho }, async (p) => {
      await abrirSalaDe(p, '[data-boletim-id]');
      const edicao = p.locator('[data-boletim-id]').nth(1);
      const id = await edicao.getAttribute('data-boletim-id');
      await edicao.focus();
      await p.keyboard.press('Enter');
      await p.locator(`[data-boletim-id="${id}"][aria-pressed="true"]`).waitFor();
      assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-boletim-id')), id);
      assert.equal(await p.locator('[data-boletim-id][aria-pressed="true"]').count(), 1);
    }));

    test(`${caminho}: com um boletim publicado, ler uma edição antiga não mostra texto sem sentido`, () => comPagina({ caminho, reducedMotion: 'reduce' }, async (p, ctx) => {
      await noCartorio(ctx, async (painel) => {
        await painel.click('#papel-paroco');
        await painel.locator('summary', { hasText: 'Boletim da semana' }).click();
        await painel.click('#b-publicar');
      });
      await abrirSalaDe(p, '[data-boletim-id]');
      await p.locator('[data-boletim-id="publicado"]').waitFor();
      await p.locator('[data-boletim-id]').nth(1).click();
      await verificarVista(p, 'edição antiga do Boletim');
    }));

    test(`${caminho}: os horários dizem onde ficam a igreja e a Capela, com o caminho no Google Maps`, () => comPagina({ caminho, reducedMotion: 'reduce' }, async (p) => {
      await abrirSalaDe(p, '[data-bloco="horarios"]');
      const bloco = p.locator('[data-bloco="horarios"]');
      for (const [local, morada, nome] of [['igreja', CONTACTOS.moradaIgreja, 'da igreja'], ['capela', CONTACTOS.moradaCapela, 'da Capela']]) {
        const linhas = await bloco.getByText(morada, { exact: true }).locator('.codigo-postal').evaluate((e) => e.getClientRects().length);
        assert.equal(linhas, 1, `o código postal de «${morada}» fica numa só linha`);
        const mapa = bloco.getByRole('link', { name: `Abrir no Google Maps o caminho ${nome} (nova janela)` });
        assert.deepEqual(await mapa.evaluate((a) => [a.getAttribute('href'), a.target, a.rel]), [LIGACOES_MAPA[local], '_blank', 'noopener noreferrer']);
      }
      /* No papel fica a morada: nem o botão, nem um endereço de internet com duas linhas */
      await p.emulateMedia({ media: 'print' });
      assert.equal(await bloco.locator('.morada a').first().isVisible(), false);
      assert.deepEqual(await p.locator('a[href*="google.com/maps"]').evaluateAll((as) => as.filter((a) => a.checkVisibility()).map((a) => getComputedStyle(a, '::after').content).filter((c) => c !== 'none')), []);
    }));

    for (const [botao, bloco, paginas] of [['Imprimir horários', 'horarios', 2], ['Imprimir / Guardar PDF', 'boletim', 2]]) {
      test(`${caminho}: «${botao}» imprime só essa parte`, () => comPagina({
        caminho, reducedMotion: 'reduce', preparar: () => { window.print = () => { window.impressoes = (window.impressoes ?? 0) + 1; }; }
      }, async (p) => {
        await abrirSalaDe(p, `[data-bloco="${bloco}"]`);
        await p.getByRole('button', { name: botao }).click();
        assert.equal(await p.evaluate(() => window.impressoes), 1);
        await p.emulateMedia({ media: 'print' });
        const blocos = await p.evaluate(() => [...document.querySelectorAll('main [data-bloco]')].filter((e) => e.checkVisibility()).map((e) => e.dataset.bloco));
        assert.deepEqual(blocos, [bloco]);
        const folhas = (await p.pdf({ format: 'A4' })).toString('latin1').match(/\/Type\s*\/Page\b/g).length;
        assert.ok(folhas <= paginas, `${folhas} páginas`);

        /* Depois de imprimir, o menu do navegador volta a imprimir a página toda */
        await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
        assert.equal(await p.locator('[data-bloco="acolher"]').evaluate((e) => e.checkVisibility()), true);
      }));
    }

    test(`${caminho}: tudo o que se imprime tem letra escura sobre branco`, () => comPagina({ caminho, reducedMotion: 'reduce' }, async (p) => {
      await p.emulateMedia({ media: 'print' });
      assert.deepEqual(await contrasteMinimo(p), []);
    }));

    for (const [largura, altura] of [[390, 664], [768, 1024], [1024, 768], [1280, 844]]) {
      for (const maior of [false, true]) {
        test(`${caminho} a ${largura}px, letra ${maior ? 'maior' : 'normal'}: a barra não tapa títulos nem campos`, () => comPagina({ caminho, largura, altura, reducedMotion: 'reduce' }, async (p) => {
          if (maior) await p.click('#btn-texto');
          await abrirSalaDe(p, '#pedido-submeter');
          const barra = () => p.evaluate(() => document.querySelector('.barra-estudo').getBoundingClientRect().bottom);
          const tapados = [];
          for (const ligacao of await p.locator('.nav-principal a').all()) {
            await ligacao.click();
            const topo = await p.locator(`${await ligacao.getAttribute('href')} h2`).first().evaluate((e) => e.getBoundingClientRect().top);
            if (topo < Math.max(0, await barra())) tapados.push(await ligacao.textContent());
          }
          await p.focus('#pedido-submeter');
          for (let i = 0; i < 12; i += 1) {
            await p.keyboard.press('Shift+Tab');
            const [id, fundo] = await p.evaluate(() => [document.activeElement.id, document.activeElement.getBoundingClientRect().bottom]);
            if (fundo <= await barra()) tapados.push(id);
          }
          assert.deepEqual(tapados, []);
        }));
      }
    }
  }
});
