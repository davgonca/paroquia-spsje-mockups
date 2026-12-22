# Contexto do Projeto — Paróquia de São Pedro e São João do Estoril (Maquetes)

## Como trabalhar com o David
- **Idioma:** Português de Portugal (`pt-PT`) em 100% da interface, textos, commits e comunicação.
- **Plano primeiro, sempre:** apresentar o plano e esperar pelo OK antes de construir as 4 maquetes finais ou alterar arquitetura.
- **Uma pergunta de cada vez** quando faltar contexto.

## Documento de Referência
- Ler primeiro [`docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md`](docs/superpowers/specs/2026-12-22-paroquia-spsje-mockups-design.md).
- O esboço visual inicial das 4 capas está em `index.html` (`esboco/esboco.css` + `esboco/esboco.js`).

## Regras Inegociáveis do Projeto
1. **Privacidade e RGPD (repositório público):**
   - Nunca incluir fotos com rostos identificáveis de paroquianos ou dados pessoais reais.
   - Manter `<meta name="robots" content="noindex, nofollow">` em todas as páginas e `Disallow: /` em `robots.txt`.
   - Não inventar fachadas sintéticas da igreja ou da Capela do Livramento; usar apenas os murais de azulejos interiores (sem pessoas) e o logótipo oficial vetorizado (`img/logo-paroquia.svg`).
2. **Identidade e Dados Oficiais:**
   - Cor oficial do logótipo: `#1D4362` (azul paroquial), combinada com azul litúrgico `#262E5E`, ouro de vidrado `#B88735` (tinta acessível `#6B490E`), esmalte quente `#FAF8F4` e madeira `#4B2E1E`.
   - Preservar os horários reais do cartaz oficial (Missas, Capela de N.ª Sr.ª do Livramento quinzenal, Lausperene, Cartório 2.ª–6.ª 10h–12h e 16h–18h, Donativos MBWAY `91 742 70 53`).
   - Preservar os movimentos reais confirmados: **Agrupamento 1246, FNA, Mar Solidário, Conferência Vicentina, Ministros da Palavra, Acólitos, Areias e Catequese**, mais ligação ao **CSPSPSJE** (`cspspsje.pt`).
3. **Acessibilidade Intergeracional & Segurança Front-End:**
   - WCAG 2.1 AA mínimo (AAA no corpo de texto), controlos visíveis **«Pausar movimento»** (WCAG 2.2.2) e **«Texto maior (A+)»** em todas as páginas.
   - Zero scripts inline e zero `style="..."` inline no HTML (CSP limpa), HTML semântico e `print.css`.
