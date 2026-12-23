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

## Contratos Partilhados (não duplicar fora de `shared/`)
- Cores e tipografia: `shared/tokens.css` (cor oficial `#1D4362`, azul litúrgico `#262E5E`, ouro `#B88735` / tinta `#6B490E`, esmalte `#FAF8F4`, madeira `#4B2E1E`).
- Conforto visual (todas as páginas): `shared/conforto.js` — chave `paroquia_spsje_conforto`, atributos `data-texto-maior` e `data-sem-movimento` em `<html>`.
- Dados oficiais e regras puras: `shared/paroquia-data.js` e `shared/motor-paroquia.js` — chave `paroquia_spsje_demo_v1`, fuso `Europe/Lisbon`, operações imutáveis.
- Despacho/reencaminhamento: `shared/transporte.js` (modo `demo` + contrato `producao`).

## Regras Inegociáveis do Projeto
1. **Privacidade e RGPD (repositório público):**
   - Nunca incluir fotos com rostos identificáveis de paroquianos ou dados pessoais reais (exemplos sempre marcados `(Exemplo)`).
   - Manter `<meta name="robots" content="noindex, nofollow">` em todas as páginas e `Disallow: /` em `robots.txt`.
   - Não inventar fachadas sintéticas da igreja ou da Capela do Livramento; imagens em `img/azulejo-*.webp` são sempre marcadas como *«Imagem ilustrativa»*.
   - RGPD Art. 9.º: nos formulários do site, exigir consentimento informativo e não recolher anexos de identificação nem dados clínicos (ex.: Unção dos Doentes).
2. **Identidade e Dados Oficiais:**
   - Preservar horários reais do cartaz (Missas, Capela de N.ª Sr.ª do Livramento quinzenal, Lausperene, Cartório 2.ª–6.ª 10h–12h e 16h–18h, Donativos MBWAY `91 742 70 53`).
   - Preservar os 8 movimentos reais confirmados (**Agrupamento 1246, FNA, Mar Solidário, Conferência Vicentina, Ministros da Palavra, Acólitos, Areias e Catequese**) e a ligação ao **CSPSPSJE** (`cspspsje.pt`).
3. **Acessibilidade Intergeracional & Segurança Front-End:**
   - WCAG 2.1 AA mínimo (AAA no corpo de texto), alvos tácteis `>= 44px`, «Pausar movimento» (WCAG 2.2.2, sem `aria-pressed`) e «Texto maior (A+)».
   - Zero scripts inline, zero `style="..."` inline no HTML, zero `innerHTML` (CSP limpa) e `print.css`.
