/* Percursos completos no Painel do Cartório, com os sete pedidos fictícios */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { comPagina, verificarVista } from './apoio.mjs';

const cartorio = (nome, usar, opcoes = {}) => test(nome, () => comPagina({ caminho: 'cartorio/index.html', ...opcoes }, async (p, ctx) => {
  await p.locator('.assento').first().waitFor();
  await usar(p, ctx);
}));
const texto = (p, seletor) => p.locator(seletor).textContent();
const quantos = (p) => p.locator('.assento').count();
const focado = (p) => p.evaluate(() => document.activeElement.id);
const abrirSeccao = (p, nome) => p.locator('summary', { hasText: nome }).click();
const semArmazenamento = () => Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } });

async function mudarEstado(p, codigo, estado) {
  await p.click(`#linha-${codigo}`);
  await p.selectOption('#t-estado', estado);
  await p.click('#t-guardar');
}

async function repor(p) {
  await p.click('#btn-repor');
  await p.click('dialog button[value=repor]');
  await p.waitForFunction(() => /repostos/.test(document.getElementById('anuncio').textContent));
}

describe('Painel do Cartório', { concurrency: 4 }, () => {
  cartorio('registar sem preencher explica o que falta em cada campo', async (p) => {
    await p.click('#btn-registar');
    await p.click('#r-guardar');
    assert.ok(await p.locator('#form-registo .erro').count() >= 4);
    assert.ok(await p.$eval('#r-nome', (e) => document.getElementById(e.getAttribute('aria-describedby')).textContent.length > 0));
    assert.equal(await p.evaluate(() => document.activeElement.closest('#form-registo') !== null), true);
  });

  cartorio('um funeral registado ao balcão vai para o topo, fica com o pároco e não se perde', async (p) => {
    await p.click('#btn-registar');
    await p.selectOption('#r-tipo', 'funeral');
    await p.check('input[value=balcao]');
    await p.fill('#r-nome', 'Família Teste (Exemplo)');
    await p.fill('#r-contacto', '000');
    await p.click('#r-guardar');
    assert.ok((await p.locator('.assento strong').allTextContents()).slice(0, 2).includes('Família Teste (Exemplo)'));
    await p.selectOption('#t-responsavel', 'Pároco');
    await p.selectOption('#t-estado', 'confirmado');
    await p.click('#t-guardar');
    const historico = await texto(p, '.historico');
    for (const passo of [/Balcão/, /Responsável: Pároco/, /Confirmado/]) assert.match(historico, passo);
    await p.reload();
    await p.locator('.assento').first().waitFor();
    assert.equal(await quantos(p), 8);
  });

  cartorio('a folha de intenções impressa não mostra quem pediu nem contactos', async (p) => {
    await mudarEstado(p, 'PED-2026-006', 'confirmado');
    await p.click('#tab-intencoes');
    assert.match(await texto(p, '#folha'), /25 anos/);
    await p.emulateMedia({ media: 'print' });
    const impresso = await p.evaluate(() => document.body.innerText);
    assert.match(impresso, /25 anos/);
    assert.doesNotMatch(impresso, /Helena|000 000|Repor|Imprimir|Secretariado/);
  });

  cartorio('mudar o horário de um dia assinala as Missas afetadas e deixa remarcar', async (p) => {
    await p.click('#tab-conteudos');
    await p.fill('#e-data', '2026-12-27');
    await p.fill('#e-nome', 'Festa (Exemplo)');
    await p.fill('#e-missas', 'às dez');
    await p.click('#e-guardar');
    assert.match(await texto(p, '#erro-e-missas'), /10h00/);
    await p.fill('#e-missas', '12h00');
    await p.click('#e-guardar');
    assert.match(await texto(p, '#anuncio'), /2 pedidos ficaram sem Missa/);
    await p.click('#tab-pedidos');
    assert.equal(await p.locator('.assento', { hasText: 'A Missa mudou' }).count(), 2);
    await p.click('#linha-PED-2026-003');
    await p.fill('#x-data', '2026-12-28');
    await p.selectOption('#x-hora', '19h00|Igreja Paroquial');
    await p.click('#x-guardar');
    assert.match(await texto(p, '.historico'), /28\/12\/2026/);
    assert.equal(await p.locator('.assento', { hasText: 'A Missa mudou' }).count(), 1);
  });

  cartorio('o secretariado sabe que há uma nota reservada, mas não a lê', async (p) => {
    await p.click('#papel-paroco');
    await p.click('#linha-PED-2026-005');
    await p.fill('#form-nota-texto', 'SEGREDO1');
    await p.check('#form-nota-reservada');
    await p.click('#form-nota-guardar');
    assert.match(await texto(p, '.historico'), /SEGREDO1/);
    await p.fill('#form-nota-texto', 'SEGREDO2');
    await p.click('#papel-secretariado');
    const tudo = await p.evaluate(() => document.documentElement.textContent + [...document.querySelectorAll('textarea, input')].map((c) => c.value));
    assert.doesNotMatch(tudo, /SEGREDO/);
    assert.match(await texto(p, '.historico'), /Nota reservada ao pároco/);
  });

  cartorio('o secretariado só publica o Boletim com autorização, que acaba sozinha', async (p) => {
    await p.click('#tab-conteudos');
    await abrirSeccao(p, 'Boletim');
    assert.equal(await p.isHidden('#b-publicar'), true);
    await p.fill('#b-titulo', 'Título X');
    await p.fill('#b-texto', 'Linha');
    await p.click('#b-guardar');
    assert.match(await texto(p, '#previa'), /Ainda sem boletim/);
    await p.click('#d-ver-paroco');
    await p.fill('#d-ate', '2026-12-24');
    await p.click('#d-guardar');
    await p.click('#papel-secretariado');
    await p.click('#b-publicar');
    assert.match(await texto(p, '#previa'), /Título X/);
    await p.clock.setFixedTime(new Date('2026-12-25T10:00:00Z'));
    await p.click('#papel-paroco');
    await p.click('#papel-secretariado');
    assert.equal(await p.isHidden('#b-publicar'), true);
  });

  cartorio('um pedido vindo do site reencaminha em resumo estruturado e, em aviso mínimo, sem dizer o nome', async (p) => {
    await p.click('#btn-simular');
    const emailEstruturado = await texto(p, '#email-aviso');
    assert.match(emailEstruturado, /PED-2026-008/);
    assert.match(emailEstruturado, /cartorio@paroquiaspedroesjoao\.pt/);
    assert.match(emailEstruturado, /Sofia/);
    await p.click('#email-ver');
    assert.match(await texto(p, '#pedido-nome'), /Sofia/);

    await p.click('#papel-paroco');
    await p.click('#tab-conteudos');
    await abrirSeccao(p, 'Reencaminhamento de emails');
    await p.check('#modo-email-aviso_minimo');
    await p.click('#tab-pedidos');
    await p.click('#btn-simular');
    const emailMinimo = await texto(p, '#email-aviso');
    assert.match(emailMinimo, /PED-2026-009/);
    assert.doesNotMatch(emailMinimo, /Sofia/);
    await p.click('#email-ver');
    assert.match(await texto(p, '#pedido-nome'), /Sofia/);
  });

  cartorio('código escrito num campo aparece como texto e não corre', async (p) => {
    const ataque = '<svg onload="window.__mau=1"></svg><b>N</b>';
    await p.click('#btn-registar');
    await p.selectOption('#r-tipo', 'certidao');
    for (const campo of ['#r-nome', '#r-contacto', '#r-pormenores']) await p.fill(campo, ataque);
    await p.click('#r-guardar');
    assert.equal(await texto(p, '#pedido-nome'), ataque);
    assert.equal(await p.evaluate(() => window.__mau), undefined);
  });

  cartorio('«Repor» pede confirmação; cancelar ou Esc não apagam nada', async (p) => {
    await p.click('#btn-simular');
    await p.click('#btn-repor');
    await p.click('dialog button[value=cancelar]');
    await p.click('#btn-repor');
    await p.keyboard.press('Escape');
    assert.equal(await quantos(p), 8);
    await repor(p);
    assert.equal(await quantos(p), 7);
  });

  cartorio('dados guardados estragados não impedem de abrir o painel', async (p) => {
    await p.evaluate(() => localStorage.setItem('paroquia_spsje_demo_v1', '{lixo'));
    await p.reload();
    await p.locator('.assento').first().waitFor();
    assert.equal(await quantos(p), 7);
  });

  cartorio('funciona com o armazenamento do navegador bloqueado', async (p) => {
    await mudarEstado(p, 'PED-2026-004', 'concluido');
    assert.match(await texto(p, '#linha-PED-2026-004'), /Concluído/);
    await repor(p);
    assert.match(await texto(p, '#linha-PED-2026-004'), /Novo/);
  }, { preparar: semArmazenamento });

  cartorio('duas janelas abertas não apagam o trabalho uma da outra', async (p, ctx) => {
    const outra = await ctx.newPage();
    await outra.goto(p.url());
    await outra.locator('.assento').first().waitFor();
    await mudarEstado(outra, 'PED-2026-004', 'concluido');
    await p.locator('#linha-PED-2026-004', { hasText: 'Concluído' }).waitFor();
    await mudarEstado(p, 'PED-2026-006', 'analise');
    await outra.locator('#linha-PED-2026-006', { hasText: 'Em análise' }).waitFor();
    assert.match(await texto(outra, '#linha-PED-2026-004'), /Concluído/);
  });

  cartorio('uma mudança noutro separador não apaga uma seleção por guardar e o hash #pedido acompanha o pedido aberto', async (p, ctx) => {
    await p.goto(`${p.url()}#pedido=PED-2026-006`, { waitUntil: 'networkidle' });
    await p.selectOption('#t-estado', 'confirmado');
    const outra = await ctx.newPage();
    await outra.goto(p.url().split('#')[0]);
    await outra.locator('.assento').first().waitFor();
    await mudarEstado(outra, 'PED-2026-004', 'concluido');
    await p.locator('#linha-PED-2026-004', { hasText: 'Concluído' }).waitFor();
    assert.equal(await p.inputValue('#t-estado'), 'confirmado');
    await p.click('#linha-PED-2026-004');
    assert.equal(new URL(p.url()).hash, '#pedido=PED-2026-004');
  });

  cartorio('uma nota reservada por guardar continua reservada quando a ficha se redesenha', async (p, ctx) => {
    await p.click('[data-papel=paroco]');
    await p.click('#linha-PED-2026-006');
    await p.fill('#form-nota-texto', 'Assunto delicado (Exemplo)');
    await p.check('#form-nota-reservada');
    const outra = await ctx.newPage();
    await outra.goto(p.url().split('#')[0]);
    await outra.locator('.assento').first().waitFor();
    await mudarEstado(outra, 'PED-2026-004', 'concluido');
    await p.locator('#linha-PED-2026-004', { hasText: 'Concluído' }).waitFor();
    assert.equal(await p.isChecked('#form-nota-reservada'), true, 'depois de uma mudança noutro separador');
    await p.clock.setFixedTime(new Date('2026-12-23T00:05:00Z'));
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    assert.equal(await p.inputValue('#form-nota-texto'), 'Assunto delicado (Exemplo)');
    assert.equal(await p.isChecked('#form-nota-reservada'), true, 'depois da meia-noite');
    await p.click('#form-nota-guardar');
    assert.equal(await p.isChecked('#form-nota-reservada'), false, 'a nota seguinte começa por marcar');
    await p.click('[data-papel=secretariado]');
    assert.doesNotMatch(await texto(p, '#detalhe'), /Assunto delicado/);
    assert.match(await texto(p, '.historico'), /Nota reservada ao pároco/);
  });

  cartorio('guardar um pedido não desfaz o que outra pessoa mudou entretanto', async (p, ctx) => {
    await p.click('#linha-PED-2026-006');
    await p.selectOption('#t-estado', 'confirmado');
    const outra = await ctx.newPage();
    await outra.goto(p.url().split('#')[0]);
    await outra.locator('.assento').first().waitFor();
    await mudarEstado(outra, 'PED-2026-006', 'concluido');
    await p.locator('#linha-PED-2026-006', { hasText: 'Concluído' }).waitFor();
    assert.equal(await p.inputValue('#t-estado'), 'concluido');
    await p.selectOption('#t-responsavel', 'Pároco');
    await p.click('#t-guardar');
    assert.match(await texto(p, '#linha-PED-2026-006'), /Concluído/);
  });

  cartorio('uma escolha por guardar não reaparece, como se estivesse guardada, ao voltar ao pedido', async (p) => {
    await p.click('#linha-PED-2026-006');
    await p.selectOption('#t-estado', 'confirmado');
    await p.click('#linha-PED-2026-004');
    await p.click('#linha-PED-2026-006');
    assert.equal(await p.inputValue('#t-estado'), 'novo');
  });

  for (const escolher of [true, false]) {
    cartorio(`ao remarcar, se a Missa ${escolher ? 'escolhida' : 'proposta'} deixar de existir, pede outra em vez de a trocar`, async (p, ctx) => {
      const outra = await ctx.newPage();
      await outra.goto(p.url().split('#')[0]);
      await outra.locator('.assento').first().waitFor();
      await outra.click('#tab-conteudos');
      const especial = async (data, missas) => {
        await outra.fill('#e-data', data);
        await outra.fill('#e-nome', 'Horário de teste (Exemplo)');
        await outra.fill('#e-missas', missas);
        await outra.locator('#e-data').evaluate((e) => e.form.requestSubmit());
      };
      await especial('2026-12-27', '07h15');
      await p.locator('#linha-PED-2026-006', { hasText: 'A Missa mudou' }).waitFor();
      await p.click('#linha-PED-2026-006');
      await p.fill('#x-data', '2027-01-10');
      if (escolher) await p.selectOption('#x-hora', '19h00|Igreja Paroquial');
      const hora = (await p.inputValue('#x-hora')).split('|')[0];
      await especial('2027-01-10', '09h15, 12h15');
      await p.locator('#x-hora', { hasText: '09h15' }).or(p.locator('#x-hora', { hasText: '9h15' })).first().waitFor();
      assert.equal(await p.inputValue('#x-data'), '2027-01-10');
      assert.equal(await p.inputValue('#x-hora'), '');
      const aviso = new RegExp(`A Missa das ${hora} já não está disponível neste dia`);
      assert.match(await texto(p, '#x-aviso'), aviso);
      assert.match(await texto(p, '#anuncio'), aviso);
      await p.click('#x-guardar');
      assert.match(await texto(p, '#form-remarcar [role=alert]'), /Escolha/);
      await verificarVista(p, 'remarcar com a Missa perdida');
      await p.selectOption('#x-hora', { index: 2 });
      assert.equal(await p.locator('#x-aviso').isVisible(), false);
      await p.click('#x-guardar');
      await p.locator('#form-remarcar').waitFor({ state: 'detached' });
      assert.match(await texto(p, '.historico'), /Missa remarcada para 10\/01\/2027, 12h15/);
    });
  }

  cartorio('os separadores usam-se só com o teclado', async (p) => {
    await p.focus('#tab-pedidos');
    for (const [tecla, separador] of [['ArrowRight', 'tab-intencoes'], ['End', 'tab-conteudos'], ['ArrowRight', 'tab-pedidos'], ['ArrowLeft', 'tab-conteudos'], ['Home', 'tab-pedidos']]) {
      await p.keyboard.press(tecla);
      assert.equal(await focado(p), separador);
      assert.equal(await p.locator(`#${separador}`).getAttribute('aria-selected'), 'true');
    }
  });

  for (const largura of [320, 390, 1440]) {
    cartorio(`pedido aberto, registo com erros, email e confirmação a ${largura}px com letra maior`, async (p) => {
      await p.click('#btn-texto');
      await p.click('#linha-PED-2026-006');
      await verificarVista(p, 'pedido aberto');
      if (largura < 960) {
        await p.click('#btn-voltar');
        assert.equal(await focado(p), 'linha-PED-2026-006');
      }
      await p.click('#btn-registar');
      await p.click('#r-guardar');
      await verificarVista(p, 'registo com erros');
      if (largura < 960) await p.click('#r-cancelar');
      await p.click('#btn-simular');
      await verificarVista(p, 'email de aviso');
      await p.click('#btn-repor');
      await verificarVista(p, 'confirmação');
    }, { largura, reducedMotion: 'reduce' });
  }
});
