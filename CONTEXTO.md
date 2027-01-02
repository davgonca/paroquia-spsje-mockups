# CONTEXTO.md — Fonte Única de Contexto (Humanos · Antigravity · Claude Code)

> **Para que serve este ficheiro:** qualquer pessoa ou agente (Antigravity, Claude Code ou um futuro voluntário) deve conseguir abrir **este único documento** e perceber imediatamente o projeto inteiro, o que já está construído, o que foi decidido, o feedback real recebido, as regras técnicas obrigatórias e exatamente qual é o próximo passo.
>
> **Regra de ouro entre agentes:** ler este ficheiro antes de começar qualquer tarefa e atualizar a secção **«9. Diário de Passagem (Antigravity ↔ Claude Code)»** antes de fazer `git push`.

---

## 1. Visão Geral e Objetivo

- **Entidade:** Paróquia de São Pedro e São João do Estoril (Patriarcado de Lisboa · Vigararia de Cascais).
- **Pároco:** Padre Paulo Jorge Ferregatão Neves Figueira.
- **Problema atual:** a paróquia não tem website próprio ativo (tem Facebook `@spedrosjoao`, domínio `paroquiaspedroesjoao.pt` ativo para emails e o Centro Social Paroquial tem site independente em `cspspsje.pt`).
- **Quem vai validar:** **Conselho Pastoral** + **Equipa da Visita Pastoral do Bispo** (elementos de todos os movimentos da paróquia, de faixas etárias muito diversas) e **equipa do Cartório**.
- **Objetivo do projeto:** construir um **piloto/MVP completo ponta a ponta em GitHub Pages** (`https://davgonca.github.io/paroquia-spsje-mockups/`) com **5 propostas visuais distintas** ligadas ao mesmo motor interativo real (Sacramentos, Missas, Certidões, Reencaminhamento para email, Painel do Cartório, Folha de Intenções e edição sem código), para escolherem com confiança uma direção visual e funcional para o site permanente da paróquia.
- **Abordagem aprovada pelo David:** **Abordagem A** — 4 propostas completas com arquiteturas visuais genuinamente diferentes sobre um único motor partilhado em `shared/`. A 2026-12-23 o David pediu mais uma, «muito diferente, mesmo inovadora»: a **5. Painel de Azulejos**.

---

## 2. Dados Reais Verificados da Paróquia

Extraídos do cartaz oficial da paróquia, do Patriarcado/Anuário Católico e da confirmação direta com o David:

- **Morada Igreja Paroquial:** Praceta Padre João Cabeçadas, 60, 2765-486 Estoril. *(Corrigida pelo David a 2026-12-31: sem «Soares».)*
- **Capela:** Capela de Nossa Senhora do Livramento, Largo do Livramento, 2765-382 Estoril.
- **Comunidades servidas:** São Pedro do Estoril, São João do Estoril, Areias, Atibá, Livramento e Galiza.
- **Telefone:** `+351 21 466 1819`.
- **Emails:** `geral@paroquiaspedroesjoao.pt` · `cartorio@paroquiaspedroesjoao.pt`.
- **Donativos (público no cartaz):** MBWAY `91 742 70 53`.
- **Centro Social Paroquial (CSPSPSJE):** `https://cspspsje.pt/inicio/` *(não duplicar — apresentar ligação clara)*.
- **Horário oficial de Missas (Igreja Paroquial):**
  - 2.ª, 3.ª e 5.ª feira: `19h00`
  - 4.ª e 6.ª feira: `10h00` e `19h00`
  - 1.º Sábado do mês: `10h00` · Todos os sábados: `19h00` *(vespertina)*
  - Domingo: `10h00`, `11h30` e `19h00`
  - **Capela de N.ª Sr.ª do Livramento:** Domingo `10h30` *(de 15 em 15 dias — controlável por domingo no Painel)*.
- **Lausperene (Adoração ao Santíssimo):**
  - 2.ª feira: `10h00–13h00` e `17h00–18h45`
  - 3.ª, 4.ª e 5.ª feira: `10h40–18h45`
  - 6.ª feira, Sábado e Domingo: `17h00–18h45`
- **Cartório Paroquial:** 2.ª a 6.ª feira, `10h00–12h00` e `16h00–18h00`.
- **Grupos reais confirmados (24; 17 pelo David a 2026-12-30 e 7 pelo organograma da paróquia, que o David confirmou estar atual a 2027-01-02):** Agrupamento 1246, FNA, Mar Solidário, Conferência Vicentina N.ª Sr.ª das Graças, Ministros da Palavra e Extraordinários da Comunhão, Acólitos, Associação Cultural das Areias, Catequese, Renovamento Carismático, LIAM, Gerações (Grupo Coral), Fé e Luz, Famílias com Vida, Movimento de Apoio a Doentes, Grupos Bíblicos, Legião de Maria, Grupos de Vida (GV), Preparação para o Batismo (CPB), Catequese de Adultos, Deus & Eu, Grupo de Jovens, Equipa de Acolhimento, Biblioteca e Passeios e Peregrinações. As descrições por confirmar levam `(Exemplo)` e a das Areias está por completar, até cada responsável as escrever. Os 4 exemplos antigos (coro, jovens, ministros da comunhão e pastoral familiar) saíram; o Grupo de Jovens voltou como grupo real.
- **Organização da paróquia (`ORGANIZACAO` em `shared/paroquia-data.js`):** o pároco, com o Conselho Pastoral, o Secretariado Permanente e o Conselho Económico; as pastorais da Evangelização, Litúrgica, Sócio-caritativa, Cultural e da Comunicação; os movimentos apostólicos; as associações; e o Cartório. Aparece na proposta 5, em «Como nos organizamos», sem nomes de pessoas. O Gerações está em «Grupos Corais» por suposição: o organograma não diz os nomes dos coros.

---

## 3. Identidade Visual e Regras de Privacidade (RGPD)

- **Logótipo oficial:** redesenhado em vetor a partir da imagem enviada pelo David a 2026-12-30, sem mudar o desenho: `img/logo-paroquia-completo.svg` (roxo `#5C345D`, fundos claros) e `img/logo-paroquia-completo-branco.svg` (fundos escuros). A versão azul simplificada (`img/logo-paroquia.svg`) fica só para ícones pequenos.
- **Logótipos dos movimentos:** 14, em `img/movimentos/`, limpos sem mudar o desenho e registados em `LOGOTIPOS_MOVIMENTOS`. Faltam os do Agrupamento 1246, das Areias, da Catequese e dos 7 grupos que vieram do organograma. O da SSVP (Sociedade de São Vicente de Paulo) está na Conferência Vicentina.
- **ADN visual (azulejos interiores reais):** a igreja é revestida interiormente por murais contemporâneos de azulejos em azul-cobalto, ouro/mel e esmalte branco, com madeira escura de nogueira no altar.
  - Paleta oficial em `shared/tokens.css`: `--azul-paroquial: #1D4362`, `--azul-liturgico: #262E5E`, `--ouro-vidrado: #B88735` (tinta acessível `--ouro-tinta: #6B490E`), `--esmalte: #FAF8F4`, `--madeira-altar: #4B2E1E`.
- **Regras RGPD inegociáveis (repositório público):**
  1. **Zero fotografias com rostos identificáveis** (as 2 fotos reais do interior enviadas pelo David serviram apenas de inspiração estética e **não** estão no repositório).
  2. **Zero fachadas sintéticas inventadas** da igreja ou da Capela do Livramento; as imagens em `img/azulejo-*.webp` são sempre marcadas como *«Imagem ilustrativa»*.
  3. **Zero dados pessoais reais:** todos os pedidos e nomes de demonstração são fictícios e marcados `(Exemplo)`.
  4. **Bloqueio de indexação:** `<meta name="robots" content="noindex, nofollow">` em todas as páginas HTML + `robots.txt` (`Disallow: /`) + `.nojekyll`.
  5. **RGPD Art. 9.º (fase final e formulários):** sacramentos e intenções de Missa revelam convicções religiosas, e Unção dos Doentes toca dados de saúde. Formulários exigem consentimento informativo, minimizam campos (sem anexos de CC, sem diagnósticos clínicos) e permitem testar **dois modos de email** (*Resumo estruturado seguro* vs. *Aviso mínimo sem dados no email*).

---

## 4. Feedback Real Recebido (Cartório — 2026-12-23)

Resumo da opinião do Cartório depois de ver a primeira versão: gostou do resultado e pediu informação sobre os sacramentos, com formulários que cheguem por email.

**Decisão do David (2026-12-23):** avançar para um **piloto/MVP completo end-to-end**, mais próximo do projeto final, combinando:
1. **Guia completo + formulários de todos os Sacramentos** (Batismo, 1.ª Comunhão/Catequese, Crisma jovens e adultos, Reconciliação/Confissões, Unção dos Doentes só com informação e telefone, sem formulário, Matrimónio + nota vocacional sobre a Ordem, além de Missas, Certidões e Funerais/Acolhimento).
2. **Motor de reencaminhamento inteligente para email** (por tipo de pedido e por movimento, com pré-visualização real do email estruturado, alternável entre *Resumo estruturado* e *Aviso mínimo RGPD*, e adaptador `shared/transporte.js` pronto a ligar a um endpoint serverless/Apps Script em produção).
3. **Sincronização ao vivo** com o Painel do Cartório (`localStorage` partilhado + abertura direta `#pedido=ID` + Folha de Intenções + edição sem código refletida nas 5 propostas).

---

## 5. Estado Atual do Repositório (Piloto End-to-End Completo)

| Área | Ficheiros | Estado | Notas |
|---|---|---|---|
| **Especificação** | `docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md` | **Atualizada e alinhada (PRs #8–#9)** | Guia dos 6 Sacramentos (+ Ordem), Unção só por telefone no site, movimentos encaminhados via Cartório e modos RGPD |
| **Plano + Blueprint** | `docs/superpowers/plans/2026-12-23-piloto-end-to-end-reencaminhamento.md`, `docs/arquitetura-producao-reencaminhamento.md` | **Concluídos (8/8 tarefas)** | Inclui contrato `POST /api/pedidos`, 3 opções de alojamento sem código e checklist RGPD Art. 9.º |
| **Motor Puro + Transporte** | `shared/paroquia-data.js`, `shared/motor-paroquia.js`, `shared/horarios-texto.js`, `shared/transporte.js`, `tests/motor-paroquia.test.js` | **Testes unitários a passar** | `lerHora` flexível, `proximaMissa`, `estadoCartorio`, `reencaminharPedido`, migração `v1 → v2`, honeypot e contrato HTTP. Quem tinha a lista antiga de movimentos guardada recebe a nova sem perder o que o Cartório escreveu (`movimentosEdicao`) |
| **Painel do Cartório** | `cartorio/index.html`, `painel.js`, `painel.css`, `print.css` | **Completo (demo end-to-end)** | Deep-link `#pedido=ID`, `?de=<slug>`, novos tipos (incl. Unção registada por telefone/balcão), Folha de Intenções e Reencaminhamento de emails (`resumo_estruturado` vs. `aviso_minimo`) |
| **Esboço / Índice** | `index.html`, `esboco/esboco.css`, `esboco/esboco.js` | **Unificado com `shared/`** | Horários ao vivo do motor, `shared/conforto.js`, ligações diretas às 5 propostas, separador **Alojamento e Email** e **Dar opinião** |
| **4 Maquetes Completas** | `propostas/{luz-e-presenca,casa-comum,caminho-e-comunidade,traco-paroquial}/`, `propostas/arranque.js`, `shared/site-publico.js`, `shared/site-base.css`, `shared/print-publico.css` | **Completas e verificadas** | 4 arquiteturas visuais distintas ligadas ao motor ao vivo, Sacramentos, pedidos com pré-visualização de email e impressão limpa |
| **5. Painel de Azulejos** | `propostas/painel-de-azulejos/`, `shared/{calendario-liturgico,santos,leituras,voz,vida-paroquial,perguntas}.js`, `img/painel/`, `ferramentas/` | **Completa e verificada** | Parede de azulejos que muda com o ano litúrgico, com pintura própria nas grandes festas; virar → mergulhar; leituras com botão «Ouvir» e Passo a Rezar, santos, calendário, vela, notícias e ajuda; friso com dez perguntas frequentes e lista «Por fazer» no rodapé. Resumos, frases dos santos, encontros e notícias são de exemplo, a rever com o pároco |
| **Qualidade & CI** | `.htmlvalidate.json`, `tests/{motor-paroquia,movimentos,perguntas,calendario-liturgico,vida-paroquial,voz,regras-paginas}.test.js`, `tests/ui/{apoio,cartorio,indice,logotipos,ouvir,paginas,painel,piloto,propostas}.ui.mjs`, `.github/workflows/qualidade.yml` | **Verde (`npm run test:tudo`)** | 7 páginas HTML válidas, 177 testes unitários/regras + bateria completa Playwright & `axe-core` (320px/390px/1440px, letra normal e maior, voz e 4 percursos E2E) |

---

## 6. Contratos Técnicos Partilhados (Não Divergir!)

Qualquer agente ou pessoa que escreva código neste repositório deve respeitar estes contratos exatos:

1. **Chaves `localStorage`:**
   - Estado da demonstração: `paroquia_spsje_demo_v1` (migração transparente `versao: 1 → 2` dentro de `shared/motor-paroquia.js`).
   - Preferências de conforto: `paroquia_spsje_conforto` (gerido exclusivamente por `shared/conforto.js`).
   - Vela da proposta 5: `paroquia_spsje_vela` (só a data em que foi acesa; nunca a intenção escolhida, que é dado de consciência).
2. **Atributos de acessibilidade em `<html>`:**
   - `data-texto-maior` (escala ~118.75%, sem overflow horizontal em `320px`/`390px`).
   - `data-sem-movimento` (WCAG 2.2.2 — botão com rótulo «Pausar movimento» / «Retomar movimento», **sem** `aria-pressed`).
3. **Tokens visuais:** única fonte em `shared/tokens.css` (nunca duplicar cores em ficheiros soltos).
4. **CSP e segurança:** zero scripts inline, zero `style="..."` inline no HTML, zero construção de HTML a partir de texto (construir DOM só com `createElement` / `textContent`).
5. **Fuso horário:** `Europe/Lisbon` sempre (nunca depender do fuso local da máquina).
6. **Comandos de verificação:**
   - Regras rápidas: `npm test` (`node --test`).
   - Bateria completa: `npm run test:tudo` (`npm run lint:html && npm test && npm run test:ui`).

---

## 7. Como Trabalhar em Sinergia (David · Antigravity · Claude Code)

- **Protocolo de trabalho:**
  1. **Plano primeiro, sempre:** não alterar arquitetura nem iniciar uma grande tarefa sem OK do David.
  2. **Branches e PRs pequenos por tarefa:** uma tarefa do plano = 1 PR pequeno e verificável, facilitando revisão cruzada pelo outro agente. Todos os PRs abertos para review levam na descrição imagens do que mudou.
  3. **Regra de entrada de novos requisitos:** atualizar primeiro `docs/superpowers/specs/...` + `shared/` + `tests/`, e só depois atualizar a interface.
- **Divisão natural de pontos fortes:**
  - **Claude Code (local no PC do David):** iteração rápida lado a lado, refinamento de regras puras/copy pastoral e cruzamento privado com notas do `david-workspace` (que nunca entram neste repo público).
  - **Antigravity:** revisão cruzada independente aos PRs, criação/otimização de ativos visuais e SVG, aplicação de *Modern Web Guidance*, construção de fluxos E2E Playwright + auditorias `axe-core` WCAG 2.1 AA em desktop e telemóvel.

---

## 8. Questões em Aberto (Por Confirmar com o Pároco e o Cartório)

> **Em pausa desde 2026-12-25, por decisão do David:** não construir nada novo até haver opiniões das pessoas que vão usar o site. A análise feita antes da pausa e o que propomos a seguir (ainda por aprovar) estão em [`docs/analise-antes-das-opinioes.md`](docs/analise-antes-das-opinioes.md).

> **Exceções, com o OK do David a 2026-12-30 e 31:** entraram os movimentos e os logótipos que ele enviou e, na proposta 5, as perguntas frequentes e a lista «Por fazer».

*(O piloto avança com textos de exemplo assinalados; o site final de produção depende destas confirmações — detalhe na secção 10 da spec.)*
- [ ] Contacto para urgências pastorais fora do horário do Cartório e quem atende.
- [ ] Horário das Confissões (não consta do cartaz).
- [ ] Horários especiais reais (Natal, Ano Novo, Tríduo Pascal, Páscoa). Até lá, a 24, 25 e 31 de dezembro, a 1 de janeiro (`DIAS_POR_CONFIRMAR`) e no Tríduo Pascal (`DIAS_MOVEIS_POR_CONFIRMAR` em `shared/paroquia-data.js`) as páginas dizem «horário a confirmar com a paróquia»; criar o horário especial no Painel do Cartório substitui o aviso.
- [ ] Em que domingos há Missa na Capela do Livramento (até lá, o site não anuncia datas).
- [ ] Cartório encerrado em todos os feriados nacionais (assim está no piloto) e também no feriado municipal?
- [ ] Quem acolhe contactos de *«Estou de luto»*, *«Preciso de ajuda»* e *«Quero aproximar-me da Igreja»*.
- [ ] Quem pode publicar o Boletim na ausência do pároco e política de conservação/acesso de dados (RGPD Art. 9.º).
- [ ] Proposta 5: rever os resumos das leituras, as frases dos santos, os textos das pinturas e as perguntas, e confirmar os salmos (só alguns foram conferidos com o Lecionário português); confirmar o calendário próprio do Patriarcado e quem escreve as notícias e a agenda.
- [ ] **Pedido ao Secretariado Nacional de Liturgia** para mostrar as leituras completas no site e as poder ler em voz alta: o texto está pronto em [`docs/pedido-autorizacao-leituras.md`](docs/pedido-autorizacao-leituras.md); falta o pároco enviá-lo.
- [ ] Descrição de cada grupo, escrita pelo seu responsável (a começar pelos 7 do organograma), e os logótipos do Agrupamento 1246, das Areias e da Catequese. Confirmar também os nomes dos grupos corais.
- [ ] Ficheiro original do logótipo da paróquia, se o designer o tiver.
- [ ] Estacionamento, rampa e lugar para cadeira de rodas na igreja.
- [ ] Comunhão levada a casa dos doentes: como se pede e quem a leva.
- [ ] Horários dos grupos da catequese; regras de proteção de menores e a quem falar.
- [ ] IBAN, recibos de donativo e oferta habitual por uma intenção de Missa.
- [ ] Textos para «Quem somos» e a história do painel de azulejos (quem pintou, quando e o que conta).
- [ ] Como receber os avisos da semana (lista de email ou grupo) e se faz falta uma página em inglês.

*(Estes pontos também aparecem no rodapé da proposta 5, na lista «Por fazer» de `shared/perguntas.js`: ao confirmar um, atualizar os dois sítios.)*
- [ ] Validação do modo de email preferido (*Resumo estruturado* vs. *Aviso mínimo*), prazos de resposta e dados da Folha de Intenções.

---

## 9. Diário de Passagem (Antigravity ↔ Claude Code)

| Data (UTC) | Agente | Commit / PR | O que ficou feito | Próximo passo combinado |
|---|---|---|---|---|
| 2026-12-22 18:31 | **Antigravity** | `8da281e` | Criação do repo `paroquia-spsje-mockups`, spec inicial após *builder check*, logótipo SVG, ativos WebP de azulejos sem pessoas, esboço inicial das 4 direções e ativação do GitHub Pages. | Revisão inicial no Claude Code. |
| 2026-12-22 18:40–23:36 | **Claude Code** | PRs `#1`–`#6` (`73c8ac2`) | Afinação editorial/acessibilidade do esboço, «Dar opinião» (5 perguntas), rodapé/acolhimento/urgências comuns, spec com Secção 10 + RGPD Art. 9.º, motor puro `shared/motor-paroquia.js` (32 testes) e Painel do Cartório (`cartorio/`). | Revisão cruzada + integrar feedback do Cartório. |
| 2026-12-23 09:22 | **Antigravity** | `e7ce6a9` | Revisão técnica completa (32/32 testes verificados), identificação das arestas de integração (`conforto.js`, duplicação de horários em `esboco.js`, `lerHora`, imagens órfãs), incorporação do feedback real do Cartório (Sacramentos + forms para email), criação do plano completo end-to-end em `docs/superpowers/plans/2026-12-23-piloto-end-to-end-reencaminhamento.md` e criação deste `CONTEXTO.md`. | **Aguardar OK do David no plano de 8 tarefas** e escolha de execução (Antigravity, Claude Code ou ambos por PR) antes de iniciar a Tarefa 1. |
| 2026-12-23 10:00 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Tarefa 8, primeira parte**, em paralelo com o Antigravity e só em ficheiros que as Tarefas 1–4 não usam: validação do HTML, regras do projeto (`tests/regras-paginas.test.js`), 42 testes no navegador (`tests/ui/`) e verificação automática no GitHub (`qualidade.yml`). Os testes encontraram botões com 36–41 px na página inicial, já com 44 px (3 linhas em `esboco/esboco.css`). | **Para o Antigravity:** não criar `tests/ui-e2e.mjs`, `.htmlvalidate.json` nem `qualidade.yml`, que já existem. Cada página em `propostas/` entra sozinha nos testes comuns. Correr `npm run test:tudo` antes de cada PR. Um email ou telefone novo faz falhar o teste até o David confirmar que pode ser público. **Claude Code:** revê os PRs e junta os 4 percursos do plano quando as Tarefas 4–7 existirem. |
| 2026-12-23 12:15 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | Testes da Tarefa 8 integrados no `main` (PR 7). **Decisão do David:** os contactos para o Agrupamento 1246 seguem para o email do Cartório, que os encaminha; nenhum email do Agrupamento aparece no site. Plano acertado, e o teste dos contactos passa a ler também os documentos. | **Para o Antigravity:** na Tarefa 2, a rota `agrupamento-1246` aponta para `cartorio@paroquiaspedroesjoao.pt`. Os outros movimentos também não têm email confirmado: usar a mesma rota. |
| 2026-12-23 12:20 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Decisão do David:** no site, a Unção dos Doentes tem só informação e telefone, sem formulário, como já propõe a secção 6.1 da especificação. Plano acertado nas Tarefas 1, 2, 4, 6 e 8. | **Para o Antigravity:** o tipo `uncao` existe só no Painel, para o Cartório registar um telefonema ou uma visita ao balcão; `registarPedido` rejeita-o com `origem: 'site'`. Falta o pároco confirmar e indicar o contacto para fora de horas. |
| 2026-12-23 12:25 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | A mensagem do Cartório (secção 4) passa a resumo, por decisão do David: foi escrita em privado e este ficheiro é público. | **Para todos:** opiniões recebidas entram aqui resumidas, sem citar a pessoa nem a mensagem. |
| 2026-12-23 15:28 | **Antigravity** | ramo `feat/piloto-end-to-end` | **Piloto End-to-End completo (Tarefas 1–8):** alinhamento total com PRs #7–#10 (Unção só por telefone no site, movimentos encaminhados via Cartório, 0 contactos não aprovados), motor v2 + transporte + blueprint de produção, Painel do Cartório com `#pedido=ID` e Reencaminhamento de emails, índice unificado, controlador público `shared/site-publico.js`, as 4 propostas completas em `propostas/` e os 4 percursos E2E (`tests/ui/piloto.ui.mjs`), com `npm run test:tudo` verde a 100%. | **Aguardar decisão do David** (integrar em `main` para publicar no GitHub Pages ou abrir PR para revisão cruzada pelo Claude Code). |
| 2026-12-23 | **Claude Code** | ramo `feat/piloto-end-to-end` (PR 11) | **Correções da revisão do PR 11**, a pedido do David, cada uma com um teste que falhava antes: palavra «false» nas propostas; Cartório fechado nos feriados nacionais; formulário que guarda o que já foi escrito e avisa quando a Missa escolhida desaparece; índice com horários e Capela sempre iguais ao Painel (novo `shared/horarios-texto.js`); Unção com um só horário; foco no Boletim; impressão só da parte pedida e com letra escura; barra que já não tapa títulos em telemóvel e tablet; confirmação verdadeira quando o navegador não guarda dados; envio em produção só por `https://`. | **Para o Antigravity:** fazer `git pull` antes de continuar neste ramo. Em `site-publico.js`, usar `preencher(el, …)` em vez de `el.replaceChildren(…)` quando houver partes opcionais. **David:** decidir a integração do PR 11 no `main`. |
| 2026-12-23 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Capela do Livramento sem datas por confirmar**, a pedido do David: o índice, as 4 propostas e o Painel deixam de prometer Missa num domingo concreto (o site anunciava 27/12 sem confirmação). Só aparece uma data quando o Cartório desliga esse domingo. | Quando o Cartório der o calendário, guardar a data de início em `shared/paroquia-data.js` e voltar a anunciar o próximo domingo com Missa. **Para o Antigravity:** o PR 11 já está no `main`; começar ramos novos a partir daí. |
| 2026-12-23 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **5.ª proposta, «Painel de Azulejos»**, a pedido do David (algo muito diferente, para o telemóvel, com azulejos que se viram, leituras, santos, ano litúrgico, calendário e velas; autorizou construir e publicar sem plano prévio). Calendário litúrgico calculado e testado em `shared/`, pinturas originais em `img/painel/`, índice, barras, Cartório e folha de opinião passam a 5 propostas. | **David/pároco:** rever os textos de exemplo (secção 8). **Para o Antigravity:** blocos partilhados podem estar dentro de uma sala fechada; nos testes, usar `abrirSalaDe(p, seletor)` antes de lhes tocar. |
| 2026-12-24 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Natal e Ano Novo por confirmar**, a pedido do David: o índice, as 5 propostas e o Painel deixam de mostrar, a 25/12 e a 1/01, as Missas e o Lausperene de uma sexta-feira normal. Dizem «horário a confirmar com a paróquia» e não aceitam intenções para esses dias, até o Cartório criar o horário especial. | **David/Cartório:** horários reais de 24, 25 e 31 de dezembro e de 1 de janeiro (os dias 24 e 31 continuam com o horário habitual). |
| 2026-12-24 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Vésperas de Natal e de Ano Novo também por confirmar**, a pedido do David. Como não são feriados, nesses dois dias o estado do Cartório aparece «a confirmar», nem aberto nem fechado. No azulejo das Missas usa-se o texto curto (`formatarProximaMissa(prox, { curto: true })`), sem o nome do dia, para caber em telemóveis estreitos. | **David/Cartório:** horários reais de 24, 25 e 31 de dezembro e de 1 de janeiro. |
| 2026-12-24 | **Antigravity** | ramo `fix/revisao-motor-liturgia-painel` | **Revisão cruzada do PR #15 + resolução das Issues #16–#19** (a pedido do David): Tríduo Pascal integrado em `diaPorConfirmar` (`DIAS_MOVEIS_POR_CONFIRMAR`) e `estadoInicial` protegido em 2026–2033; transferência de São João Batista (`06-24` → `06-23` em 2033 e 2038); etiqueta neutra `etiqueta--ouro` e `data-aberto="por-confirmar"` no Cartório por confirmar; Proposta 5 sem overflow nos santos mais compridos, foco visível no MB WAY do rodapé, Boletim e nomes de movimentos vivos, Capela visível em domingo por confirmar, `#roda-anuncio` nos botões da roda, hash inválido seguro e consistência no Painel/docs. | **David / Claude Code:** rever e integrar o PR; a Issue #20 fica aberta como roteiro pós-Conselho Pastoral. |
| 2026-12-24 | **Claude Code** | ramo `fix/revisao-motor-liturgia-painel` | **Correções da revisão do PR #21**, a pedido do David: um ano escrito com dois algarismos («0027») deixa de rebentar o formulário e o Cartório (`pascoa` devolve sempre quatro algarismos); na Sexta-feira Santa as páginas dizem «Não há Missa. Celebração da Paixão a confirmar» e a próxima Missa salta esse dia (`celebracaoSemMissa` no motor, `textoPorConfirmar` em `shared/horarios-texto.js`); no verso do azulejo «Notícias», o Boletim aparece em resumo de 6 linhas, com os avisos separados. | **David:** decidir o merge do PR #21. **Para o Antigravity:** antes de voltar a este ramo, fazer `git pull`. |
| 2026-12-24 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Leituras da proposta 5 prolongadas**, a pedido do David: todos os dias até 30 de junho de 2027 e, daí até ao fim do ano litúrgico (27 de novembro), os domingos e grandes dias (mais 143 dias). Primeiras leituras, segundas leituras e Evangelhos comparados com o calendário de 2027 dos bispos dos EUA; as diferenças próprias de Portugal, com o Secretariado Nacional de Liturgia e os Dehonianos. Salmos conferidos só por amostra. O Imaculado Coração da Virgem Santa Maria passa a festa, como no calendário português. | **David:** decidir o merge do PR. **Pároco:** rever resumos, perguntas e salmos. Faltam as férias e as festas durante a semana de julho a novembro. |
| 2026-12-24 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Cinco pinturas novas para as grandes festas da proposta 5**, com o OK do David: concha do Batismo (São João), chaves e rede (São Pedro), estrela e lírio (Nossa Senhora), cálice e hóstia (Corpo de Deus) e velas acesas (Todos os Santos e Fiéis Defuntos). Aparecem só no seu dia, na parede, no verso, na roda do ano e na miniatura do índice; nos outros dias continua a do tempo litúrgico. `diaLiturgico(iso).figura` diz qual é (a festa indica-a em `shared/santos.js` ou no calendário) e os textos estão em `SIMBOLOS`. | **David:** decidir o merge do PR. **Pároco:** rever as cinco frases. |
| 2026-12-24 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Botão «Ouvir» nas leituras da proposta 5**, com o OK do David: a voz do próprio aparelho lê o dia, as leituras por extenso, o resumo e a pergunta, com pausa, parar e «Mais devagar», e a página realça a frase que está a ser lida (`shared/voz.js`, `referenciaPorExtenso` em `shared/leituras.js`). Junta a ligação à oração em áudio do dia no Passo a Rezar. Pedido de autorização para as leituras completas guardado em `docs/pedido-autorizacao-leituras.md`. | **David:** experimentar no telemóvel e decidir o merge do PR; entregar o pedido ao pároco. Se o botão resultar, pode ir para os horários e o Boletim das outras propostas. |
| 2026-12-24 | **Antigravity** | ramo `fix/robustez-motor-voz-leituras-painel` | **Revisão geral e correções de robustez pós-PR #24** (com o OK do David): datas impossíveis (`2027-02-31`) recusadas em `eData`, validação completa de `semanal` em `eEstruturaBaseValida` e proteção contra `NaN` em `proximoCodigo`; correções em `shared/voz.js` (vozes assíncronas sem português, sem `cancel()` a frio em `tocar()`, frases vazias e `emFrases` com abreviaturas/ordinais); tabela completa dos 73 livros bíblicos e salmos com versículos em `shared/leituras.js`; sincronização à meia-noite de todas as salas na Proposta 5 e no Painel do Cartório; preservação de seleções por guardar e sincronização do hash `#pedido=` no Cartório; texto do Cartório na véspera de dia por confirmar, `WeakMap` no MB WAY do rodapé e `listar()` no índice. | **David / Claude Code:** rever e integrar o PR; após a escolha do Conselho Pastoral, avançar para a refatoração estrutural (`site-publico.js` e `shared/dom.js`) já focada na proposta vencedora. |
| 2026-12-25 | **Claude Code** | ramo `fix/robustez-motor-voz-leituras-painel` | **Revisão do PR #25 e quatro correções**, a pedido do David: no Painel do Cartório, a caixa «Reservada ao pároco» acompanha o texto por guardar (desmarcava-se quando a ficha se redesenhava, também por mudanças noutro separador); «Guardar» já não desfaz o estado ou o responsável que outra pessoa mudou entretanto; ao remarcar, se a Missa que estava à vista sair do horário, a página avisa e pede outra em vez de a trocar sozinha. Em `shared/voz.js`, «nós.» e «Emaús.» voltam a fechar a frase. | **David:** decidir o merge do PR #25. |
| 2026-12-25 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Trabalho em pausa e análise guardada**, a pedido do David, em `docs/analise-antes-das-opinioes.md`: destacar a proposta 5 mantendo as outras quatro, perguntas novas, ordem para mostrar o site, o que falta e custos estimados. Só documentação; nada disto está aprovado nem construído. | **David:** recolher opiniões de quem vai usar o site, começando pelo pároco. **Todos:** não construir nada novo até lá. |
| 2026-12-31 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Os 17 movimentos e os logótipos verdadeiros**, com o OK do David: 9 movimentos novos no lugar dos 4 exemplos, símbolo em cada cartão, logótipo da paróquia no cabeçalho e no rodapé das 5 propostas (um só na impressão) e a página das propostas a ler a mesma lista de `shared/`. Regra nova: todos os PRs abertos para review levam imagens. | **Cada responsável:** confirmar a descrição do seu movimento. **David:** logótipos do Agrupamento 1246, das Areias e da Catequese. O resto continua em pausa à espera de opiniões. |
| 2026-12-31 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Como chegar, perguntas frequentes e «Por fazer»**, com o OK do David: a morada da igreja (corrigida, sem «Soares») e a da Capela têm um botão que abre o caminho no Google Maps, nos horários das 5 propostas; na proposta 5, um friso no fundo da parede abre dez perguntas frequentes e o rodapé tem a lista do que falta confirmar e de quem pode responder. Ligação em vez de mapa embutido, para não enviar dados de quem visita para a Google. | **David:** tocar em «Abrir no Google Maps» e confirmar que o sítio está certo; levar a lista «Por fazer» ao pároco e ao Cartório. |
| 2026-12-31 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **Quatro correções da revisão dos PRs 27 e 28**, a pedido do David, cada uma com um teste que falhava antes: um grupo de exemplo que o Cartório já tenha editado deixa de desaparecer na passagem à lista nova; a lista de movimentos do índice acompanha o que o Cartório muda, sem perder o filtro; nas perguntas frequentes, a hora da Capela leva sempre «Antes de ir, confirme no Cartório se há Missa»; os cartões dos movimentos do índice deixam de cortar o texto em tablets e com «Texto maior». | **David:** decidir o merge do PR. **Antigravity:** este PR mexe em `shared/motor-paroquia.js`, `shared/perguntas.js`, `esboco/esboco.js` e `esboco/esboco.css`; partir do `main` depois de ele entrar. |
| 2027-01-02 | **Claude Code** | ramo `claude/gracious-newton-v05cl2` | **A organização da paróquia**, a partir do organograma que o David enviou e confirmou estar atual: os 7 grupos que faltavam nas listas das 5 propostas, nomes e dias corrigidos, o guia do Batismo ligado à equipa de preparação (CPB) e, na proposta 5, a página «Como nos organizamos», que também se ouve e se imprime completa. O título «As 4 Áreas Pastorais» passou a «Encontre um grupo por área», porque as pastorais são cinco. | **David:** decidir o merge do PR. **Cada responsável:** confirmar a descrição do seu grupo. **Antigravity:** este PR mexe em `shared/paroquia-data.js`, `shared/motor-paroquia.js`, `shared/perguntas.js`, `shared/site-publico.js` e `propostas/painel-de-azulejos/`; partir do `main` depois de ele entrar. |
