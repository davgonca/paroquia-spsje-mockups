/* 4 percursos ponta a ponta (E2E) do piloto entre as 5 propostas públicas e o Painel do Cartório */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, comPagina, verificarVista } from './apoio.mjs';

const abrirSeccao = (p, nome) => p.locator('summary', { hasText: nome }).click();

describe('Piloto end-to-end (propostas ↔ Cartório)', { concurrency: 2 }, () => {
  test('E2E 1: guia do Batismo → validação RGPD → email para o Cartório → abertura direta no Painel', () => comPagina({
    caminho: 'propostas/luz-e-presenca/index.html',
    largura: 390,
    reducedMotion: 'reduce'
  }, async (p) => {
    const cartaoBatismo = p.locator('[data-sacramento="batismo"]');
    await cartaoBatismo.locator('summary').click();
    assert.match(await cartaoBatismo.textContent(), /Assento de nascimento/);
    await cartaoBatismo.locator('[data-iniciar-pedido="batizado"]').click();

    await p.locator('#pedido-titulo-ativo', { hasText: 'Pedido: Batismo' }).waitFor();
    await p.fill('#pedido-nome', 'Sofia E2E (Exemplo)');
    await p.fill('#pedido-contacto', '000 000 101');
    await p.fill('#pedido-email-contacto', 'sofia.e2e@exemplo.invalid');
    await p.fill('#pedido-pormenores', 'Batismo previsto para a primavera (Exemplo).');

    /* Sem consentimento RGPD deve bloquear com erro acessível */
    await p.click('#pedido-submeter');
    assert.match(await p.locator('#erro-pedido-rgpd').textContent(), /RGPD/i);
    assert.equal(await p.locator('[data-confirmacao-pedido]').isHidden(), true);

    /* Com consentimento RGPD submete, gera pré-visualização e abre direto no Cartório */
    await p.check('#pedido-rgpd');
    await p.click('#pedido-submeter');

    const confirmacao = p.locator('[data-pedido-id="PED-2026-008"]');
    await confirmacao.waitFor();
    const textoConfirmacao = await confirmacao.textContent();
    assert.match(textoConfirmacao, /cartorio@paroquiaspedroesjoao\.pt/);
    assert.match(textoConfirmacao, /\[Batizado\] PED-2026-008/);
    assert.match(textoConfirmacao, /sofia\.e2e@exemplo\.invalid/);
    assert.match(textoConfirmacao, /Sofia E2E \(Exemplo\)/);

    await verificarVista(p, 'confirmação do pedido em 390px');

    /* Pesquisar um termo sem resultados no ato escuro mantém contraste AA/AAA */
    await p.fill('#movimentos-pesquisa', 'termo-inexistente-e2e');
    await p.locator('.movimentos-vazio').waitFor();
    await verificarVista(p, 'estado vazio da pesquisa de movimentos em 390px');
    await p.locator('.movimentos-vazio button').click();

    await p.locator('[data-ver-no-cartorio="PED-2026-008"]').click();
    await p.locator('#pedido-nome', { hasText: 'Sofia E2E (Exemplo)' }).waitFor();
    assert.equal(await p.locator('#link-voltar-proposta').isHidden(), false);
    assert.match(await p.locator('#link-voltar-proposta').getAttribute('href'), /luz-e-presenca\/index\.html$/);
  }));

  test('E2E 2: Unção só por telefone no site + modo Aviso Mínimo RGPD sem dados pessoais no email', () => comPagina({
    caminho: 'cartorio/index.html',
    reducedMotion: 'reduce'
  }, async (p) => {
    await p.locator('.assento').first().waitFor();
    await p.click('#papel-paroco');
    await p.click('#tab-conteudos');
    await abrirSeccao(p, 'Reencaminhamento de emails');
    await p.check('#modo-email-aviso_minimo');
    await p.waitForFunction(() => /Aviso mínimo/.test(document.getElementById('anuncio').textContent));

    await p.goto(`${BASE}propostas/casa-comum/index.html`, { waitUntil: 'networkidle' });

    /* Unção dos Doentes tem só informação e telefone, sem botão de formulário nem opção no seletor */
    const cartaoUncao = p.locator('[data-sacramento="uncao"]');
    const textoUncao = await cartaoUncao.textContent();
    assert.match(textoUncao, /\+351 21 466 1819/);
    assert.match(textoUncao, /Contacto a indicar pela paróquia/);
    assert.equal(await cartaoUncao.locator('[data-iniciar-pedido]').count(), 0);
    assert.equal(await p.locator('[data-tipo-pedido="uncao"]').count(), 0);

    /* Submeter Batismo em aviso_minimo não pode expor nome, contacto, email nem pormenores */
    await p.locator('[data-sacramento="batismo"] [data-iniciar-pedido="batizado"]').click();
    await p.fill('#pedido-nome', 'Diogo Privado (Exemplo)');
    await p.fill('#pedido-contacto', '000 000 202');
    await p.fill('#pedido-email-contacto', 'diogo.privado@exemplo.invalid');
    await p.fill('#pedido-pormenores', 'Detalhe confidencial E2E');
    await p.check('#pedido-rgpd');
    await p.click('#pedido-submeter');

    const preview = p.locator('[data-pedido-id="PED-2026-008"] .email-preview');
    await preview.waitFor();
    const textoEmail = await preview.textContent();
    assert.match(textoEmail, /PED-2026-008/);
    assert.match(textoEmail, /Aviso mínimo RGPD/);
    assert.doesNotMatch(textoEmail, /Diogo Privado|000 000 202|diogo\.privado|Detalhe confidencial/);

    /* Iniciar outro pedido a partir de um cartão após confirmação limpa pormenores antigos e exige novo RGPD */
    await p.locator('[data-sacramento="crisma"] [data-iniciar-pedido="crisma"]').click();
    await p.locator('#pedido-titulo-ativo', { hasText: 'Pedido: Crisma' }).waitFor();
    assert.equal(await p.locator('#pedido-rgpd').isChecked(), false);
    assert.equal(await p.locator('#pedido-pormenores').inputValue(), '');
  }));

  test('E2E 3: Missa → confirmar e imprimir Folha de Intenções → Horário Especial atualiza alertas e formulário', () => comPagina({
    caminho: 'propostas/luz-e-presenca/index.html',
    reducedMotion: 'reduce'
  }, async (p) => {
    await p.click('[data-tipo-pedido="missa"]');
    await p.fill('#pedido-data', '2026-12-27');
    await p.selectOption('#pedido-hora', '10h00|Igreja Paroquial');
    await p.fill('#pedido-intencao', 'Pela paz da comunidade (Exemplo)');
    await p.fill('#pedido-nome', 'Rita E2E (Exemplo)');
    await p.fill('#pedido-contacto', '000 000 303');
    await p.check('#pedido-rgpd');
    await p.click('#pedido-submeter');

    await p.locator('[data-ver-no-cartorio="PED-2026-008"]').click();
    await p.locator('#pedido-nome', { hasText: 'Rita E2E (Exemplo)' }).waitFor();
    await p.selectOption('#t-estado', 'confirmado');
    await p.click('#t-guardar');

    /* Folha de Intenções mostra a intenção confirmada sem nome de quem pediu nem contacto */
    await p.click('#tab-intencoes');
    await p.fill('#i-data', '2026-12-27');
    await p.selectOption('#i-missa', '10h00|Igreja Paroquial');
    const folha = await p.locator('#folha').textContent();
    assert.match(folha, /Pela paz da comunidade \(Exemplo\)/);
    assert.doesNotMatch(folha, /Rita E2E|000 000 303/);

    /* Criar Horário Especial em 2026-12-27 que apaga a Missa das 10h00 */
    await p.click('#tab-conteudos');
    await p.fill('#e-data', '2026-12-27');
    await p.fill('#e-nome', 'Festa Especial (Exemplo)');
    await p.fill('#e-missas', '12h00');
    await p.click('#e-guardar');

    await p.click('#tab-pedidos');
    assert.match(await p.locator('#linha-PED-2026-008').textContent(), /A Missa mudou/);

    /* Voltar à proposta e confirmar que 10h00 desapareceu do seletor e 12h00 está disponível */
    await p.goto(`${BASE}propostas/luz-e-presenca/index.html`, { waitUntil: 'networkidle' });
    await p.fill('#pedido-data', '2026-12-27');
    const opcoes = await p.locator('#pedido-hora option').evaluateAll((els) => els.map((e) => e.value));
    assert.deepEqual(opcoes, ['12h00|Igreja Paroquial']);
  }));

  test('E2E 4: CMS sem código no Cartório + conforto persistem ao vivo nas Propostas 3 e 4', () => comPagina({
    caminho: 'cartorio/index.html',
    reducedMotion: 'no-preference'
  }, async (p) => {
    await p.locator('.assento').first().waitFor();
    await p.click('#papel-paroco');
    await p.click('#tab-conteudos');

    await abrirSeccao(p, 'Aviso no topo do site');
    await p.fill('#a-texto', 'Aviso E2E ao vivo (Exemplo)');
    await p.check('#form-aviso input[name="ativo"]');
    await p.click('#a-guardar');

    await abrirSeccao(p, 'Boletim da semana');
    await p.fill('#b-titulo', 'Boletim E2E Publicado (Exemplo)');
    await p.fill('#b-texto', 'Texto pastoral de demonstração E2E.');
    await p.click('#b-publicar');

    await abrirSeccao(p, 'Movimentos');
    await p.selectOption('#m-id', '');
    await p.fill('#m-nome', 'Coro Juvenil E2E (Exemplo)');
    await p.fill('#m-resumo', 'Ensaios ao sábado (Exemplo).');
    await p.click('#m-guardar');

    await p.click('#btn-texto');
    await p.click('#btn-movimento');

    for (const caminho of ['propostas/caminho-e-comunidade/index.html', 'propostas/traco-paroquial/index.html']) {
      await p.goto(`${BASE}${caminho}`, { waitUntil: 'networkidle' });
      assert.match(await p.locator('[data-bloco="aviso"]').textContent(), /Aviso E2E ao vivo \(Exemplo\)/);
      assert.match(await p.locator('[data-bloco="boletim"]').textContent(), /Boletim E2E Publicado \(Exemplo\)/);
      assert.match(await p.locator('[data-bloco="boletim"]').textContent(), /Texto pastoral de demonstração E2E\./);
      assert.match(await p.locator('[data-bloco="movimentos"]').textContent(), /Coro Juvenil E2E \(Exemplo\)/);

      const atributos = await p.evaluate(() => ({
        textoMaior: document.documentElement.hasAttribute('data-texto-maior'),
        semMovimento: document.documentElement.hasAttribute('data-sem-movimento')
      }));
      assert.deepEqual(atributos, { textoMaior: true, semMovimento: true });

      /* Contactar o novo movimento pré-seleciona-o e encaminha via Cartório */
      await p.locator('.movimento-cartao', { hasText: 'Coro Juvenil E2E (Exemplo)' }).locator('button').click();
      assert.match(await p.locator('.form-pedido-meta').textContent(), /cartorio@paroquiaspedroesjoao\.pt/);
    }
  }));
});
