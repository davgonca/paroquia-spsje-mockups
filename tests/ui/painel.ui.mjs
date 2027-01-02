/* Proposta 5, «Painel de Azulejos»: virar, mergulhar, voltar atrás, rodar o ano e acender a vela */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { comPagina, verificarVista } from './apoio.mjs';

const caminho = 'propostas/painel-de-azulejos/index.html';
const TELEMOVEL = { caminho, largura: 390, altura: 664, reducedMotion: 'reduce' };
const AZULEJOS = ['ano', 'missas', 'leituras', 'santo', 'vela', 'calendario', 'noticias', 'ajudar', 'pedidos', 'movimentos', 'acolher'];
const SALAS = ['ano', 'missas', 'leituras', 'vela', 'calendario', 'noticias', 'ajudar', 'pedidos', 'sacramentos', 'movimentos', 'organizacao', 'acolher', 'perguntas'];

const azulejo = (p, id) => p.locator(`[data-azulejo="${id}"]`);
const comFoco = (p) => p.evaluate(() => document.activeElement.dataset.azulejo ?? document.activeElement.id);
const verso = (p) => p.locator('#verso[open]');
const emVarias = (lista, usar) => Promise.all(lista.map(usar));

describe('painel de azulejos', { concurrency: 4 }, () => {
  test('tocar num azulejo vira-o; Escape devolve-o à parede e o foco também', () => comPagina(TELEMOVEL, async (p) => {
    await azulejo(p, 'leituras').click();
    await verso(p).getByRole('heading', { name: 'Evangelho do dia' }).waitFor();
    assert.equal(await comFoco(p), 'verso-titulo');
    await p.keyboard.press('Escape');
    await verso(p).waitFor({ state: 'detached' });
    assert.equal(await comFoco(p), 'leituras');
  }));

  test('o botão «voltar» do telemóvel fecha o verso e a sala, sem sair da página', () => comPagina(TELEMOVEL, async (p) => {
    await p.evaluate(() => window.scrollTo(0, 420));
    await azulejo(p, 'calendario').click();
    await verso(p).waitFor();
    await p.goBack();
    await verso(p).waitFor({ state: 'detached' });

    const altura = await p.evaluate(() => window.scrollY);
    await azulejo(p, 'calendario').click();
    await verso(p).getByRole('link', { name: 'Abrir o calendário' }).click();
    await p.getByRole('heading', { level: 1, name: 'Calendário da paróquia' }).waitFor();
    assert.equal(await p.evaluate(() => window.scrollY), 0);
    assert.equal(await azulejo(p, 'calendario').isVisible(), false);
    await p.goBack();
    await azulejo(p, 'calendario').waitFor();
    assert.equal(await p.evaluate(() => window.scrollY), altura);
    assert.equal(await comFoco(p), 'calendario');
  }));

  test('«Voltar ao painel» regressa à parede, mesmo depois de passar por várias salas', () => comPagina(TELEMOVEL, async (p) => {
    await azulejo(p, 'calendario').click();
    await verso(p).getByRole('link', { name: 'Abrir o calendário' }).click();
    await p.getByRole('button', { name: 'Leituras deste dia' }).click();
    await p.getByRole('heading', { level: 1, name: 'Leituras do dia' }).waitFor();
    await p.locator('#sala-leituras [data-voltar]').click();
    await azulejo(p, 'missas').waitFor();
    assert.equal(new URL(p.url()).hash, '');
  }));

  test('uma ligação direta abre a sala, e «Voltar ao painel» não sai do site', () => comPagina(TELEMOVEL, async (p) => {
    await p.goto(`${p.url()}#sala-leituras`);
    await p.reload({ waitUntil: 'networkidle' });
    await p.locator('#sala-leituras [data-voltar]').click();
    await azulejo(p, 'leituras').waitFor();
    assert.match(p.url(), /painel-de-azulejos/);
  }));

  test('«Saltar para o conteúdo» dentro de uma sala não a fecha', () => comPagina(TELEMOVEL, async (p) => {
    await p.evaluate(() => { window.location.hash = 'sala-leituras'; });
    await p.locator('#sala-leituras h1').waitFor();
    await p.focus('.saltar');
    await p.keyboard.press('Enter');
    await p.waitForFunction(() => window.location.hash === '#conteudo');
    assert.equal(await p.locator('#sala-leituras h1').isVisible(), true);
    await p.locator('#sala-leituras [data-voltar]').click();
    await azulejo(p, 'leituras').waitFor();
  }));

  test('do guia dos Sacramentos passa-se ao formulário, e «Ver movimentos» do Boletim abre os grupos', () => comPagina(TELEMOVEL, async (p) => {
    await p.evaluate(() => { window.location.hash = 'sala-sacramentos'; });
    await p.locator('#sala-sacramentos summary').first().click();
    await p.locator('#sala-sacramentos [data-iniciar-pedido]').first().click();
    await p.locator('#pedido-nome').waitFor();
    await p.evaluate(() => { window.location.hash = 'sala-noticias'; });
    await p.locator('.areas-pastorais button').first().click();
    await p.getByRole('heading', { level: 1, name: 'Grupos e encontros' }).waitFor();
  }));

  test('com movimento, o azulejo vira-se mesmo e «Pausar movimento» deixa-o quieto', () => comPagina({ ...TELEMOVEL, reducedMotion: 'no-preference' }, async (p) => {
    const aVirar = () => p.evaluate(() => document.getElementById('carta').getAnimations().length);
    await azulejo(p, 'missas').click();
    assert.equal(await aVirar(), 1);
    await p.keyboard.press('Escape');
    await verso(p).waitFor({ state: 'detached' });
    await p.click('#btn-movimento');
    await azulejo(p, 'missas').click();
    await verso(p).waitFor();
    assert.equal(await aVirar(), 0);
  }));

  test('a figura, as velas e a cor da fita seguem o ano litúrgico', async () => {
    const dias = [
      ['2026-12-01', 'advento', 1, 'roxo'], ['2026-12-13', 'advento', 3, 'rosa'], ['2026-12-25', 'natal', 0, 'branco'],
      ['2027-02-10', 'quaresma', 0, 'roxo'], ['2027-03-28', 'pascoa', 1, 'branco'], ['2027-05-16', 'pentecostes', 0, 'vermelho'],
      ['2027-07-14', 'comum', 0, 'verde']
    ];
    await emVarias(dias, ([dia, tempo, velas, cor]) => comPagina({ ...TELEMOVEL, agora: `${dia}T10:00:00Z` }, async (p) => {
      assert.match(await p.locator('#figura .pintura').getAttribute('src'), new RegExp(`${tempo}\\.webp$`), dia);
      assert.equal(await p.locator('#figura .chama').count(), velas, dia);
      assert.equal(await p.locator('#fita').getAttribute('data-cor'), cor, dia);
      assert.equal(await p.locator('#viagem').isVisible(), false);
    }));
  });

  test('numa festa com pintura própria, a parede, o verso e a roda do ano mostram-na', async () => {
    const dias = [
      ['2027-06-24', 'sao-joao', /concha/i, 'Tempo Comum'], ['2027-06-29', 'sao-pedro', /chaves/i, 'Tempo Comum'],
      ['2027-05-13', 'nossa-senhora', /lírio/i, 'Tempo Pascal'], ['2027-05-27', 'corpo-de-deus', /cálice/i, 'Tempo Comum'],
      ['2026-12-08', 'nossa-senhora', /lírio/i, 'Advento'], ['2027-11-02', 'santos-e-defuntos', /velas/i, 'Tempo Comum']
    ];
    await emVarias(dias, ([dia, figura, nome, tempo]) => comPagina({ ...TELEMOVEL, agora: `${dia}T10:00:00Z` }, async (p) => {
      const pintura = p.locator('#figura .pintura');
      assert.match(await pintura.getAttribute('src'), new RegExp(`/${figura}\\.webp$`), dia);
      assert.match(await pintura.getAttribute('alt'), nome, dia);
      assert.ok(await pintura.evaluate((img) => img.decode().then(() => img.naturalWidth === 900)), dia);
      /* As chamas soltas são da coroa e do círio: não ficam a pairar sobre outra pintura */
      assert.equal(await p.locator('#figura .chama').count(), 0, dia);
      await azulejo(p, 'ano').click();
      assert.match(await verso(p).locator('h2').textContent(), nome, dia);
      assert.match(await verso(p).textContent(), new RegExp(tempo), dia);
      await verso(p).getByRole('link', { name: 'Rodar o ano' }).click();
      assert.match(await p.locator('#roda-centro img').getAttribute('src'), new RegExp(`/${figura}\\.webp$`), dia);
      assert.match(await p.locator('#roda-detalhe').textContent(), new RegExp(tempo), dia);
    }));
  });

  test('rodar o ano e ver o painel noutro dia; «Voltar a hoje» desfaz', () => comPagina(TELEMOVEL, async (p) => {
    await azulejo(p, 'ano').click();
    await verso(p).getByRole('link', { name: 'Rodar o ano' }).click();
    await p.getByRole('button', { name: 'Páscoa', exact: true }).click();
    await p.getByRole('button', { name: 'Ver o painel neste dia' }).first().click();
    assert.equal(await p.locator('#dia-titulo').textContent(), '28 de março');
    assert.match(await p.locator('#figura .pintura').getAttribute('src'), /pascoa/);
    await p.click('#viagem-hoje');
    assert.equal(await p.locator('#dia-titulo').textContent(), '22 de dezembro');
  }));

  test('a roda gira com o dedo e com o teclado', () => comPagina(TELEMOVEL, async (p) => {
    await p.evaluate(() => { window.location.hash = 'sala-ano'; });
    const nome = p.locator('.roda-nome');
    const antes = await nome.textContent();
    await p.focus('#roda-dia');
    await p.keyboard.press('ArrowRight');
    assert.notEqual(await nome.textContent(), antes);

    await p.locator('#roda-anel').evaluate((e) => e.scrollIntoView({ block: 'center' }));
    const r = await p.locator('#roda-anel').boundingBox();
    await p.mouse.move(r.x + r.width / 2 + 4, r.y + r.height * 0.07);
    await p.mouse.down();
    await p.mouse.move(r.x + r.width * 0.93, r.y + r.height / 2 + 4);
    assert.match(await nome.textContent(), /Quaresma/);
    await p.mouse.up();
  }));

  test('a vela fica acesa ao recarregar, aparece na parede e apaga-se à meia-noite', () => comPagina(TELEMOVEL, async (p) => {
    await p.evaluate(() => { window.location.hash = 'sala-vela'; });
    await p.getByRole('radio', { name: 'Por quem já partiu' }).check();
    await p.click('#vela-botao');
    assert.equal(await p.getAttribute('#vela-botao', 'aria-pressed'), 'true');
    assert.match(await p.locator('#vela-oracao').textContent(), /descanso/i);
    await p.reload({ waitUntil: 'networkidle' });
    assert.equal(await p.getAttribute('#vela-botao', 'aria-pressed'), 'true');
    await p.locator('#sala-vela [data-voltar]').click();
    assert.equal(await p.locator('#chama-pequena').isVisible(), true);
    assert.deepEqual(await p.evaluate(() => [localStorage.getItem('paroquia_spsje_vela'), document.cookie]), ['2026-12-22', '']);

    await p.clock.setFixedTime(new Date('2026-12-23T00:05:00Z'));
    await p.reload({ waitUntil: 'networkidle' });
    assert.equal(await p.locator('#chama-pequena').isVisible(), false);
  }));

  test('o calendário mostra a festa, o encontro e leva às leituras desse dia', () => comPagina(TELEMOVEL, async (p) => {
    await p.evaluate(() => { window.location.hash = 'sala-calendario'; });
    await p.getByRole('button', { name: /^Sexta-feira, 25 de dezembro\. Natal do Senhor/ }).click();
    assert.match(await p.locator('#dia-detalhe').textContent(), /Natal do Senhor/);
    assert.equal(await p.evaluate(() => document.activeElement.dataset.dia), '2026-12-25');
    await p.click('#mes-depois');
    assert.match(await p.locator('#mes-titulo').textContent(), /janeiro de 2027/i);
    assert.ok(await p.locator('.casa[data-encontros]').count() > 0);
    await p.getByRole('button', { name: /22 de janeiro/ }).click();
    assert.match(await p.locator('#dia-detalhe').textContent(), /São Vicente/);
    await p.getByRole('button', { name: 'Leituras deste dia' }).click();
    assert.match(await p.locator('#leituras-corpo h2').first().textContent(), /22 de janeiro/);
    const ligacao = await p.getByRole('link', { name: /liturgia\.pt/ }).getAttribute('href');
    assert.match(ligacao, /^https:\/\/www\.liturgia\.pt\/.*2027-1-22$/);
  }));

  test('no Tríduo Pascal o painel não promete o horário da semana, mas respeita um horário especial do Cartório', () => comPagina({ ...TELEMOVEL, agora: '2027-03-26T09:00:00Z' }, async (p) => {
    assert.match(await p.locator('[data-mostra="missas"]').textContent(), /horário a confirmar/i);
    await p.evaluate(() => { window.location.hash = 'sala-calendario'; });
    const detalheSexta = await p.locator('#dia-detalhe').textContent();
    assert.match(detalheSexta, /MissasNão há Missa\. Celebração da Paixão a confirmar com a paróquia/);
    assert.doesNotMatch(detalheSexta, /\dh\d\d/);

    await p.evaluate(async () => {
      const { estadoInicial, guardarEspecial } = await import('../../shared/motor-paroquia.js');
      const estado = guardarEspecial(estadoInicial(new Date('2027-03-26T09:00:00Z')), {
        data: '2027-03-27', nome: 'Vigília Pascal', missas: ['21h30'], lausperene: '', cartorioFechado: true
      });
      localStorage.setItem('paroquia_spsje_demo_v1', JSON.stringify(estado));
    });
    await p.reload({ waitUntil: 'networkidle' });
    await p.click('[data-dia="2027-03-27"]');
    assert.match(await p.locator('#dia-detalhe').textContent(), /21h30/);
  }));

  test('o calendário não promete horas de Missa no Natal nem no Ano Novo, nem nas vésperas', () => comPagina(TELEMOVEL, async (p) => {
    await p.evaluate(() => { window.location.hash = 'sala-calendario'; });
    for (const dia of ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01']) {
      if (dia.startsWith('2027')) await p.click('#mes-depois');
      await p.click(`[data-dia="${dia}"]`);
      const detalhe = await p.locator('#dia-detalhe').textContent();
      assert.match(detalhe, /MissasHorário a confirmar com a paróquia/, dia);
      assert.doesNotMatch(detalhe, /\dh\d\d/, dia);
    }
  }));

  test('num domingo por confirmar a Capela continua assinalada sem prometer horas', () => comPagina({ ...TELEMOVEL, agora: '2028-12-24T10:00:00Z' }, async (p) => {
    await azulejo(p, 'missas').click();
    assert.match(await verso(p).textContent(), /Capela do Livramento.*De 15 em 15 dias/);
    await p.keyboard.press('Escape');
    await verso(p).waitFor({ state: 'detached' });
    await p.evaluate(() => { window.location.hash = 'sala-calendario'; });
    const detalhe = await p.locator('#dia-detalhe').textContent();
    assert.match(detalhe, /Capela.*De 15 em 15 dias/);
    assert.doesNotMatch(detalhe, /\dh\d\d/);
  }));

  test('escolher uma festa na roda do ano anuncia a mudança para leitores de ecrã', () => comPagina(TELEMOVEL, async (p) => {
    await p.evaluate(() => { window.location.hash = 'sala-ano'; });
    await p.getByRole('button', { name: 'Páscoa', exact: true }).click();
    await p.locator('#roda-anuncio', { hasText: /28 de março de 2027/ }).waitFor();
    assert.match(await p.locator('#roda-anuncio').textContent(), /Páscoa/i);
  }));

  test('pedir uma intenção no verso das Missas abre o formulário já no tipo certo', () => comPagina(TELEMOVEL, async (p) => {
    await azulejo(p, 'missas').click();
    await verso(p).getByRole('button', { name: 'Pedir uma intenção' }).click();
    await p.getByRole('heading', { level: 1, name: 'Fazer um pedido' }).waitFor();
    await p.locator('#pedido-intencao').waitFor();
    assert.equal(await p.locator('[data-tipo-pedido="missa"]').getAttribute('aria-pressed'), 'true');
  }));

  test('oferecer ajuda leva o movimento escolhido para o formulário', () => comPagina(TELEMOVEL, async (p) => {
    await p.evaluate(() => { window.location.hash = 'sala-ajudar'; });
    await p.getByRole('button', { name: 'Falar com a Conferência Vicentina' }).click();
    await p.locator('#pedido-movimento').waitFor();
    assert.equal(await p.inputValue('#pedido-movimento'), 'conferencia-vicentina');
  }));

  test('uma alteração de horário no Cartório chega ao azulejo das Missas', () => comPagina(TELEMOVEL, async (p, ctx) => {
    const painel = await ctx.newPage();
    await painel.goto(p.url());
    await painel.evaluate(async () => {
      const { estadoInicial } = await import('../../shared/motor-paroquia.js');
      const estado = estadoInicial(new Date('2026-12-22T15:00:00Z'));
      estado.especiais = [];
      estado.semanal.missas = Array(7).fill(['20h15']);
      localStorage.setItem('paroquia_spsje_demo_v1', JSON.stringify(estado));
    });
    await p.locator('[data-mostra="missas"]', { hasText: '20h15' }).waitFor();
  }));

  test('um boletim publicado e um movimento renomeado no Cartório aparecem no Painel', () => comPagina(TELEMOVEL, async (p) => {
    await p.evaluate(async () => {
      const { estadoInicial, guardarMovimento, guardarRascunho, publicarBoletim } = await import('../../shared/motor-paroquia.js');
      const agora = new Date('2026-12-22T15:00:00Z');
      let estado = guardarRascunho(estadoInicial(agora), { titulo: 'Boletim da Visita (Exemplo)', texto: 'Texto publicado no Cartório.' });
      estado = publicarBoletim(estado, 'paroco', agora);
      const vicentinos = estado.movimentos.find((m) => m.id === 'conferencia-vicentina');
      estado = guardarMovimento(estado, { ...vicentinos, nome: 'Conferência Vicentina Renovada' });
      localStorage.setItem('paroquia_spsje_demo_v1', JSON.stringify(estado));
    });
    await p.reload({ waitUntil: 'networkidle' });
    await azulejo(p, 'noticias').click();
    assert.match(await verso(p).textContent(), /Boletim da Visita \(Exemplo\)/);
    await p.keyboard.press('Escape');
    await verso(p).waitFor({ state: 'detached' });
    await p.evaluate(() => { window.location.hash = 'sala-movimentos'; });
    assert.match(await p.locator('#encontros').textContent(), /Conferência Vicentina Renovada/);
  }));

  test('um Boletim comprido aparece no verso em resumo, com os avisos em linhas separadas e o botão à vista', () => comPagina(TELEMOVEL, async (p) => {
    await p.evaluate(async () => {
      const { estadoInicial, guardarRascunho, publicarBoletim } = await import('../../shared/motor-paroquia.js');
      const agora = new Date('2026-12-22T15:00:00Z');
      const texto = `Primeiro aviso (Exemplo).\nSegundo aviso (Exemplo).\n${'Texto comprido de exemplo. '.repeat(60)}`;
      localStorage.setItem('paroquia_spsje_demo_v1', JSON.stringify(
        publicarBoletim(guardarRascunho(estadoInicial(agora), { titulo: 'Boletim comprido (Exemplo)', texto }), 'paroco', agora)));
    });
    await p.reload({ waitUntil: 'networkidle' });
    await azulejo(p, 'noticias').click();
    assert.match(await verso(p).innerText(), /Primeiro aviso \(Exemplo\)\.\nSegundo aviso \(Exemplo\)\./);
    const botao = verso(p).getByRole('link', { name: 'Ler as notícias e o Boletim' });
    const { y, height } = await botao.boundingBox();
    assert.ok(y + height <= TELEMOVEL.altura, `o botão acaba a ${y + height}px`);
    await botao.click();
    assert.match(await p.locator('#sala-noticias [data-bloco="boletim"]').textContent(), /(Texto comprido de exemplo\. ){59}/);
  }));

  test('um endereço com hash inválido não impede o Painel de abrir', () => comPagina({ ...TELEMOVEL, caminho: `${caminho}#%E0` }, async (p) => {
    await azulejo(p, 'missas').waitFor();
    assert.equal(await azulejo(p, 'missas').isVisible(), true);
  }));

  test('à passagem da meia-noite todas as salas (leituras, calendário e vela) mudam para o novo dia sem recarregar', () => comPagina({
    ...TELEMOVEL, agora: '2026-12-23T23:55:00Z'
  }, async (p) => {
    await p.evaluate(() => { window.location.hash = 'sala-vela'; });
    await p.click('#vela-botao');
    assert.equal(await p.getAttribute('#vela-botao', 'aria-pressed'), 'true');
    await p.clock.setFixedTime(new Date('2026-12-24T00:05:00Z'));
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    assert.equal(await p.getAttribute('#vela-botao', 'aria-pressed'), 'false');
    await p.evaluate(() => { window.location.hash = 'sala-leituras'; });
    assert.match(await p.locator('#leituras-corpo h2').first().textContent(), /24 de dezembro/);
    await p.evaluate(() => { window.location.hash = 'sala-calendario'; });
    assert.match(await p.locator('#dia-detalhe h2').first().textContent(), /24 de dezembro/);
  }));

  test('o friso do fundo abre as perguntas frequentes, e «Voltar ao painel» devolve o foco ao friso', () => comPagina(TELEMOVEL, async (p) => {
    const friso = p.getByRole('link', { name: /^Perguntas frequentes/ });
    await friso.click();
    await p.getByRole('heading', { level: 1, name: 'Perguntas frequentes' }).waitFor();
    const perguntas = p.locator('#sala-perguntas details');
    assert.equal(await perguntas.count(), 10);
    assert.equal(await p.locator('#sala-perguntas details[open]').count(), 0);
    await p.getByText('Quando me posso confessar?').click();
    assert.equal(await p.locator('#sala-perguntas details[open]').count(), 1);
    assert.match(await p.locator('#sala-perguntas details[open]').innerText(), /a confirmar com a paróquia/);
    await p.locator('#sala-perguntas [data-voltar]').click();
    await friso.waitFor();
    assert.equal(await friso.evaluate((e) => e === document.activeElement), true);
  }));

  test('da pergunta passa-se ao pedido já no tipo certo, e uma mudança de horário não fecha a pergunta aberta', () => comPagina({ ...TELEMOVEL, caminho: `${caminho}#sala-perguntas` }, async (p, ctx) => {
    await p.getByText('A que horas há Missa?').click();
    const outra = await ctx.newPage();
    await outra.goto(p.url());
    await outra.evaluate(async () => {
      const { estadoInicial } = await import('../../shared/motor-paroquia.js');
      const estado = estadoInicial(new Date('2026-12-22T15:00:00Z'));
      estado.semanal.missas[0] = ['20h15'];
      localStorage.setItem('paroquia_spsje_demo_v1', JSON.stringify(estado));
    });
    await p.locator('#sala-perguntas details[open]', { hasText: 'Domingo: 20h15' }).waitFor();
    await outra.close();
    await p.getByText('Como batizo o meu filho?').click();
    await p.getByRole('button', { name: 'Pedir o Batismo' }).click();
    await p.getByRole('heading', { level: 1, name: 'Fazer um pedido' }).waitFor();
    assert.equal(await p.locator('[data-tipo-pedido="batizado"]').getAttribute('aria-pressed'), 'true');
  }));

  test('o rodapé guarda a lista «Por fazer», fechada, e não a imprime', () => comPagina(TELEMOVEL, async (p) => {
    const lista = p.locator('.por-fazer');
    assert.equal(await lista.getAttribute('open'), null);
    await lista.locator('summary').click();
    assert.equal(await lista.locator('li').count(), 13);
    assert.match(await lista.locator('li').first().innerText(), /Quem pode responder/);
    await p.emulateMedia({ media: 'print' });
    assert.equal(await lista.isVisible(), false);
  }));

  for (const [largura, maior] of [[320, false], [320, true], [390, false], [1280, false], [1280, true]]) {
    test(`com todas as perguntas e a lista «Por fazer» abertas a ${largura}px, letra ${maior ? 'maior' : 'normal'}`, () => comPagina({ ...TELEMOVEL, largura, caminho: `${caminho}#sala-perguntas` }, async (p) => {
      if (maior) await p.click('#btn-texto');
      await p.locator('#sala-perguntas details, .por-fazer').evaluateAll((todos) => todos.forEach((d) => { d.open = true; }));
      await verificarVista(p, 'perguntas abertas');
    }));
  }

  test('«Como nos organizamos» abre-se pelo azulejo dos grupos, mostra os grupos de cada área e devolve o foco ao azulejo', () => comPagina(TELEMOVEL, async (p) => {
    await azulejo(p, 'movimentos').click();
    await verso(p).getByRole('link', { name: 'Como nos organizamos' }).click();
    await p.getByRole('heading', { level: 1, name: 'Como nos organizamos' }).waitFor();
    const sala = p.locator('#sala-organizacao');
    assert.match(await sala.innerText(), /O Pároco\s+Conselho Pastoral\s+Secretariado Permanente\s+Conselho Económico/);
    assert.equal(await sala.locator('details').count(), 7);
    assert.equal(await sala.locator('details[open]').count(), 0);
    await sala.getByText('Evangelização', { exact: true }).click();
    assert.deepEqual((await sala.locator('details[open] li > span').allInnerTexts()), [
      'Familiar', 'Famílias com Vida', 'Preparação para o Batismo (CPB)', 'Catequese Paroquial', 'Grupos de Vida',
      'Adultos', 'Catequese de Adultos', 'Deus & Eu', 'Juvenil', 'Agrupamento 1246 — Escuteiros (CNE)', 'Grupo de Jovens'
    ]);
    await sala.locator('[data-voltar]').click();
    await azulejo(p, 'movimentos').waitFor();
    assert.equal(await comFoco(p), 'movimentos');
  }));

  test('a organização segue os nomes e o horário do Cartório, sem fechar a área aberta', () => comPagina({ ...TELEMOVEL, caminho: `${caminho}#sala-organizacao` }, async (p, ctx) => {
    await p.locator('#sala-organizacao').getByText('Associações', { exact: true }).click();
    const outra = await ctx.newPage();
    await outra.goto(p.url());
    await outra.evaluate(async () => {
      const { estadoInicial, guardarMovimento } = await import('../../shared/motor-paroquia.js');
      const estado = guardarMovimento(estadoInicial(new Date('2026-12-22T15:00:00Z')), { id: 'areias', nome: 'Areias renovada (Exemplo)', resumo: 'Texto novo (Exemplo).' });
      estado.semanal.cartorio = '09h00–11h00';
      localStorage.setItem('paroquia_spsje_demo_v1', JSON.stringify(estado));
    });
    await p.locator('#sala-organizacao details[open]', { hasText: 'Areias renovada (Exemplo)' }).waitFor();
    assert.match(await p.locator('#sala-organizacao').innerText(), /09h00–11h00/);
    await outra.close();
    await p.getByRole('link', { name: 'Conhecer os grupos e falar com eles' }).click();
    await p.getByRole('heading', { level: 1, name: 'Grupos e encontros' }).waitFor();
    await p.locator('#sala-movimentos').getByRole('link', { name: 'Como nos organizamos' }).click();
    await p.getByRole('heading', { level: 1, name: 'Como nos organizamos' }).waitFor();
  }));

  test('em papel, a organização sai completa, mesmo com as áreas fechadas', () => comPagina({ ...TELEMOVEL, caminho: `${caminho}#sala-organizacao` }, async (p) => {
    const aVista = () => p.locator('#organizacao li > span').evaluateAll((nomes) => nomes.filter((e) => e.checkVisibility() && e.closest('div').clientHeight > 5).length);
    const total = await p.locator('#organizacao li > span').count();
    assert.equal(await aVista(), 3, 'no ecrã, com tudo fechado, só se veem os três conselhos');
    await p.emulateMedia({ media: 'print' });
    assert.equal(await aVista(), total);
    assert.equal(await p.getByText('Toque numa área').isVisible(), false);
  }));

  for (const [largura, maior] of [[320, false], [320, true], [390, false], [768, true], [1280, false], [1280, true]]) {
    test(`com todas as áreas da organização abertas a ${largura}px, letra ${maior ? 'maior' : 'normal'}`, () => comPagina({ ...TELEMOVEL, largura, caminho: `${caminho}#sala-organizacao` }, async (p) => {
      if (maior) await p.click('#btn-texto');
      await p.locator('#sala-organizacao details').evaluateAll((todos) => todos.forEach((d) => { d.open = true; }));
      await verificarVista(p, 'organização aberta');
    }));
  }

  test('o painel inteiro cabe no ecrã de um computador comum', () => comPagina({ caminho, largura: 1280, altura: 844 }, async (p) => {
    const fundo = await p.locator('.parede').evaluate((e) => e.getBoundingClientRect().bottom);
    assert.ok(fundo <= 844, `a parede acaba a ${fundo}px`);
  }));

  test('nas peças, a legenda nunca sai do azulejo, mesmo com nomes compridos', async () => {
    const vistas = [[320, false], [320, true], [360, false], [390, true], [768, false], [768, true], [1024, false], [1024, true], [1280, true]];
    const datas = [
      '2027-05-13T10:00:00Z', '2026-12-23T20:00:00Z', '2026-12-30T20:00:00Z', '2027-03-26T09:00:00Z',
      '2027-11-18T10:00:00Z', '2027-12-05T10:00:00Z', '2027-01-02T10:00:00Z'
    ];
    for (const agora of datas) await emVarias(vistas, ([largura, maior]) => comPagina({ ...TELEMOVEL, largura, agora }, async (p) => {
      if (maior) await p.click('#btn-texto');
      const saem = await p.locator('.azulejo .legenda').evaluateAll((todas) => todas.filter((l) => {
        const [dentro, fora] = [l.getBoundingClientRect(), l.parentElement.getBoundingClientRect()];
        const figura = l.parentElement.querySelector('.quadro')?.getBoundingClientRect();
        return dentro.top < fora.top || dentro.bottom > fora.bottom + 1 || l.scrollWidth > l.clientWidth + 1 || l.scrollHeight > l.clientHeight + 1 || (figura && figura.height < 30);
      }).map((l) => l.textContent));
      assert.deepEqual(saem, [], `${largura}px, letra ${maior ? 'maior' : 'normal'}, ${agora}`);
    }));
  });

  for (const largura of [320, 390, 1280]) {
    for (const maior of [false, true]) {
      const vista = { ...TELEMOVEL, largura, altura: 760 };
      const preparar = async (p) => { if (maior) await p.click('#btn-texto'); };
      test(`todos os versos a ${largura}px, letra ${maior ? 'maior' : 'normal'}`, () => comPagina(vista, async (p) => {
        await preparar(p);
        for (const id of AZULEJOS) {
          await azulejo(p, id).click();
          await verso(p).waitFor();
          await verificarVista(p, `verso ${id}`);
          await p.keyboard.press('Escape');
          await verso(p).waitFor({ state: 'detached' });
        }
      }));

      test(`todas as salas a ${largura}px, letra ${maior ? 'maior' : 'normal'}`, () => comPagina(vista, async (p) => {
        await preparar(p);
        for (const id of SALAS) {
          await p.evaluate((sala) => { window.location.hash = `sala-${sala}`; }, id);
          await p.locator(`#sala-${id} h1`).waitFor();
          if (id === 'vela') await p.click('#vela-botao');
          await verificarVista(p, `sala ${id}`);
        }
      }));
    }
  }
});
