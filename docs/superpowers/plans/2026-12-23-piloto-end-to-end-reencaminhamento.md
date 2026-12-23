# Piloto End-to-End com Reencaminhamento Inteligente — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Evoluir o repositório `paroquia-spsje-mockups` para um piloto completo ponta a ponta (MVP/PoC próximo do site final) com as 4 propostas visuais completas, guia e formulários de todos os Sacramentos, motor de reencaminhamento inteligente para email do Cartório/Movimentos (com pré-visualização real e adaptador pronto para produção), sincronização bidirecional ao vivo com o Painel do Cartório e verificação automatizada de acessibilidade e fluxos E2E em CI.

**Architecture:** Um único núcleo sem dependências externas em `shared/` concentra os dados oficiais (`paroquia-data.js`), o motor puro e imutável de horários, pedidos, reencaminhamento e conteúdos (`motor-paroquia.js`), a camada de transporte intercambiável (`transporte.js`, modo `demo` em `localStorage` + contrato HTTP de produção) e o controlador reutilizável do site público (`site-publico.js`). Cada uma das 4 propostas em `propostas/<slug>/` mantém HTML semântico, layout, ritmo e CSS próprios ligados a esse mesmo motor, partilhando estado em tempo real com `cartorio/` e `index.html`.

**Tech Stack:** HTML5 semântico, CSS moderno (`tokens.css`, `@view-transition`, `animation-timeline: scroll()/view()` progressivo), JavaScript ES Modules puro (zero frameworks, zero build step), Node `node:test`, `html-validate`, Playwright + `@axe-core/playwright`, GitHub Actions + GitHub Pages.

**Spec:** [`docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md`](../specs/2026-12-22-paroquia-spsje-mockups-design.md) (a atualizar na Tarefa 1 com o feedback do Cartório: guia/formulários completos de Sacramentos e reencaminhamento estruturado para email).

---

## Global Constraints

- **Idioma:** Português de Portugal (`lang="pt-PT"`) em 100% da interface, mensagens de erro, testes de copy e commits.
- **Privacidade e RGPD (repositório público):** `<meta name="robots" content="noindex, nofollow">` em todas as páginas HTML; `robots.txt` com `Disallow: /`; zero dados pessoais reais (todos os exemplos marcados `(Exemplo)`); zero fotografias com rostos; zero fachadas sintéticas inventadas; nos formulários do site, exigir consentimento informativo RGPD Art. 9.º e nunca recolher anexos de CC nem diagnósticos clínicos.
- **Identidade oficial:** cor oficial `#1D4362` (`shared/tokens.css`), logótipo vetorizado (`img/logo-paroquia.svg` e `img/logo-paroquia-traco.svg`), imagens WebP de azulejos marcadas como ilustrativas, horários reais do cartaz e os 8 movimentos confirmados + ligação `cspspsje.pt`.
- **Acessibilidade intergeracional (WCAG 2.1 AA mínimo; AAA no texto corrido):** contraste `>= 4.5:1` (`>= 7:1` no corpo), um único `<h1>` visível por página, ligação «Saltar para o conteúdo», foco visível `:focus-visible`, alvos tácteis `>= 44×44px`, `shared/conforto.js` em todas as páginas («Texto maior (A+)» + «Pausar movimento» WCAG 2.2.2 sem `aria-pressed`), `print.css` limpa.
- **Segurança Front-End (CSP limpa):** zero scripts inline, zero atributos `style="..."` no HTML e construção de DOM sem `innerHTML` (apenas `createElement` / `textContent`).
- **Fuso horário:** todos os cálculos de datas e horas usam `Europe/Lisbon` (incluindo horário de verão).

---

## Review Focus

1. **Formatos de hora digitados por humanos (`10:00`, `10h`, `09:30`, `9h30`)** — pessoas no Cartório usam frequentemente `:` ou omitem os minutos; [`lerHora`](../../../shared/motor-paroquia.js) deve normalizar formatos válidos para `10h00`/`9h30` e rejeitar inválidos (`25:00`, `10h75`, texto livre). *(Pinado na Tarefa 2.)*
2. **Migração e sincronização de estado entre separadores (`versao: 1` → `versao: 2` e `conforto.js`)** — quem já abriu a demonstração anterior no navegador não pode perder pedidos nem crashar; preferências «Texto maior» e «Pausar movimento» devem persistir ao navegar entre `index.html`, `propostas/*` e `cartorio/`. *(Pinado nas Tarefas 2 e 5.)*
3. **RGPD Art. 9.º no reencaminhamento para email e na Unção dos Doentes** — submissões pelo site sem consentimento RGPD têm de ser rejeitadas; o modo `aviso_minimo` nunca pode incluir nome, contacto, intenção ou pormenores no corpo do email; o modo `resumo_estruturado` tem de respeitar campos mínimos. A Unção dos Doentes não tem formulário no site: só informação e telefone (decisão do David de 2026-12-23). *(Pinado nas Tarefas 2 e 3.)*
4. **Horário especial a apagar todas as Missas de um dia ou alterar a hora** — `proximaMissa()` tem de saltar dias sem Missa (até 14 dias à frente), `estadoCartorio()` tem de reportar `Fechado` quando `cartorioFechado: true` e o seletor de Missas no formulário público não pode oferecer horas apagadas nem passadas. *(Pinado na Tarefa 2.)*
5. **Telemóvel (`390×844`) com «Texto maior (A+)» ativo** — nenhuma das 6 páginas (índice, Cartório e 4 propostas) pode apresentar overflow horizontal (`scrollWidth <= clientWidth`), violações `axe-core` WCAG 2.1 AA ou erros de consola. *(Pinado na Tarefa 8.)*

---

## Mapa de Ficheiros (Arquitetura do Piloto)

| Ficheiro | Ação | Responsabilidade única |
|---|---|---|
| `docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md` | Modificar | Registar guia completo de Sacramentos, motor de reencaminhamento por tipo e modos de email RGPD |
| `CLAUDE.md` | Modificar | Fixar contratos partilhados (`shared/*`, `conforto.js`, `transporte.js`) para sincronia entre Antigravity e Claude Code |
| `img/azulejo-adoracao-luz*.webp` | Remover | Limpar imagens órfãs retiradas no PR #1 |
| `shared/paroquia-data.js` | Modificar | Fonte única: contactos, horários oficiais, 6 Sacramentos (+ nota Ordem), 8 movimentos reais com `categoria`/`email` + 4 exemplos «a confirmar», 4 áreas pastorais, 3 boletins de arquivo e tabela `ROTAS_REENCAMINHAMENTO` |
| `shared/motor-paroquia.js` | Modificar | Motor puro imutável: `lerHora` flexível, `proximaMissa`, `estadoCartorio`, novos tipos (`crisma`, `uncao`, `acolhimento`, `movimento`), `reencaminharPedido`, `mudarModoEmail`, validação RGPD no site, migração `v1 → v2` |
| `shared/transporte.js` | Criar | Adaptador de despacho ponta a ponta (`criarTransporte`): modo `demo` (`localStorage` + fila de emails simulados) e contrato HTTP `producao` (payload padronizado + honeypot) |
| `shared/conforto.js` | Modificar | Suportar `data-texto-maior` e `data-sem-movimento` de forma resiliente (sem falhar se algum botão não existir) e emitir evento `paroquia:conforto` |
| `shared/tokens.css` | Modificar | Completar tokens de cor/escala usados por `index.html`, `cartorio/` e `propostas/*` |
| `shared/site-base.css` | Criar | Estilos base partilhados das 4 propostas: barra de estúdio, acessibilidade, guia de Sacramentos, formulários, cartão de pré-visualização de email reencaminhado, movimentos, boletim, acolhimento e rodapé comum |
| `shared/print-publico.css` | Criar | Folha de impressão limpa para horários, Boletim Pastoral e contactos nas 4 propostas |
| `shared/site-publico.js` | Criar | Controlador reutilizável das 4 propostas: renderiza ao vivo aviso/horários especiais, Próxima Missa, Cartório aberto/fechado, guia+formulários de Sacramentos/Missas/Certidões, pré-visualização do email reencaminhado + link direto para o Cartório, diretório filtrável de movimentos, boletim e sincronia `storage` |
| `cartorio/index.html`, `cartorio/painel.js`, `cartorio/painel.css` | Modificar | Abrir pedido via `#pedido=ID`, suportar novos tipos (incl. Unção urgente, registada pelo Cartório depois do telefonema), separador/bloco de Reencaminhamento de Emails (alternar `resumo_estruturado` vs `aviso_minimo` + registo de emails enviados), preencher `[data-erro-geral]` e botão «Abrir no Site Público» |
| `index.html`, `esboco/esboco.css`, `esboco/esboco.js` | Modificar | Unificar com `shared/tokens.css`, `shared/conforto.js`, `shared/motor-paroquia.js`; ligar cada cartão à sua proposta completa (`propostas/<slug>/`), manter «Dar opinião» e acrescentar Quadro Comparativo de Arquitetura, Reencaminhamento e Alojamento Final |
| `propostas/luz-e-presenca/` (`index.html`, `estilo.css`) | Criar | Maquete completa 1 — Cinemática & Contemplativa (atos azul/esmalte, progresso de leitura CSS, revelações `view()`, pausa de movimento) |
| `propostas/casa-comum/` (`index.html`, `estilo.css`) | Criar | Maquete completa 2 — Editorial Luminosa & Acessibilidade em 1.º Lugar («Hoje na Paróquia» no topo, letra 16px+ base) |
| `propostas/caminho-e-comunidade/` (`index.html`, `estilo.css`) | Criar | Maquete completa 3 — Orientada a Ações & Movimentos (4 portas de intenção, protagonismo aos movimentos e assistente de pedidos) |
| `propostas/traco-paroquial/` (`index.html`, `estilo.css`) | Criar | Maquete completa 4 — Arquitetónica & Editorial de Revista (geometria do logótipo, juntas de azulejo, serif + sans, destaque ao Boletim e Livramento) |
| `docs/arquitetura-producao-reencaminhamento.md` | Criar | Blueprint de passagem a produção: fluxo de reencaminhamento real, 3 opções de alojamento/CMS sem código e checklist RGPD Art. 9.º |
| `tests/motor-paroquia.test.js` | Modificar | Ampliar testes unitários (formatos de hora, `proximaMissa`, `estadoCartorio`, reencaminhamento, modos RGPD, migração v1→v2, transporte) |
| `tests/ui-e2e.mjs`, `.htmlvalidate.json`, `package.json`, `.github/workflows/qualidade.yml` | Criar/Modificar | Validação HTML, suíte Playwright + `@axe-core/playwright` (desktop + telemóvel + 5 fluxos E2E) e CI automático no GitHub Actions |

---

### Task 1: Alinhar Especificação, Contratos entre Agentes e Limpeza do Repo

**Files:**
- Modify: `docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md`
- Modify: `CLAUDE.md`
- Delete: `img/azulejo-adoracao-luz.webp`, `img/azulejo-adoracao-luz-640.webp`

**Interfaces:**
- Produces: Especificação atualizada com o Guia dos 6 Sacramentos (+ nota Ordem), tabela de reencaminhamento por tipo/origem e os dois modos de email RGPD (`resumo_estruturado` vs. `aviso_minimo`); contrato em `CLAUDE.md` listando os módulos obrigatórios em `shared/`.

- [ ] **Step 1: Atualizar a especificação** em `docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md` acrescentando: (a) secção de Sacramentos completos (Batismo, 1.ª Comunhão/Catequese, Crisma jovens e adultos, Reconciliação/Confissões, Unção dos Doentes só com informação e telefone, sem formulário, Matrimónio + nota vocacional sobre a Ordem); (b) matriz de reencaminhamento de formulários para email (`cartorio@paroquiaspedroesjoao.pt`, `geral@paroquiaspedroesjoao.pt`; os contactos para movimentos seguem para o Cartório, que os encaminha) com os dois modos configuráveis (`resumo_estruturado` — pedido do Cartório — e `aviso_minimo` — máxima proteção RGPD); (c) sincronização em tempo real entre `index.html`, `propostas/*` e `cartorio/`.
- [ ] **Step 2: Atualizar `CLAUDE.md`** documentando a lista exata de contratos partilhados (`shared/tokens.css`, `shared/conforto.js`, `shared/paroquia-data.js`, `shared/motor-paroquia.js`, `shared/transporte.js`, `shared/site-publico.js`) e a regra de nunca duplicar horários nem controlos de conforto fora de `shared/`.
- [ ] **Step 3: Remover os ficheiros de imagem órfãos** `img/azulejo-adoracao-luz.webp` e `img/azulejo-adoracao-luz-640.webp` (retirados do esboço no PR #1).
- [ ] **Step 4: Verificar ausência de referências partidas**

Run: `grep -rn "azulejo-adoracao-luz" . --exclude-dir=.git || echo "OK: sem referências"`
Expected: `OK: sem referências`

- [ ] **Step 5: Commit**

```bash
git add docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md CLAUDE.md
git rm img/azulejo-adoracao-luz.webp img/azulejo-adoracao-luz-640.webp
git commit -m "docs: atualizar especificação e contratos com Sacramentos e reencaminhamento para email"
```

---

### Task 2: Evoluir Dados Oficiais (`shared/paroquia-data.js`) e Motor Puro (`shared/motor-paroquia.js`)

**Files:**
- Modify: `shared/paroquia-data.js`
- Modify: `shared/motor-paroquia.js`
- Test: `tests/motor-paroquia.test.js`

**Interfaces:**
- Consumes: estrutura existente em `shared/paroquia-data.js` e `shared/motor-paroquia.js` (mantendo 100% de compatibilidade com os 32 testes existentes).
- Produces:
  - Em `shared/paroquia-data.js`: `CONTACTOS`, `SACRAMENTOS`, `CATEGORIAS_MOVIMENTOS`, `MOVIMENTOS` (com `categoria`, `exemplo`, `email`), `AREAS_PASTORAIS`, `BOLETINS_ARQUIVO`, `ROTAS_REENCAMINHAMENTO`.
  - Em `shared/motor-paroquia.js`:
    - `TIPOS` ampliado com `crisma`, `uncao`, `acolhimento`, `movimento`
    - `MODOS_EMAIL = { resumo_estruturado: '...', aviso_minimo: '...' }`
    - `proximaMissa(estado, agora) -> { data, hora, local, hoje, amanha, especial } | null`
    - `estadoCartorio(estado, agora) -> { aberto, horarioHoje, especial, proximoDia, proximoHorario }`
    - `reencaminharPedido(estado, pedido) -> { para, cc, assunto, responderA, prioridade, modo, corpo, avisoRgpd, rotaLabel }`
    - `mudarModoEmail(estado, modo, papel) -> estado`
    - `registarPedido` validando `consentimentoRgpd === true` quando `origem === 'site'` e suportando `emailContacto`, `subtipo`, `movimentoId`, `urgente`
    - `lerHora` aceitando `10h00`, `10:00`, `10h`, `9:30` e normalizando para `10h00` / `9h30`
    - Migração transparente de `versao: 1` para `versao: 2` dentro de `criarArmazem().ler()`

- [ ] **Step 1: Escrever os testes que falham** em `tests/motor-paroquia.test.js` cobrindo:
  1. `lerHora` aceita `10:00`, `10h`, `09:30` e normaliza para `10h00` / `9h30`, mantendo rejeição de `25:00` e `10h75` *(Review Focus #1)*.
  2. `proximaMissa(estado, agora)` devolve a próxima Missa de hoje, passa para amanhã depois da última de hoje, respeita o 1.º sábado e salta um dia com horário especial sem Missas *(Review Focus #4)*.
  3. `estadoCartorio(estado, agora)` deteta aberto às 10h30 e 16h30 em dia útil, fechado às 13h00, fechado ao fim de semana e fechado em dia especial com `cartorioFechado: true` *(Review Focus #4)*.
  4. `registarPedido` exige `consentimentoRgpd: true` quando `origem === 'site'` (e dispensa em `telefone`/`balcao`), aceita novos tipos (`crisma`, `uncao`, `acolhimento`, `movimento`), rejeita `uncao` quando `origem === 'site'` (só `telefone`/`balcao`) e coloca-a no topo junto com funerais *(Review Focus #3)*.
  5. `reencaminharPedido(estado, pedido)`:
     - em `resumo_estruturado`: envia para `cartorio@paroquiaspedroesjoao.pt` (Sacramentos/Missas/Certidões e também contactos para movimentos, como `movimentoId === 'agrupamento-1246'`: o Cartório encaminha-os, decisão do David de 2026-12-23), inclui `assunto` padronizado `[Batizado] PED-...`, `responderA` quando existe email, resumo limpo e `avisoRgpd`;
     - em `aviso_minimo`: nunca inclui nome, contacto, intenção nem pormenores no corpo do email *(Review Focus #3)*.
  6. `mudarModoEmail` restringe alteração ao `paroco` ou permite ao `secretariado`? Regra explícita: reservado a `paroco` (como a delegação do Boletim) e persiste no estado.
  7. `criarArmazem` migra automaticamente um estado guardado em `versao: 1` preservando todos os pedidos existentes e preenchendo `reencaminhamento` e `categoria` dos movimentos *(Review Focus #2)*.

- [ ] **Step 2: Correr testes para confirmar falha**

Run: `npm test`
Expected: FAIL nos novos testes (funções/campos ainda não exportados) e 32 testes anteriores a passar.

- [ ] **Step 3: Atualizar `shared/paroquia-data.js`** com `CONTACTOS`, os 6 `SACRAMENTOS` completos (+ nota Ordem), `CATEGORIAS_MOVIMENTOS`, os 8 movimentos confirmados + 4 exemplos (`exemplo: true`), `AREAS_PASTORAIS`, `BOLETINS_ARQUIVO` (3 edições demo) e `ROTAS_REENCAMINHAMENTO`.
- [ ] **Step 4: Atualizar `shared/motor-paroquia.js`** implementando todas as assinaturas da secção *Interfaces* (mantendo imutabilidade via `alterar` e `versao: 2` com função `migrarEstado`).
- [ ] **Step 5: Correr todos os testes unitários**

Run: `npm test`
Expected: PASS com 0 falhas (todos os 32 testes anteriores + novos testes a passar).

- [ ] **Step 6: Commit**

```bash
git add shared/paroquia-data.js shared/motor-paroquia.js tests/motor-paroquia.test.js
git commit -m "feat: adicionar Sacramentos, horários dinâmicos e motor de reencaminhamento para email"
```

---

### Task 3: Criar Adaptador de Transporte (`shared/transporte.js`) e Blueprint de Produção

**Files:**
- Create: `shared/transporte.js`
- Create: `docs/arquitetura-producao-reencaminhamento.md`
- Test: `tests/motor-paroquia.test.js`

**Interfaces:**
- Consumes: `registarPedido`, `reencaminharPedido`, `criarArmazem` de `shared/motor-paroquia.js`.
- Produces:
  - `criarTransporte({ modo: 'demo' | 'producao', armazem, endpoint?, fetchFn?, agora })`:
    - `submeterPedido(dados, papel) -> Promise<{ pedido, email, entregueVia: 'demo' | 'http' }>`
    - `listarEmailsSimulados() -> Array<{ idPedido, enviadoEm, para, assunto, prioridade, modo, corpo }>`
    - Em modo `demo`: valida honeypot (`website` vazio — se preenchido, rejeita silenciosamente sem gravar), grava no `armazem`, gera email via `reencaminharPedido`, regista no histórico de emails simulados (`estado.emailsSimulados`, máx. 30 entradas) e devolve `{ pedido, email, entregueVia: 'demo' }`.
    - Em modo `producao`: envia `POST JSON` estruturado para `endpoint` (contrato documentado) com cabeçalho `Accept: application/json`, sem expor segredos no browser.

- [ ] **Step 1: Escrever testes de transporte** em `tests/motor-paroquia.test.js`:
  - Submissão em modo `demo` cria pedido no armazém, gera email reencaminhado e regista em `listarEmailsSimulados()`.
  - Submissão com honeypot preenchido (`website: 'http://spam'`) é bloqueada sem alterar pedidos.
  - Submissão em modo `producao` (com `fetchFn` mock) faz `POST` com `{ pedido, reencaminhamento }` sem enviar segredos.
- [ ] **Step 2: Correr testes para confirmar falha**

Run: `npm test`
Expected: FAIL com módulo `../shared/transporte.js` inexistente.

- [ ] **Step 3: Implementar `shared/transporte.js`** com as assinaturas acima (CSP limpa, zero dependências externas).
- [ ] **Step 4: Escrever `docs/arquitetura-producao-reencaminhamento.md`** em PT-PT claro cobrindo:
  - Diagrama Mermaid do fluxo ponta a ponta (Site Estático → Endpoint Serverless / Apps Script → Email institucional + Registo opcional no Painel);
  - Contrato JSON exato do endpoint `POST /api/pedidos` e proteções anti-spam (honeypot, rate-limit, CORS, sem segredos no cliente);
  - Quadro comparativo de 3 opções de alojamento + CMS sem código (1. Cloudflare Pages + Worker + Pages CMS; 2. Netlify + Netlify Forms + Decap CMS; 3. Google Workspace Sem Fins Lucrativos + Apps Script);
  - Checklist RGPD Art. 9.º (minimização, prazos de conservação, texto de consentimento a validar com o Patriarcado).
- [ ] **Step 5: Correr todos os testes**

Run: `npm test`
Expected: PASS com 0 falhas.

- [ ] **Step 6: Commit**

```bash
git add shared/transporte.js docs/arquitetura-producao-reencaminhamento.md tests/motor-paroquia.test.js
git commit -m "feat: criar adaptador de transporte de pedidos e blueprint de reencaminhamento em produção"
```

---

### Task 4: Evoluir o Painel do Cartório (`cartorio/`) para Fechar o Ciclo End-to-End

**Files:**
- Modify: `cartorio/index.html`
- Modify: `cartorio/painel.js`
- Modify: `cartorio/painel.css`

**Interfaces:**
- Consumes: `shared/motor-paroquia.js` (`TIPOS`, `MODOS_EMAIL`, `reencaminharPedido`, `mudarModoEmail`), `shared/transporte.js`, `shared/conforto.js`.
- Produces:
  - Abertura automática de pedido via URL hash `#pedido=PED-AAAA-NNN` (usado pelos links diretos vindos das 4 propostas).
  - Suporte completo na lista, filtros, registo e ficha aos novos tipos (`crisma`, `uncao`, `acolhimento`, `movimento`), destacando `uncao` urgente no topo junto aos funerais.
  - Novo acordeão **«Reencaminhamento de emails»** no separador *Conteúdos* com: seletor de modo (`resumo_estruturado` vs. `aviso_minimo` — com explicação clara de RGPD e 1 clique para experimentar como Pároco), tabela de destinos por tipo e lista dos **últimos emails reencaminhados (demo)**.
  - Preenchimento real do banner `[data-erro-geral]` em `mostrarErros`, resumo do email gerado ao simular pedido do site usando `reencaminharPedido`, e ligação direta no rodapé para voltar à proposta de origem (`?de=luz-e-presenca` ou `../index.html`).

- [ ] **Step 1: Atualizar `cartorio/index.html`** acrescentando o `<details>` de **Reencaminhamento de emails** no separador *Conteúdos* e *Unção dos Doentes* em `form-registo`, para o Cartório registar um telefonema, com o aviso de não escrever dados clínicos.
- [ ] **Step 2: Atualizar `cartorio/painel.js` e `cartorio/painel.css`** implementando abertura por `#pedido=ID`, suporte aos novos tipos, secção de reencaminhamento + histórico de emails simulados, preenchimento acessível de `[data-erro-geral]` e preservação de origem `?de=...`.
- [ ] **Step 3: Verificar sintaxe JS e testes unitários**

Run: `node --check cartorio/painel.js && npm test`
Expected: exit 0 e todos os testes unitários a passar.

- [ ] **Step 4: Commit**

```bash
git add cartorio/index.html cartorio/painel.js cartorio/painel.css
git commit -m "feat(cartorio): integrar reencaminhamento de emails, novos sacramentos e abertura direta por pedido"
```

---

### Task 5: Unificar `shared/conforto.js`, `shared/tokens.css` e Atualizar o Portal-Índice (`index.html`)

**Files:**
- Modify: `shared/conforto.js`
- Modify: `shared/tokens.css`
- Modify: `index.html`
- Modify: `esboco/esboco.css`
- Modify: `esboco/esboco.js`

**Interfaces:**
- Consumes: `shared/tokens.css`, `shared/conforto.js`, `shared/paroquia-data.js`, `shared/motor-paroquia.js`.
- Produces:
  - `shared/conforto.js` partilhado por **todas** as páginas (`index.html`, `cartorio/index.html`, `propostas/*/index.html`) com a chave única `paroquia_spsje_conforto` e os atributos `data-texto-maior` / `data-sem-movimento`.
  - `index.html` ligado ao motor real (miniaturas e pré-visualizações usam `proximaMissa`, `horarioDoDia` e `estadoCartorio`, reagindo ao vivo ao que se altera no Cartório!), botões diretos para abrir cada uma das **4 Maquetes Completas Navegáveis** (`propostas/<slug>/index.html`), acesso ao **Painel do Cartório**, separador **«Dar opinião»** intacto, e novo separador/secção **«Alojamento e Reencaminhamento»** explicando em linguagem simples para o Conselho Pastoral como o site final funciona sem programar.

- [ ] **Step 1: Atualizar `shared/conforto.js` e `shared/tokens.css`** para suportar opcionalmente botões ausentes (`btnTexto?.addEventListener...`), sincronizar entre separadores via evento `storage` e reunir todos os tokens oficiais num só ficheiro.
- [ ] **Step 2: Migrar `index.html`, `esboco/esboco.css` e `esboco/esboco.js`** para:
  - carregar `shared/tokens.css` e `shared/conforto.js` (removendo duplicação de `MISSAS`/`LAUSPERENE` e dos atributos `data-text-scale`/`data-motion` em `esboco.js`);
  - usar `proximaMissa` e `horarioDoDia` tanto nas miniaturas 1–4 como nas vistas alargadas;
  - adicionar em cada proposta o botão principal **«Abrir maquete completa (end-to-end) →»** apontando para `propostas/<slug>/index.html` (além da pré-visualização rápida);
  - acrescentar o separador **«Alojamento e Email»** com resumo claro para leigos das 3 opções de alojamento/reencaminhamento e manutenção sem código.
- [ ] **Step 3: Verificar sintaxe JS e CSP limpa**

Run: `node --check shared/conforto.js && node --check esboco/esboco.js && npm test`
Expected: exit 0 e 0 falhas.

- [ ] **Step 4: Commit**

```bash
git add shared/conforto.js shared/tokens.css index.html esboco/esboco.css esboco/esboco.js
git commit -m "refactor(indice): unificar motor, conforto e horários reais em index.html e ligar às 4 maquetes"
```

---

### Task 6: Construir o Motor Público Interativo Partilhado (`shared/site-publico.js`, `shared/site-base.css`, `shared/print-publico.css`)

**Files:**
- Create: `shared/site-publico.js`
- Create: `shared/site-base.css`
- Create: `shared/print-publico.css`

**Interfaces:**
- Consumes: `shared/paroquia-data.js`, `shared/motor-paroquia.js`, `shared/transporte.js`, `shared/conforto.js`, `shared/tokens.css`.
- Produces: `iniciarSitePublico({ propostaId, propostaNome })` em `shared/site-publico.js` que hidrata qualquer página que exponha os contentores semânticos `data-bloco="..."` (`aviso`, `especiais`, `hoje`, `horarios`, `sacramentos`, `pedidos`, `movimentos`, `boletim`, `acolher`, `rodape`):
  1. **Aviso no topo + Horários especiais** (lidos ao vivo do `armazem`, reagindo a `storage`).
  2. **Cartão «Agora na Paróquia»:** `proximaMissa`, `lausperene` de hoje, `estadoCartorio` (Aberto/Fechado + próximo período) e indicador dinâmico da Capela de N.ª Sr.ª do Livramento no domingo atual.
  3. **Guia Completo de Sacramentos:** 6 sacramentos em cartões/painéis acessíveis (`<details>` sem cabeçalhos dentro de `<summary>` — usando botões ARIA ou texto simples conforme *Modern Web Guidance*!) com passos, documentos, nota do Pároco e botão **«Iniciar pedido»** que salta suavemente para o formulário com o tipo pré-selecionado! A *Unção dos Doentes* não tem este botão: mostra o telefone do Cartório, o horário e o contacto para fora de horas (*«Contacto a indicar pela paróquia»* até o pároco o confirmar).
  4. **Centro de Pedidos & Reencaminhamento End-to-End:**
     - Seletor acessível de tipo (*Marcação de Missa*, *Batismo*, *Matrimónio*, *Crisma*, *Catequese*, *Certidão*, *Acolhimento / Movimento*).
     - Campos dinâmicos por tipo: em *Missa*, atualiza horas disponíveis contra `missasDisponiveis` (incluindo horários especiais!); em *Sacramentos*, mostra checklist resumida; em *Catequese*, lembra de não escrever dados reais de menores; campo honeypot oculto; checkbox obrigatório RGPD.
     - Ao submeter via `transporte.submeterPedido`: anuncia via `aria-live="polite"`, mostra o **Cartão de Confirmação + Pré-visualização do Email Reencaminhado** (com destinatário, assunto, prioridade, modo de privacidade, corpo exato e botão «Copiar email») e botão direto **«Ver este pedido no Painel do Cartório →»** (`../../cartorio/index.html?de=<propostaId>#pedido=<ID>`).
  5. **Diretório Vivo de Movimentos:** lê `estado.movimentos` (refletindo edições/novos movimentos criados no Cartório!), filtra por categoria + pesquisa de texto, mostra etiqueta «Exemplo a confirmar» nos 4 exemplos, inclui cartão institucional **CSPSPSJE** (`cspspsje.pt`) e botão «Contactar» em cada movimento (pré-seleciona o movimento no formulário!).
  6. **Boletim Pastoral:** exibe o Boletim publicado pelo Cartório (ou edição de demonstração se ainda não publicado), arquivo clicável de 3 edições anteriores, síntese das 4 Áreas Pastorais e botão «Imprimir / Guardar PDF» (`window.print()`).
  7. **Acolhimento «Precisa de nós?» + Urgências + Rodapé Oficial** com botão acessível «Copiar MBWAY (`91 742 70 53`)».
  8. **Transições de vista progressivas (`document.startViewTransition`)** ao alternar tipos de pedido, filtros de movimentos e edições do Boletim, sempre respeitando `data-sem-movimento` e `prefers-reduced-motion: reduce`.

- [ ] **Step 1: Escrever `shared/site-base.css` e `shared/print-publico.css`** garantindo contraste WCAG AA/AAA, zero overflow em `390px` mesmo com `data-texto-maior`, foco `:focus-visible` de alto contraste, alvos tácteis `>= 44px` e impressão limpa.
- [ ] **Step 2: Implementar `shared/site-publico.js`** com construção de DOM segura (apenas `createElement` / `textContent`, zero `innerHTML`) e todas as 8 funcionalidades acima.
- [ ] **Step 3: Verificar sintaxe JS e conformidade CSP**

Run: `node --check shared/site-publico.js && grep -n "innerHTML" shared/site-publico.js || echo "OK: zero innerHTML"`
Expected: `OK: zero innerHTML`

- [ ] **Step 4: Commit**

```bash
git add shared/site-base.css shared/print-publico.css shared/site-publico.js
git commit -m "feat(publico): criar controlador end-to-end de Sacramentos, pedidos, reencaminhamento e CMS ao vivo"
```

---

### Task 7: Construir as 4 Maquetes Completas e Distintas (`propostas/...`)

**Files:**
- Create: `propostas/luz-e-presenca/index.html`, `propostas/luz-e-presenca/estilo.css`
- Create: `propostas/casa-comum/index.html`, `propostas/casa-comum/estilo.css`
- Create: `propostas/caminho-e-comunidade/index.html`, `propostas/caminho-e-comunidade/estilo.css`
- Create: `propostas/traco-paroquial/index.html`, `propostas/traco-paroquial/estilo.css`
- Create: `propostas/arranque.js` *(entry-point leve que lê `data-proposta` do `<body>` e chama `iniciarSitePublico` — evitando 4 ficheiros JS quase iguais)*

**Interfaces:**
- Consumes: `shared/tokens.css`, `shared/site-base.css`, `shared/print-publico.css`, `shared/conforto.js`, `shared/site-publico.js`, `img/logo-paroquia*.svg`, `img/azulejo-*.webp`.
- Produces: 4 páginas completas e navegáveis com arquiteturas, composições e ritmos genuinamente distintos (honrando Anti-Objetivo #1):
  1. **Luz e Presença (`propostas/luz-e-presenca/`):** palco cinemático em atos alternados (azul profundo `#1D4362` sobre azulejo ↔ esmalte AAA `#FAF8F4`), barra de progresso de leitura em CSS puro (`animation-timeline: scroll()`), revelações suaves (`animation-timeline: view()` apenas em `transform` dentro de `@media (prefers-reduced-motion: no-preference)` e `html:not([data-sem-movimento])`), hero envolvente com «Próxima Missa».
  2. **Casa Comum (`propostas/casa-comum/`):** superfície luminosa cálida (`#FAF8F4` + `#FFFFFF`), faixa de contactos diretos, painel **«Hoje na Paróquia»** no topo à direita com destaque imediato para Próxima Missa / Lausperene / Cartório, tipografia base generosa (`>= 17px`), zero ruído visual — pensada para seniores.
  3. **Caminho e Comunidade (`propostas/caminho-e-comunidade/`):** entrada imediata por **4 Portas de Intenção** clicáveis que levam diretamente às secções (*Ir à Missa*, *Sacramentos e Pedidos*, *Descobrir Movimentos*, *Ler o Boletim*), bloco de acolhimento «Precisa de nós?» logo abaixo das portas e máximo protagonismo ao diretório de movimentos.
  4. **Traço Paroquial (`propostas/traco-paroquial/`):** minimalismo editorial de revista inspirado nas linhas do logótipo (`logo-paroquia-traco.svg`) e nas juntas retangulares dos azulejos (`1px` estruturais), masthead assimétrico com serif + sans, índice litúrgico tabular em destaque com a Capela do Livramento e foco editorial no Boletim Pastoral.
- Todas partilham a barra superior discreta de pré-visualização: *Voltar ao Índice · Trocar Proposta (1–4) · Abrir Painel do Cartório · Texto maior (A+) · Pausar movimento*.

- [ ] **Step 1: Criar `propostas/arranque.js`** (10 linhas: lê `document.body.dataset.propostaId` e `propostaNome` e invoca `iniciarSitePublico`).
- [ ] **Step 2: Construir Proposta 1 (`propostas/luz-e-presenca/`) e Proposta 2 (`propostas/casa-comum/`)** com HTML semântico, zero `style="..."`, zero scripts inline, `noindex, nofollow` e estilos próprios bem diferenciados.
- [ ] **Step 3: Construir Proposta 3 (`propostas/caminho-e-comunidade/`) e Proposta 4 (`propostas/traco-paroquial/`)** com HTML semântico e estilos próprios bem diferenciados.
- [ ] **Step 4: Verificar ligações, CSP e recursos de todas as 6 páginas**

Run: `node --check propostas/arranque.js && node -e "import fs from 'node:fs'; for (const f of ['index.html','cartorio/index.html','propostas/luz-e-presenca/index.html','propostas/casa-comum/index.html','propostas/caminho-e-comunidade/index.html','propostas/traco-paroquial/index.html']) { const h = fs.readFileSync(f,'utf8'); if (!h.includes('noindex, nofollow') || /\sstyle=/.test(h) || /<script(?![^>]*\bsrc=)/i.test(h)) throw new Error('Falha CSP/noindex em ' + f); } console.log('6/6 páginas limpas');"`
Expected: `6/6 páginas limpas`

- [ ] **Step 5: Commit**

```bash
git add propostas/
git commit -m "feat(propostas): construir as 4 maquetes completas end-to-end sobre o motor partilhado"
```

---

### Task 8: Qualidade Automatizada (HTML Validate + Playwright + `axe-core` E2E) e GitHub Actions CI

**Files:**
- Modify: `package.json`
- Create: `.htmlvalidate.json`
- Create: `tests/ui-e2e.mjs`
- Create: `.github/workflows/qualidade.yml`
- Modify: `README.md`

**Interfaces:**
- Consumes: todas as 6 páginas HTML (`index.html`, `cartorio/index.html`, 4 propostas em `propostas/*/index.html`), `npm test` existente.
- Produces:
  - `npm run lint:html`: valida todas as 6 páginas HTML com `html-validate`.
  - `npm run test:ui`: arranca servidor HTTP estático local efémero, abre Playwright em Desktop (`1440×900`) e Telemóvel (`390×844`), e verifica:
    1. Zero erros de consola/página, zero respostas HTTP `>= 400`, zero overflow horizontal (normal e com **Texto maior (A+)** ativo *(Review Focus #5)*) e zero violações `@axe-core/playwright` WCAG 2.1 AA nas 6 páginas.
    2. **E2E 1 (Reencaminhamento + Cartório):** na Proposta 1 (`luz-e-presenca`), abrir guia do Batismo → clicar «Iniciar pedido» → validar bloqueio sem consentimento RGPD → preencher e submeter → confirmar pré-visualização do email para `cartorio@paroquiaspedroesjoao.pt` → clicar «Ver este pedido no Painel do Cartório» → confirmar que o Cartório abre logo esse pedido!
    3. **E2E 2 (Unção dos Doentes + Modo Aviso Mínimo RGPD):** no Cartório, mudar papel para Pároco → ativar modo `aviso_minimo` → na Proposta 2 (`casa-comum`), confirmar que a Unção dos Doentes mostra o telefone e não aparece no formulário → submeter um pedido de Batismo → confirmar que o email gerado **não** contém nome nem contacto.
    4. **E2E 3 (Missa + Folha de Intenções + Horário Especial):** marcar Missa → confirmar no Cartório → abrir separador Intenções e confirmar intenção visível sem contactos → criar Horário Especial que apaga essa Missa → confirmar alerta «A Missa mudou» e que o formulário público deixa de mostrar a hora apagada.
    5. **E2E 4 (CMS sem código ao vivo + Conforto persistente):** no Cartório, ligar aviso no topo, publicar Boletim, adicionar movimento e ativar «Texto maior (A+)» + «Pausar movimento» → abrir Proposta 3 (`caminho-e-comunidade`) e Proposta 4 (`traco-paroquial`) → confirmar aviso, Boletim, novo movimento e preferências de conforto ativos!
  - `.github/workflows/qualidade.yml`: corre `npm run lint:html`, `npm test` e `npm run test:ui` em cada push e pull request.

- [ ] **Step 1: Configurar `package.json` e `.htmlvalidate.json`** com devDependencies (`html-validate`, `playwright`, `@axe-core/playwright`) e scripts `lint:html`, `test`, `test:ui`, `test:all`.
- [ ] **Step 2: Instalar dependências e browser Chromium do Playwright**

Run: `npm install && npx playwright install chromium`
Expected: instalação concluída com exit 0.

- [ ] **Step 3: Escrever `tests/ui-e2e.mjs`** implementando todas as auditorias e os 4 cenários E2E completos acima.
- [ ] **Step 4: Criar `.github/workflows/qualidade.yml`** e atualizar `README.md` com o mapa atualizado de ficheiros e comandos de teste.
- [ ] **Step 5: Correr a bateria completa de verificação**

Run: `npm run lint:html && npm test && npm run test:ui`
Expected: 0 erros de HTML, 100% dos testes unitários a passar, 0 violações `axe-core` WCAG 2.1 AA, 0 erros de consola/overflow e 4/4 fluxos E2E a passar.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json .htmlvalidate.json tests/ui-e2e.mjs .github/workflows/qualidade.yml README.md
git commit -m "test(ci): adicionar validação HTML, testes E2E + axe-core WCAG 2.1 AA e GitHub Actions"
```

---

## Resumo de Sinergia (Antigravity ↔ Claude Code)

- **Ordem segura:** Tarefas 1–3 fecham especificação, motor puro e adaptador de transporte (fáceis de rever em PR pequeno). Tarefas 4–6 ligam Cartório, índice e motor público. Tarefa 7 constrói as 4 propostas distintas e Tarefa 8 fecha o escudo de testes E2E + acessibilidade + CI.
- **Pronto para produção futura:** quando o Conselho Pastoral escolher 1 das 4 direções, basta manter essa pasta `propostas/<escolhida>/`, ligar `transporte.js` ao endpoint serverless escolhido em `docs/arquitetura-producao-reencaminhamento.md` e apontar o domínio `paroquiaspedroesjoao.pt`.
