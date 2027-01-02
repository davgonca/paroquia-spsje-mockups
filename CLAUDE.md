# Contexto do Projeto — Paróquia de São Pedro e São João do Estoril (Maquetes)

## Leitura Obrigatória no Início de Cada Sessão
1. **Ler primeiro [`CONTEXTO.md`](CONTEXTO.md)** — fonte única de verdade partilhada entre humanos, Antigravity e Claude Code (estado atual, decisões, feedback do Cartório, contratos técnicos e **Diário de Passagem**).
2. **Antes de fazer `git push`**, acrescentar uma linha na secção **«9. Diário de Passagem»** de `CONTEXTO.md` com o que ficou fechado e o próximo passo.
3. **Documentos detalhados:**
   - Especificação: [`docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md`](docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md)
   - Plano do piloto end-to-end: [`docs/superpowers/plans/2026-12-23-piloto-end-to-end-reencaminhamento.md`](docs/superpowers/plans/2026-12-23-piloto-end-to-end-reencaminhamento.md)

## Como trabalhar com o David
- **Idioma:** Português de Portugal (`pt-PT`) em 100% da interface, textos, commits e comunicação.
- **Plano primeiro, sempre:** apresentar o plano e esperar pelo OK antes de construir código novo ou alterar arquitetura.
- **Uma pergunta de cada vez** quando faltar contexto.
- **PRs pequenos por tarefa** (facilita revisão cruzada entre Antigravity e Claude Code).
- **Imagens em todos os PRs abertos para review:** a descrição mostra o que mudou, com antes e depois quando fizer sentido, para o David aprovar com mais facilidade. As imagens ficam em `docs/pr/<data>-<tema>/`.

## Contratos Partilhados (não duplicar fora de `shared/`)
- **Regra obrigatória de não duplicação:** **nunca duplicar horários** (Missas, Capela de N.ª Sr.ª do Livramento, Lausperene, Cartório ou horários especiais), **tabelas de reencaminhamento**, **tokens de cor** nem **controlos/chaves de conforto visual** fora de `shared/` — `index.html`, `cartorio/` e todas as propostas em `propostas/*` consomem exclusivamente os módulos abaixo:
  - `shared/tokens.css` — paleta oficial e tipografia comuns (`#1D4362`, azul litúrgico `#262E5E`, ouro `#B88735` / tinta `#6B490E`, esmalte `#FAF8F4`, madeira `#4B2E1E`).
  - `shared/conforto.js` — conforto visual em **todas** as páginas: chave `paroquia_spsje_conforto`, atributos `data-texto-maior` e `data-sem-movimento` em `<html>`, **IDs de botões padronizados `#btn-texto` (com `aria-pressed`) e `#btn-movimento` (WCAG 2.2.2, sem `aria-pressed`)**, e sincronização entre separadores via evento `storage`.
  - `shared/paroquia-data.js` — fonte única de dados oficiais da paróquia (contactos, moradas e caminhos no Google Maps em `LIGACOES_MAPA`, horários do cartaz, guia dos 6 Sacramentos + nota vocacional sobre a Ordem, 24 grupos confirmados e os logótipos entregues, a organização da paróquia em `ORGANIZACAO`, áreas do site, arquivo do boletim e `ROTAS_REENCAMINHAMENTO`).
  - `shared/motor-paroquia.js` — motor puro e imutável de horários (`proximaMissa`, `estadoCartorio`, `missasDoDia`, `missasDisponiveis`, `horarioDoDia`), pedidos e Sacramentos, validação RGPD art. 9.º, reencaminhamento para email (`reencaminharPedido` nos modos `resumo_estruturado` e `aviso_minimo`), conteúdos CMS e migração transparente `versao: 1 → 2` sobre a chave `paroquia_spsje_demo_v1` com fuso fixo `Europe/Lisbon`.
  - `shared/horarios-texto.js` — textos dos horários em português (próxima Missa, Capela no próximo domingo, semana agrupada como no cartaz), usados pelo índice e pelas 5 propostas.
  - `shared/calendario-liturgico.js` (com `shared/santos.js`) — tempo, cor, ciclo, festas móveis e santos de cada dia: nunca calcular datas litúrgicas noutro sítio.
  - `shared/leituras.js` — referências das leituras, resumos por palavras próprias e ligação aos textos oficiais (**nunca copiar** os textos do Lecionário, que têm direitos de autor; o pedido de autorização está em `docs/pedido-autorizacao-leituras.md`). Também diz as referências por extenso (`referenciaPorExtenso`).
  - `shared/voz.js` — leitura em voz alta com a voz do próprio aparelho (`ligarVoz`): lê os elementos `data-ouvir`, por ordem, com pausa, parar e mais devagar. Nada começa sozinho.
  - `shared/vida-paroquial.js` — símbolos, orações, notícias, encontros e formas de ajudar; tudo o que não estiver confirmado leva `(Exemplo)`.
  - `shared/perguntas.js` — perguntas frequentes (`perguntasFrequentes(estado)`) e lista «Por fazer» (`POR_FAZER`) da proposta 5. As respostas só dizem o que está confirmado; o resto fica «a confirmar com a paróquia». Quando a paróquia responder a um ponto, atualizar a resposta e tirá-lo da lista.
  - `shared/transporte.js` — adaptador de despacho e reencaminhamento (`criarTransporte`: modo `demo` em `localStorage` com *honeypot* e histórico de emails simulados + contrato HTTP `producao` sem segredos no navegador).
  - `shared/site-publico.js` — controlador reutilizável das 5 propostas (`iniciarSitePublico`), hidratando blocos `data-bloco="..."` com DOM seguro (sem `innerHTML`) e sincronização ao vivo com `cartorio/` (`?de=<propostaId>#pedido=<ID>`) e `index.html`.
  - `shared/site-base.css` — estilos base comuns às 5 propostas (barra de pré-visualização, acessibilidade, guia de Sacramentos, formulários, cartão de pré-visualização de email reencaminhado, movimentos, boletim, acolhimento e rodapé comum).
  - `shared/print-publico.css` — folha de impressão limpa para horários, Boletim Pastoral e contactos nas 5 propostas (a par de `cartorio/print.css` para a Folha de Intenções).

## Regras Inegociáveis do Projeto
1. **Privacidade e RGPD (repositório público):**
   - Nunca incluir fotos com rostos identificáveis de paroquianos ou dados pessoais reais (exemplos sempre marcados `(Exemplo)`).
   - Manter `<meta name="robots" content="noindex, nofollow">` em todas as páginas e `Disallow: /` em `robots.txt`.
   - Não inventar fachadas sintéticas da igreja ou da Capela do Livramento; imagens em `img/azulejo-*.webp` são sempre marcadas como *«Imagem ilustrativa»*.
   - RGPD Art. 9.º: nos formulários do site, exigir consentimento informativo obrigatório (`consentimentoRgpd === true`), nunca recolher anexos de identificação nem dados clínicos (ex.: Unção dos Doentes) e respeitar os dois modos de email configuráveis (`resumo_estruturado` vs. `aviso_minimo` sem dados pessoais no corpo).
2. **Identidade e Dados Oficiais:**
   - Preservar horários reais do cartaz (Missas, Capela de N.ª Sr.ª do Livramento quinzenal, Lausperene, Cartório 2.ª–6.ª 10h–12h e 16h–18h, Donativos MBWAY `91 742 70 53`, telefone `+351 21 466 1819`, emails `geral@paroquiaspedroesjoao.pt` e `cartorio@paroquiaspedroesjoao.pt`).
   - Preservar os 24 grupos reais confirmados pelo organograma da paróquia (**Agrupamento 1246, FNA, Mar Solidário, Conferência Vicentina N.ª Sr.ª das Graças, Ministros da Palavra e Extraordinários da Comunhão, Acólitos, Associação Cultural das Areias, Catequese, Renovamento Carismático, LIAM, Gerações (Grupo Coral), Fé e Luz, Famílias com Vida, Movimento de Apoio a Doentes, Grupos Bíblicos, Legião de Maria, Grupos de Vida (GV), Preparação para o Batismo (CPB), Catequese de Adultos, Deus & Eu, Grupo de Jovens, Equipa de Acolhimento, Biblioteca e Passeios e Peregrinações**) e a ligação ao **CSPSPSJE** (`cspspsje.pt`). Uma descrição que o responsável ainda não confirmou leva `(Exemplo)`.
   - **Logótipos:** usar os da paróquia (`img/logo-paroquia-completo.svg`, roxo, em fundos claros; `img/logo-paroquia-completo-branco.svg` em fundos escuros) e os dos movimentos (`img/movimentos/`, registados em `LOGOTIPOS_MOVIMENTOS`) sem lhes alterar o desenho nem as cores. `img/logo-paroquia.svg` fica para ícones pequenos.
3. **Acessibilidade Intergeracional & Segurança Front-End:**
   - WCAG 2.1 AA mínimo (AAA no corpo de texto), alvos tácteis `>= 44px`, «Pausar movimento» (`#btn-movimento`, WCAG 2.2.2, sem `aria-pressed`) e «Texto maior (A+)» (`#btn-texto`).
   - Zero scripts inline, zero `style="..."` inline no HTML, zero `innerHTML` (CSP limpa; usar apenas `createElement` / `textContent`) e folhas de impressão limpas (`shared/print-publico.css` e `cartorio/print.css`).
