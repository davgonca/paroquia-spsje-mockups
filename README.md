# Paróquia de São Pedro e São João do Estoril — Estudo de Maquetes

Repositório de estudo e pré-visualização (**GitHub Pages**) para o **Conselho Pastoral** e a **Equipa da Visita Pastoral do Bispo** (representantes de todos os movimentos da paróquia) validarem e escolherem uma direção visual e funcional para o futuro site permanente da **Paróquia de São Pedro e São João do Estoril** (Patriarcado de Lisboa · Vigararia de Cascais).

## Ponto de Partida (Humanos · Antigravity · Claude Code)

> **Lê primeiro [`CONTEXTO.md`](CONTEXTO.md)** — documento único com toda a história, dados oficiais da paróquia, feedback real do Cartório, contratos técnicos partilhados e o **Diário de Passagem** entre Antigravity e Claude Code.

- **Fase concluída:** *Brainstorming*, recolha de dados reais (cartaz oficial de horários, logótipo oficial `@spedrosjoao`, referência estética dos murais de azulejos interiores), revisão técnica independente (*builder check*), documento de desenho, esboço visual das 4 capas, Painel do Cartório (demo) e plano completo do piloto end-to-end.
- **Abordagem escolhida pelo David:** **Abordagem A** — 4 maquetes completas com arquiteturas visuais distintas ligadas ao mesmo motor interativo (Sacramentos, pedidos, reencaminhamento para email, Painel do Cartório e edição sem código).
- **O que já existe neste repositório:**
  - `CONTEXTO.md` — Fonte única de contexto e passagem de testemunho entre humanos, Antigravity e Claude Code.
  - `docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md` — Documento de desenho completo.
  - `docs/superpowers/plans/2026-12-23-piloto-end-to-end-reencaminhamento.md` — Plano detalhado (8 tarefas) do piloto end-to-end com Sacramentos e reencaminhamento inteligente para email.
  - `index.html`, `esboco/esboco.css`, `esboco/esboco.js` — Esboço visual interativo sem dependências externas das 4 direções (**1. Luz e Presença**, **2. Casa Comum**, **3. Caminho e Comunidade**, **4. Traço Paroquial**), com alternância Computador/Telemóvel, **Texto maior (A+)**, **Pausar movimento** e filtro de movimentos.
  - `img/logo-paroquia.svg` e `img/logo-paroquia-traco.svg` — Logótipo oficial vetorizado a partir do cartaz (`#1D4362`).
  - `img/azulejo-*.webp` — Ativos visuais originais inspirados nos murais contemporâneos de azulejos interiores da igreja (sem pessoas nem rostos identificáveis, variantes 1200 px e 640 px).
  - `cartorio/` — **Painel do Cartório (demonstração)**: pedidos, folha de intenções por Missa e conteúdos do site. Os dados são inventados e ficam só no navegador de quem experimenta.
  - `shared/` — base comum às maquetes: `motor-paroquia.js` (regras), `paroquia-data.js` (dados oficiais), `tokens.css` (cores e letras) e `conforto.js` (texto maior e movimento).
  - `tests/` — testes das regras do painel e do projeto; em `tests/ui/`, percursos completos no navegador. Correm sozinhos no GitHub em cada pedido de integração (`.github/workflows/qualidade.yml`).
  - `robots.txt` e `.nojekyll` — Preparado para GitHub Pages com bloqueio de indexação (`noindex, nofollow`).
- **Próximo passo sugerido no Claude Code:**
  1. Rever com o David o documento de desenho (`docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md`) e o esboço visual (`index.html`).
  2. Após aprovação/afinações do David, criar o plano de implementação (`docs/superpowers/plans/...`) e construir:
     - página-índice de revisão com roteiro de validação e quadro comparativo de alojamento sem código;
     - as 4 maquetes completas navegáveis (`propostas/luz-e-presenca/`, `propostas/casa-comum/`, `propostas/caminho-e-comunidade/`, `propostas/traco-paroquial/`);
     - testes automatizados (`html-validate`, `node --test`, Playwright + `@axe-core/playwright`) e GitHub Action de qualidade + deploy em GitHub Pages.

## Privacidade e RGPD
- **Zero dados pessoais reais:** pedidos e exemplos no Cartório são 100% fictícios `(Exemplo)`.
- **Zero fotografias com rostos:** as fotos originais do interior (que continham pessoas) não foram incluídas neste repositório público; apenas ativos originais de azulejos sem pessoas.
- **Bloqueio de indexação:** `<meta name="robots" content="noindex, nofollow">` em todas as páginas HTML e `robots.txt` com `Disallow: /`.

## Testar localmente
```bash
python3 -m http.server 8080
# abrir http://localhost:8080 (o painel está em /cartorio/)

npm test   # regras do painel e regras do projeto (não instala nada)

# tudo: HTML, regras, percursos completos, acessibilidade e telemóvel
npm install
npx playwright install chromium
npm run test:tudo
```
