# Paróquia de São Pedro e São João do Estoril — Piloto End-to-End de Maquetes

Repositório de estudo e pré-visualização (**GitHub Pages**) para o **Conselho Pastoral**, a **Equipa da Visita Pastoral do Bispo** (representantes de todos os movimentos da paróquia) e a **Equipa do Cartório** validarem e escolherem a direção visual e funcional do futuro site permanente da **Paróquia de São Pedro e São João do Estoril** (Patriarcado de Lisboa · Vigararia de Cascais).

## Ponto de Partida (Humanos · Antigravity · Claude Code)

> **Lê primeiro [`CONTEXTO.md`](CONTEXTO.md)** — documento único com toda a história, dados oficiais da paróquia, feedback do Cartório, decisões aprovadas, contratos técnicos partilhados e o **Diário de Passagem** entre Antigravity e Claude Code.

- **Abordagem aprovada pelo David:** **Abordagem A** — propostas completas (4 iniciais e uma 5.ª, mais ousada, pedida depois) e navegáveis com arquiteturas visuais distintas ligadas ao mesmo motor interativo (Guia dos 6 Sacramentos + nota vocacional sobre a Ordem, Centro de Pedidos, reencaminhamento estruturado para email com 2 modos RGPD, Painel do Cartório, Folha de Intenções e edição sem código ao vivo).

## Mapa de Ficheiros

- [`index.html`](index.html), [`esboco/`](esboco/) — Portal-índice de validação com pré-visualização rápida das 5 direções, ligações diretas para as 5 maquetes completas, separador **Alojamento e Email** (comparação das 3 opções de alojamento e manutenção sem código) e folha **Dar opinião** (5 perguntas).
- **As 5 Maquetes Completas Navegáveis** (partilham `propostas/arranque.js` + `shared/`):
  - [`propostas/luz-e-presenca/`](propostas/luz-e-presenca/index.html) — **1. Luz e Presença** (*Cinemática & Contemplativa*, atos azul/esmalte, progresso de leitura CSS, revelações progressivas pausáveis).
  - [`propostas/casa-comum/`](propostas/casa-comum/index.html) — **2. Casa Comum** (*Editorial Luminosa & Acessibilidade em 1.º Lugar*, painel «Hoje na Paróquia» no topo à direita, tipografia generosa).
  - [`propostas/caminho-e-comunidade/`](propostas/caminho-e-comunidade/index.html) — **3. Caminho e Comunidade** (*Orientada a Ações & Movimentos*, 4 Portas de Intenção no topo, acolhimento «Precisa de nós?» logo abaixo e protagonismo aos movimentos).
  - [`propostas/traco-paroquial/`](propostas/traco-paroquial/index.html) — **4. Traço Paroquial** (*Arquitetónica & Editorial de Revista*, logótipo a traço, juntas `1px`, índice litúrgico tabular e foco no Boletim Pastoral e Capela do Livramento).
  - [`propostas/painel-de-azulejos/`](propostas/painel-de-azulejos/index.html) — **5. Painel de Azulejos** (*Interativa & Telemóvel em 1.º Lugar*): uma parede de azulejos que muda com o ano litúrgico. Cada azulejo vira-se e mostra o essencial; outro toque «mergulha» na sala desse tema (roda do ano, leituras, santos, calendário, vela, notícias, ajudar, pedidos, grupos). O friso do fundo abre as perguntas frequentes. `?dia=AAAA-MM-DD` mostra o painel noutro dia.
- [`cartorio/`](cartorio/index.html) — **Painel do Cartório (demonstração)**: caixa de pedidos com abertura direta `#pedido=ID`, funerais e unções urgentes no topo, Folha de Intenções pronta a imprimir sem contactos, edição sem código ao vivo (avisos, horários semanais e especiais, Capela do Livramento, Boletim com delegação do pároco, movimentos) e bloco **Reencaminhamento de emails** (*Resumo estruturado* vs. *Aviso mínimo RGPD* + histórico simulado).
- [`shared/`](shared/) — Núcleo único sem dependências externas:
  - `paroquia-data.js` (dados oficiais verificados, 6 Sacramentos + Ordem, 24 grupos confirmados, os logótipos entregues, a organização da paróquia, áreas pastorais, arquivo de boletins e tabela de rotas);
  - `motor-paroquia.js` (regras puras imutáveis, `proximaMissa`, `estadoCartorio`, `reencaminharPedido`, validação RGPD, migração `v1 → v2`);
  - `transporte.js` (adaptador `demo` em `localStorage` + contrato HTTP `producao` com honeypot silencioso);
  - `horarios-texto.js` (textos dos horários, iguais no índice e nas 5 propostas);
  - `site-publico.js`, `site-base.css`, `print-publico.css` (controlador e estilos base das 5 propostas);
  - `calendario-liturgico.js` e `santos.js` (tempo, cor, ciclo, festas móveis e santos de cada dia), `leituras.js` (referências, resumos de exemplo e ligação aos textos oficiais), `voz.js` (botão «Ouvir», com a voz do próprio aparelho), `vida-paroquial.js` (símbolos, orações, notícias, encontros e formas de ajudar, de exemplo) e `perguntas.js` (perguntas frequentes e lista «Por fazer» da proposta 5);
  - `tokens.css` (paleta e tipografia oficiais) e `conforto.js` («Texto maior (A+)» e «Pausar movimento» sincronizados entre todas as páginas).
- [`img/`](img/) — Logótipo da paróquia (`logo-paroquia-completo.svg` em roxo, `logo-paroquia-completo-branco.svg` para fundos escuros e `logo-paroquia.svg` para ícones pequenos), símbolos dos movimentos em `movimentos/` e ativos ilustrativos de azulejos sem pessoas (`azulejo-*.webp`); `img/painel/` tem as pinturas digitais originais da proposta 5.
- [`ferramentas/`](ferramentas/) — `node ferramentas/pintar-azulejos.mjs [nome…]` volta a pintar as imagens de `img/painel/` a partir de `figuras.mjs`.
- [`docs/`](docs/) — Especificação (`docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md`), plano de implementação (`docs/superpowers/plans/2026-12-23-piloto-end-to-end-reencaminhamento.md`), blueprint de passagem a produção (`docs/arquitetura-producao-reencaminhamento.md`) e pedido de autorização para publicar as leituras (`docs/pedido-autorizacao-leituras.md`).
- [`tests/`](tests/) e [`.github/workflows/qualidade.yml`](.github/workflows/qualidade.yml) — Validação HTML (`html-validate`), testes unitários do motor e transporte, verificação automática das regras do projeto (`tests/regras-paginas.test.js`) e suíte Playwright + `@axe-core/playwright` (`tests/ui/`, incluindo os 4 percursos E2E do piloto).

## Privacidade e RGPD

- **Zero dados pessoais reais:** todos os pedidos e exemplos são 100% fictícios `(Exemplo)` e ficam guardados apenas no navegador de quem testa.
- **Contactos públicos controlados:** apenas os telefones e emails confirmados pelo David aparecem no repositório (`tests/regras-paginas.test.js` bloqueia automaticamente qualquer contacto não aprovado).
- **Sacramentos sem formulário online:** Confissões e Unção dos Doentes apresentam apenas informação e contacto telefónico no site (sem recolha de dados de consciência nem de saúde na internet).
- **Zero fotografias com rostos e bloqueio de indexação:** `<meta name="robots" content="noindex, nofollow">` em todas as 7 páginas HTML + `robots.txt` (`Disallow: /`) + `.nojekyll`.

## Testar localmente

```bash
python3 -m http.server 8080
# abrir http://localhost:8080 (índice das 5 propostas, /propostas/<slug>/ e /cartorio/)

npm test         # regras do motor, transporte e regras do projeto (zero dependências)

# bateria completa: validação HTML + testes unitários/regras + Playwright E2E + axe-core WCAG 2.1 AA
npm ci
npx playwright install chromium
npm run test:tudo
```
