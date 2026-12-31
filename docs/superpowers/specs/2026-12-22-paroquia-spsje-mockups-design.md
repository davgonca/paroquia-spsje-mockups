# Desenho do Projeto — Estudo de Maquetes para o Site da Paróquia de São Pedro e São João do Estoril

**Data:** 2026-12-22 *(ampliada a 2026-12-23 com o feedback real do Cartório)*  
**Autor:** Estudo co-desenhado com David Gonçalves  
**Estado:** Aprovado pelo David a 2026-12-22 e ampliado a 2026-12-23 para piloto completo ponta a ponta com guia/formulários dos 6 Sacramentos (+ nota vocacional sobre a Ordem), reencaminhamento inteligente para email e sincronização ao vivo com o Painel do Cartório. As escolhas marcadas *(proposta a confirmar)* esperam a resposta do pároco e do Cartório (secção 10).  
**Repositório-alvo:** `davgonca/paroquia-spsje-mockups` (novo repositório público dedicado com GitHub Pages, `noindex, nofollow` e zero dados pessoais reais)

---

## 1. Intenção e «Porquê»

A **Paróquia de São Pedro e São João do Estoril** (Patriarcado de Lisboa · Vigararia de Cascais · Pároco: Padre Paulo Jorge Ferregatão Neves Figueira) não dispõe atualmente de website próprio ativo. A informação online encontra-se dispersa pela página de Facebook (`@spedrosjoao`), por diretórios externos com horários desatualizados e pelo site independente do Centro Social Paroquial (`cspspsje.pt`), embora o domínio `paroquiaspedroesjoao.pt` já exista para os emails institucionais.

O **Conselho Pastoral** e a **Equipa da Visita Pastoral do Bispo** — composta por representantes de todos os movimentos da paróquia, de gerações muito diversas — precisam de validar e escolher **uma direção visual e funcional** para o futuro site permanente da paróquia.

Este projeto entrega um **portal de estudo e pré-visualização interativa em GitHub Pages** com **4 maquetes completas e distintas**, construídas sobre o mesmo motor interativo de demonstração, para que a equipa possa testar em telemóvel e computador:
- um visual moderno, minimalista e cinemático ancorado na identidade real da igreja (os seus murais contemporâneos de azulejos interiores e o logótipo arquitetónico oficial);
- acessibilidade genuína para todas as idades, incluindo paroquianos seniores;
- os fluxos reais de informação e pedidos dos Sacramentos e ao Cartório — incluindo o reencaminhamento estruturado para email e a gestão no Painel do Cartório;
- e uma demonstração prática de atualização de conteúdos sem necessidade de programar, acompanhada de um guia comparativo de alojamento futuro.

---

## 2. Objetivos, Não-Objetivos e Anti-Objetivos

### Objetivos
1. **Comparação real entre 4 direções distintas:** disponibilizar 4 maquetes com estruturas, ritmos visuais e hierarquias genuinamente diferentes (não meras variações de cor), a partir de uma página-índice de revisão em GitHub Pages.
2. **Autenticidade local imediata:** usar o logótipo oficial vetorizado (`@spedrosjoao`), a paleta real da igreja (azul paroquial `#1D4362`, azulejos interiores em azul-cobalto, ouro/mel e esmalte branco, madeira quente do altar), os horários oficiais confirmados no cartaz paroquial (Missas, Capela de N.ª Sr.ª do Livramento, Lausperene, Cartório e Donativos MBWAY) e os movimentos reais da paróquia.
3. **Conciliar modo cinemático com acessibilidade intergeracional:** combinar transições suaves e ritmo contemplativo com contraste WCAG 2.1 AA/AAA, botão persistente **«Pausar movimento»** (WCAG 2.2.2) e controlo **«Texto maior»** (`A / A+`).
4. **Testar ponta a ponta os Sacramentos, os pedidos ao Cartório, o reencaminhamento para email e o Painel (modo demo):** disponibilizar um **Guia Completo dos 6 Sacramentos** (+ nota vocacional sobre a Ordem) ligado aos respetivos formulários, além de **Marcação de Missas**, **Pedido de Certidão** e **Acolhimento / Movimentos**; demonstrar o reencaminhamento inteligente para os emails institucionais (`cartorio@paroquiaspedroesjoao.pt`, `geral@paroquiaspedroesjoao.pt` e movimentos) com dois modos RGPD configuráveis (`resumo_estruturado` vs. `aviso_minimo`) e gerir esses pedidos imediatamente em sincronização ao vivo no **Painel do Cartório**.
5. **Demonstrar manutenção sem código e apoiar a futura decisão de alojamento:** oferecer um separador de **«Gestão de Conteúdos sem Código (Demo)»** que atualiza em tempo real avisos, boletim, horários e movimentos em todas as maquetes, mais um quadro comparativo claro das opções futuras de alojamento e de ligação a produção do reencaminhamento de emails.
6. **Acolher e responder ao que é urgente:** mostrar em todas as maquetes um contacto para urgências pastorais e uma porta de entrada para quem está de luto, precisa de ajuda ou quer aproximar-se da Igreja.

### Não-Objetivos (fora desta fase)
- Não é o site final de produção: não inclui servidor, base de dados remota, envio real de emails nem autenticação real (a camada `shared/transporte.js` deixa pronto o contrato de produção, operando em modo `demo` no GitHub Pages).
- Não substitui nem duplica o site do Centro Social Paroquial (`cspspsje.pt`) — apresenta apenas ligação direta e bem destacada.
- Não é um microsite temporário para a agenda da Visita Pastoral do Bispo (o foco decidido é o futuro site permanente da paróquia).
- Não processa pagamentos nem donativos online (apresenta apenas a referência pública MBWAY já divulgada no cartaz oficial).

### Anti-Objetivos (condições de fracasso)
- Quatro maquetes que pareçam «a mesma página com 4 paletas diferentes».
- Animações cinemáticas que escondam conteúdo, provoquem tontura ou dificultem a leitura a paroquianos mais idosos.
- Mostrar edifícios/fachadas sintéticas que não correspondam à igreja ou capela reais da paróquia.
- Publicar no GitHub Pages dados pessoais reais de paroquianos/menores ou fotografias com rostos identificáveis sem consentimento (RGPD).
- Incluir horários divergentes do cartaz oficial ou omitir os movimentos reais indicados.
- Usar jargão técnico nas telas destinadas à validação pelo Conselho Pastoral.

---

## 3. Abordagens Consideradas e Escolha

| Abordagem | Descrição | Compromisso (*Trade-off*) | Decisão |
|---|---|---|---|
| **A — 4 Maquetes Completas sobre o Mesmo Motor Interativo** | Índice de revisão + 4 propostas com layout, ritmo e narrativa próprios, todas ligadas ao mesmo motor JS de dados, pedidos, Painel do Cartório e edição sem código (demo). | Maior cuidado inicial para conceber 4 arquiteturas visuais distintas, mas permite validar *estética + funcionamento real* de forma coerente em qualquer escolha. | **Escolhida pelo David** |
| **B — 4 Maquetes Visuais Independentes + 1 Cartório Separado** | 4 páginas públicas leves focadas só no visual + 1 página única separada de demonstração dos pedidos e do Cartório. | Mais rápido de montar, mas impede sentir como formulários e Cartório encaixam no estilo escolhido. | Descartada |
| **C — 1 Estrutura Única com Seletor de 4 Temas** | Um só protótipo com botão no topo para trocar entre 4 estilos visuais. | Mais leve de manter, mas limita a escolha a «peles» diferentes sobre o mesmo esqueleto. | Descartada |

---

## 4. Restrições, Privacidade, Acessibilidade e Decisões Arquitetónicas

### Publicação e Privacidade (RGPD)
- **Repositório dedicado em GitHub Pages *(decisão nossa a confirmar)*:** criar o novo repositório público `davgonca/paroquia-spsje-mockups` (separado de `agr1246-site-mockups`), configurado com GitHub Pages via GitHub Actions, `.nojekyll`, `robots.txt` (`Disallow: /`) e `<meta name="robots" content="noindex, nofollow">` em todas as páginas.
- **Zero dados pessoais reais:** todos os registos pré-carregados no Painel do Cartório usam nomes 100% fictícios com etiqueta `(Exemplo)`.
- **Estratégia visual e proteção de rostos *(decisão nossa)*:**
  - As duas fotografias interiores partilhadas mostram paroquianos (incluindo rostos identificáveis na primeira foto) e **não serão publicadas** no repositório público.
  - **Não serão geradas fachadas sintéticas inventadas** da igreja nem da Capela do Livramento, evitando o risco de apresentar edifícios que os paroquianos não reconheçam como seus.
  - Os ativos visuais originais (em WebP com `srcset` responsivo, sempre assinalados como *«Imagem ilustrativa»*) focam-se exclusivamente em: (1) **murais contemporâneos de azulejos em azul-cobalto, ouro/mel e luz natural** inspirados diretamente nas fotografias do interior real, sem pessoas (`img/azulejo-luz-hero*.webp` e `img/azulejo-detalhe-claro*.webp`); (2) **texturas arquitetónicas de esmalte branco, madeira de nogueira e luz litúrgica**; e (3) **vetorização SVG fiel do logótipo oficial** traçada diretamente a partir do cartaz fornecido. Ficam ainda espaços limpos preparados para substituir facilmente por fotografias oficiais reais (sem rostos ou com consentimento) na fase de produção.
- **Faixa de demonstração transparente:** indicação clara em todas as páginas de que se trata de maquetes de validação e de que nenhum pedido é enviado para o Cartório real.
- **Dados sensíveis na fase de produção e formulários (RGPD art. 9.º) *(proposta a confirmar)*:** pedidos de sacramentos e intenções de Missa revelam convicções religiosas, que são uma categoria especial de dados no RGPD (art. 9.º), e a Unção dos Doentes envolve dados de saúde. Todos os formulários públicos exigem consentimento informativo explícito, minimizam os dados recolhidos (sem anexos de documentos de identificação nem diagnósticos clínicos) e permitem validar dois modos de reencaminhamento por email (*Resumo estruturado* vs. *Aviso mínimo*). Antes de o site receber pedidos reais, a paróquia define por escrito:
  - quem vê cada tipo de pedido, incluindo os dados de menores da Catequese;
  - durante quanto tempo se guardam os pedidos e quem os apaga;
  - o texto de informação e de consentimento, validado com o Patriarcado;
  - qual o modo de email adotado em produção (`resumo_estruturado` ou `aviso_minimo`).

### Arquitetura de Navegação e Sincronização em Tempo Real (`index.html` ↔ `propostas/*` ↔ `cartorio/`)
Para conciliar o ritmo cinemático em scroll (Maquete 1) com máxima simplicidade para paroquianos seniores, conforto em telemóvel (`390×844`) e validação realista de todo o ciclo operacional:
- **6 páginas coordenadas sobre o mesmo motor em `shared/`:**
  1. **Portal-Índice (`index.html`):** apresenta as 4 direções com dados ao vivo (Próxima Missa, horários do dia e estado do Cartório), atalhos diretos para abrir cada maquete completa, acesso ao Painel do Cartório, formulário «Dar opinião» (5 perguntas) e resumo comparativo de alojamento/reencaminhamento.
  2. **4 Maquetes Completas (`propostas/<slug>/index.html`):** cada uma oferece uma página fluida e contínua organizada por secções navegáveis pelo menu superior (*Início*, *Horários e Lausperene*, *Sacramentos*, *Pedidos ao Cartório*, *Movimentos e Pastorais*, *Boletim Pastoral* e *Acolhimento*), com um único `<h1>` visível, barra discreta de navegação entre propostas e transições progressivas (`document.startViewTransition`, respeitando `data-sem-movimento`).
  3. **Painel do Cartório dedicado (`cartorio/index.html`):** página própria comum às quatro maquetes (com o seu próprio `<h1>` exclusivo), acessível diretamente a partir do índice, da barra de pré-visualização ou do cartão de confirmação de qualquer pedido (`../../cartorio/index.html?de=<propostaId>#pedido=<ID>`). Preserva o parâmetro `?de=<propostaId>` para regressar de imediato à maquete de origem e ver as alterações publicadas.
- **Sincronização bidirecional ao vivo:**
  - Todas as 6 páginas partilham a mesma chave versionada em `localStorage` (`paroquia_spsje_demo_v1`, com migração automática e transparente de `versao: 1` para `versao: 2` dentro de `shared/motor-paroquia.js`) e escutam o evento `storage` do navegador.
  - **Site Público → Cartório:** submeter um pedido em qualquer proposta grava imediatamente o pedido e o respetivo registo de email simulado, e oferece abertura direta da ficha no Painel via `#pedido=PED-AAAA-NNN`.
  - **Cartório → `index.html` e `propostas/*`:** qualquer edição sem código no Painel (aviso de destaque no topo, horários semanais de Missas, interruptor da Capela do Livramento, horários especiais por data, horário do Cartório, publicação do Boletim Pastoral, edição/adição de movimentos ou alteração do modo de email RGPD) reflete-se automaticamente em tempo real no portal-índice e nas 4 propostas — recalculando «Próxima Missa», «Cartório aberto/fechado» e as horas disponíveis no formulário de Marcação de Missa.
  - **Conforto visual sincronizado:** alterações em «Texto maior (A+)» ou «Pausar movimento» propagam-se automaticamente entre todas as páginas e separadores abertos através de `shared/conforto.js` (`paroquia_spsje_conforto`).

### Acessibilidade Intergeracional (WCAG 2.1 AA mínimo; AAA no texto corrido)
- **Contraste:** `>= 4.5:1` em todo o texto normal (`>= 7:1` no corpo principal) e `>= 3:1` em ícones, controlos e bordas de foco.
- **Controlos persistentes de conforto em todas as páginas (`shared/conforto.js`) *(decisão nossa)*:**
  - **«Pausar movimento» / «Retomar movimento»** (`#btn-movimento`, WCAG 2.2.2, **sem** `aria-pressed`) — ativa/desativa `data-sem-movimento` em `<html>`, desligando todas as animações, revelações de scroll e transições de vista, respeitando automaticamente `prefers-reduced-motion: reduce`.
  - **«Texto maior» (`A / A+`)** (`#btn-texto`, com `aria-pressed`) — ativa/desativa `data-texto-maior` em `<html>`, aumentando a escala tipográfica base (`100%` → ~`118.75%`) sem quebrar layouts nem provocar scroll horizontal em `390px`.
  - Preferências sincronizadas em `localStorage` (`paroquia_spsje_conforto`) entre `index.html`, `cartorio/` e as 4 maquetes.
- **Semântica e teclado:** ligação «Saltar para o conteúdo», foco visível de alto contraste (`:focus-visible`), alvos tácteis `>= 44×44px` nos controlos principais, navegação por setas/Home/End nos separadores (`role="tab"`), anúncios `aria-live="polite"` para confirmações e folhas de impressão limpas (`shared/print-publico.css` nas propostas e `cartorio/print.css` na Folha de Intenções).

### Stack de Front-End e Segurança
- **HTML5 semântico + CSS moderno + ES Modules JS puro** (sem frameworks pesados nem passo de compilação obrigatório), seguindo o padrão comprovado de desempenho e simplicidade do `agr1246-site-mockups`.
- **CSP limpa e segurança DOM:** zero scripts inline, zero atributos `style="..."` em HTML e zero `innerHTML` (toda a construção dinâmica de DOM usa exclusivamente `createElement` e `textContent`).
- **Idioma e fuso horário:** Português de Portugal (`lang="pt-PT"`) em 100% da interface e dos dados; cálculos de data e hora fixos em `Europe/Lisbon` (incluindo horário de verão).
- **Estado de demonstração resiliente:** `localStorage` com chave versionada (`paroquia_spsje_demo_v1`, `versao: 2` com migração automática de `versao: 1`), fallback automático em memória se o navegador bloquear armazenamento, e botão **«Repor dados de demonstração»**.

---

## 5. Identidade Visual e Fonte Única de Dados (`shared/paroquia-data.js`)

### Paleta e Marca (extraídas do logótipo oficial e dos azulejos interiores)
- **Logótipo oficial (SVG):** traço arquitetónico branco da torre sineira com cruz + nave modernista sobre quadrado `#1D4362` (e variante monocromática azul sobre fundos claros), acompanhado de *«Paróquia de S. Pedro e S. João do Estoril»*.
- **Tokens partilhados (`shared/tokens.css`):**
  - `--azul-paroquial: #1D4362` *(cor oficial do logótipo — contraste 10.6:1 sobre branco)*
  - `--azul-liturgico: #262E5E` *(azul profundo dos títulos do cartaz oficial)*
  - `--azul-azulejo: #1E4D7B` e `--azul-cobalto: #2B6298` *(tons cerâmicos dos murais interiores)*
  - `--azul-nevoa: #EAF1F7` *(superfície suave azulada)*
  - `--ouro-vidrado: #B88735` e `--ouro-tinta: #6B490E` *(reflexo dourado do vidrado; `--ouro-tinta` assegura contraste >= 7:1 sobre claro)*
  - `--esmalte: #FAF8F4` e `--superficie: #FFFFFF` *(branco-vidrado quente e calcário)*
  - `--madeira-altar: #4B2E1E` *(tom quente do crucifixo e mobiliário litúrgico)*
  - `--tinta-principal: #142230` e `--tinta-secundaria: #3B4E60`
  - `--junta-azulejo: rgba(29, 67, 98, 0.14)` *(linhas estruturais subtis inspiradas nas juntas cerâmicas)*

### Dados Oficiais da Paróquia
1. **Identificação e Contactos:**
   - **Paróquia de São Pedro e São João do Estoril** · Patriarcado de Lisboa · Vigararia de Cascais
   - **Pároco:** Padre Paulo Jorge Ferregatão Neves Figueira
   - **Igreja Paroquial:** Praceta Padre João Cabeçadas, 60, 2765-486 Estoril
   - **Capela:** Capela de Nossa Senhora do Livramento, Largo do Livramento, 2765-382 Estoril
   - **Telefone:** `+351 21 466 1819`
   - **Emails:** `geral@paroquiaspedroesjoao.pt` · `cartorio@paroquiaspedroesjoao.pt`
   - **Facebook:** `https://www.facebook.com/spedrosjoao/` (`@spedrosjoao`)
   - **Comunidades servidas:** São Pedro do Estoril, São João do Estoril, Areias, Atibá, Livramento e Galiza
   - **Donativos (cartaz oficial):** MBWAY `91 742 70 53` (com botão acessível «Copiar número»)
   - **Centro Social Paroquial (CSPSPSJE):** cartão dedicado com ligação externa para `https://cspspsje.pt/inicio/` (Creche, Pré-Escolar, Apoio Domiciliário, Centro de Dia, Espaço ConVida)

2. **Horários Oficiais (do cartaz fornecido) e Regras de Cálculo *(decisão nossa para regras quinzenais)*:**
   - **Celebrações Eucarísticas — Igreja Paroquial (horário estruturado editável no CMS demo):**
     - Segunda, Terça e Quinta-feira: `19h00`
     - Quarta e Sexta-feira: `10h00` e `19h00`
     - 1.º Sábado do mês: `10h00` *(regra explícita no motor para o 1.º sábado)*
     - Sábado: `19h00` *(Missa vespertina)*
     - Domingo: `10h00`, `11h30` e `19h00`
   - **Capela de Nossa Senhora do Livramento:**
     - Domingo `10h30` *(de 15 em 15 dias)*. Em vez de adivinhar uma data-âncora arbitrária, o cálculo automático da **«Próxima Missa»** usa o horário semanal determinístico da Igreja Paroquial e apresenta a Capela do Livramento em destaque dedicado com um interruptor editável no Painel do Cartório (ligado/desligado em 1 clique). Enquanto o Cartório não confirmar em que domingos há Missa, o site diz apenas *«Domingo às 10h30, de 15 em 15 dias»* e pede confirmação; só mostra uma data para avisar que nesse domingo **não** há.
   - **Natal, Ano Novo, as suas vésperas (24, 25 e 31 de dezembro, 1 de janeiro) e Tríduo Pascal (Quinta-feira Santa, Sexta-feira Santa e Sábado Santo):** têm horário próprio, que muda de ano para ano. Enquanto o Cartório não criar o horário especial do dia, as Missas e o Lausperene aparecem como *«a confirmar com a paróquia»*, a «Próxima Missa» anuncia o dia sem dar hora e o formulário não aceita intenções para essa data. Nos dias por confirmar que não são feriado (vésperas e Quinta-feira Santa), também o Cartório aparece por confirmar. Na Sexta-feira Santa nunca há Missa: as páginas dizem *«Não há Missa. Celebração da Paixão a confirmar com a paróquia»* e a «Próxima Missa» salta esse dia.
   - **Lausperene (Adoração ao Santíssimo):**
     - Segunda-feira: `10h00–13h00` e `17h00–18h45`
     - Terça, Quarta e Quinta-feira: `10h40–18h45`
     - Sexta-feira, Sábado e Domingo: `17h00–18h45`
   - **Cartório Paroquial:**
     - Segunda a Sexta-feira: `10h00–12h00` e `16h00–18h00` (o motor calcula se está *Aberto agora* ou qual a próxima abertura, respeitando alterações feitas no editor sem código).
     - Encerrado aos fins de semana e nos 13 feriados nacionais, calculados todos os anos *(a confirmar com o Cartório, tal como o feriado municipal)*. As Missas dos feriados seguem o horário habitual até se criar um horário especial.
   - **Horários especiais (Natal, Tríduo Pascal, Páscoa, feriados e dias santos):**
     - Cada data especial tem o seu próprio horário e **substitui** o horário semanal nesse dia: Missas, Lausperene e Cartório.
     - Aparecem em destaque no topo do site desde 15 dias antes *(proposta a confirmar)* e saem sozinhos depois da data.
     - Na maquete usam-se datas de exemplo, marcadas `(Exemplo)`, até a paróquia indicar as reais.

3. **Diretório de Movimentos e Pastorais (17 entradas + cartão CSPSPSJE):**
   - **Confirmados pelo David a 2026-12-30.** Cada cartão mostra o símbolo do movimento; as descrições por confirmar levam «(Exemplo)».
     - *Liturgia:* Ministros da Palavra e Extraordinários da Comunhão, Acólitos, Gerações — Grupo Coral.
     - *Caridade e Ação Social:* Mar Solidário, Conferência Vicentina, Movimento de Apoio a Doentes.
     - *Juventude e Escutismo:* Agrupamento 1246 — Escuteiros (CNE), FNA — Fraternidade de Nuno Álvares.
     - *Formação e Comunidade:* Areias (descrição a completar pelo núcleo), Catequese Paroquial, Renovamento Carismático, LIAM — Liga Intensificadora da Ação Missionária, Comunidade Fé e Luz, Famílias com Vida, Grupos Bíblicos, Legião de Maria, Grupos de Vida.
   - Um movimento criado no Painel do Cartório pode levar a etiqueta «Exemplo a confirmar».
   - **Filtro por categoria** (*Todos*, *Liturgia*, *Caridade e Ação Social*, *Juventude e Escutismo*, *Formação e Comunidade*) + **pesquisa de texto livre**.

4. **Boletim Pastoral e Áreas Pastorais:**
   - Edição da semana legível diretamente no ecrã (sem obrigar a descarregar PDF), com título, reflexão breve de demonstração, avisos da semana, destaques das pastorais e botão **«Imprimir / Guardar PDF»**.
   - Arquivo navegável com 3 edições de demonstração + síntese das 4 grandes áreas pastorais articuladas com os movimentos.

---

## 6. Motor Funcional Partilhado (`shared/motor-paroquia.js` e `shared/transporte.js`)

### 6.1 Guia Completo dos 6 Sacramentos (+ Nota Vocacional sobre a Ordem)
Em resposta ao feedback real da equipa do Cartório (2026-12-23), todas as propostas incluem uma secção dedicada de **Sacramentos** com informação clara em linguagem simples (poupando chamadas e emails repetitivos) ligada diretamente aos respetivos formulários:

| Sacramento | Tipo no motor | Informação apresentada no guia | Ação principal / Regras RGPD |
|---|---|---|---|
| **Batismo** | `batizado` | Preparação dos pais e padrinhos, antecedência recomendada *(a confirmar com o Cartório)*, documentos habituais (assento de nascimento e comprovativo de idoneidade dos padrinhos — entregues presencialmente) e passos na paróquia. | Botão **«Iniciar pedido»** → abre formulário pré-selecionado para Batismo (sem anexos de CC). |
| **Eucaristia — 1.ª Comunhão e Catequese** | `catequese` | Percurso da Catequese Paroquial (1.º ao 10.º ano), preparação para a 1.ª Comunhão integrada na catequese e contactos do núcleo. | Botão **«Iniciar pedido»** → formulário de Catequese com aviso explícito para não introduzir dados reais de menores na maquete e consentimento RGPD do encarregado de educação. |
| **Confirmação (Crisma) — Jovens e Adultos** | `crisma` | Distinção clara entre os dois percursos: **Jovens** (em continuidade com a Catequese, 9.º/10.º ano) e **Adultos** (preparação pastoral própria na paróquia/Vigararia); referência à certidão de batismo recente para o processo. | Botão **«Iniciar pedido»** → formulário dedicado de Crisma com seleção de percurso (*Jovens* ou *Adultos*). |
| **Reconciliação (Confissões)** | *(sem formulário próprio; contacto pastoral)* | Explicação acolhedora sobre o sacramento e indicação transparente de que o **horário regular de confissões aguarda confirmação do pároco** *(não consta do cartaz oficial)*, com orientação para marcação pessoal. | Contacto direto com o Cartório / porta de acolhimento (sem formulário que recolha motivos pessoais ou matérias de consciência). |
| **Unção dos Doentes** | *(sem formulário no site; registo `uncao` só no Painel do Cartório)* | Explicação serena do sacramento (doença grave, idade avançada ou preparação pré-operatória). **Apenas informação e telefone** (`+351 21 466 1819`, horário do Cartório e nota *«Contacto a indicar pela paróquia»* para fora de horas). | Sem formulário online (decisão do David de 2026-12-23), evitando demoras e recolha de dados de saúde (RGPD art. 9.º). No Painel do Cartório, o tipo `uncao` regista telefonemas ou visitas ao balcão (com prioridade urgente quando assinalado). |
| **Matrimónio** | `casamento` | Antecedência recomendada para o processo canónico *(ex.: 6 meses, a confirmar com o Cartório)*, preparação de noivos (CPM) e documentos habituais (certidões de batismo recentes e processo civil — tratados presencialmente). | Botão **«Iniciar pedido»** → abre formulário pré-selecionado para Matrimónio (sem anexos de documentos). |

- **Nota vocacional sobre o 7.º Sacramento — Ordem (Sacerdócio e Diaconado):** incluída de forma sóbria e respeitosa no fim do guia, explicando que a Ordem não tem formulário administrativo paroquial e convidando quem sente inquietação vocacional a conversar pessoalmente com o pároco (Padre Paulo Figueira) ou a conhecer o acompanhamento vocacional do Patriarcado de Lisboa através da porta de acolhimento.

### 6.2 Pedidos dos Paroquianos, Urgências e Acolhimento
Todos os pedidos submetidos pelo site público (`origem === 'site'`) exigem caixa de **consentimento informativo RGPD (art. 9.º)** (`consentimentoRgpd === true`), incluem proteção anti-spam discreta (*honeypot* oculto) e minimizam os campos recolhidos (nunca pedem anexos de Cartão de Cidadão nem diagnósticos clínicos):

1. **Marcação de Missa (`missa`):**
   - Campos: **local** (*Igreja Paroquial* por defeito, ou *Capela de N.ª Sr.ª do Livramento — Domingo 10h30 quinzenal, sujeito a confirmação de calendário*) *(decisão nossa)*, tipo de intenção (*Sufrágio*, *Ação de graças*, *Intenção particular*), descrição da intenção, data pretendida, lista dinâmica de horários disponíveis para esse dia/local (calculada pelo motor a partir do horário ativo, respeitando horários especiais e horas já passadas!), nome de quem pede, contacto (telefone e/ou email) e observações.
   - Nota visível: *«Pedido sujeito a confirmação pela equipa do Cartório.»*
2. **Sacramentos — Batismo (`batizado`), Matrimónio (`casamento`) e Crisma (`crisma`):**
   - Exibem de imediato uma lista resumida de preparação e documentos habituais para poupar contactos repetitivos ao Cartório; campos mínimos: percurso (*Jovens* / *Adultos* no caso do Crisma), época/mês pretendido, nome, contacto (telefone e/ou email) e dúvida ou nota breve.
3. **Inscrição na Catequese / 1.ª Comunhão (`catequese`):**
   - Campos: ano/etapa (1.º ao 10.º ano / 1.ª Comunhão), primeiro nome fictício de demonstração *(lembrete explícito para não introduzir dados reais de menores na maquete)*, nome do encarregado de educação, contacto, preferência de horário e caixa obrigatória de conhecimento RGPD.
4. **Pedido de Certidão (`certidao`) *(proposta a confirmar)*:**
   - Campos: tipo (*Batismo*, *Crisma* ou *Matrimónio*), nome de quem consta no registo, data ou ano aproximado, finalidade (por exemplo, casamento ou ser padrinho/madrinha), nome de quem pede e contacto.
   - Nota visível: *«O Cartório confirma onde está o registo e como levantar a certidão.»*
5. **Acolhimento Pastoral (`acolhimento`) e Contacto com Movimentos (`movimento`):**
   - Permite contactar um movimento específico a partir do diretório vivo (pré-selecionando `movimentoId`, encaminhado via Cartório) ou deixar um pedido simples de contacto pastoral sem descrever situações sensíveis por escrito.

- **Ao submeter:** gera código `PED-AAAA-NNN`, guarda no estado partilhado, gera o email correspondente através do motor de reencaminhamento (`reencaminharPedido`), anuncia confirmação acessível (`aria-live="polite"`), apresenta o **Cartão de Pré-visualização do Email Reencaminhado** (destinatário, assunto, prioridade, modo RGPD ativo, corpo exato e botão «Copiar email») e mostra o atalho imediato **«Ver este pedido no Painel do Cartório →»** (`../../cartorio/index.html?de=<propostaId>#pedido=<ID>`).
- **Urgências pastorais (falecimento e Unção dos Doentes) *(proposta a confirmar)*:**
  - **Falecimentos/funerais e pedidos de Unção dos Doentes não passam por formulário online:** ninguém nesta situação deve ficar à espera de resposta a um pedido escrito (funerais e pedidos de Unção são registados internamente pelo Cartório via telefone/balcão; `registarPedido` rejeita `tipo: 'uncao'` com `origem: 'site'`).
  - Todas as maquetes mostram um bloco sempre fácil de encontrar, com o telefone do Cartório (`+351 21 466 1819`), o seu horário e um contacto para fora de horas.
  - Enquanto a paróquia não indicar esse contacto, a maquete mostra *«Contacto a indicar pela paróquia»*. Não se inventa nenhum número.
- **«Precisa de nós?»: porta de acolhimento *(proposta a confirmar)*:**
  - Três entradas em linguagem simples: *«Estou de luto»*, *«Preciso de ajuda»* e *«Quero aproximar-me da Igreja»*.
  - Cada uma tem uma mensagem breve e um contacto direto. A ajuda liga também à Conferência Vicentina, ao Mar Solidário e ao Centro Social Paroquial (`cspspsje.pt`).
  - Não obriga a descrever a situação por escrito, evitando recolher dados sensíveis desnecessariamente.

### 6.3 Reencaminhamento Inteligente para Email e Modos RGPD (`ROTAS_REENCAMINHAMENTO` e `shared/transporte.js`)
Para responder diretamente ao pedido do Cartório (*«Os forms a irem diretos para os emails»*) sem comprometer a proteção de dados sensíveis (RGPD art. 9.º), o motor calcula automaticamente o destino, o assunto padronizado, a prioridade e o corpo do email de cada pedido:

#### Matriz de Reencaminhamento por Tipo e Origem
| Tipo de pedido | Origem habitual | Destinatário principal (`para`) | CC | Prioridade | Assunto padronizado |
|---|---|---|---|---|---|
| **Marcação de Missa (`missa`)** | Site / Telefone / Balcão | `cartorio@paroquiaspedroesjoao.pt` | — | Normal | `[Missa] PED-AAAA-NNN` |
| **Batismo (`batizado`)** | Site / Telefone / Balcão | `cartorio@paroquiaspedroesjoao.pt` | — | Normal | `[Batizado] PED-AAAA-NNN` |
| **Matrimónio (`casamento`)** | Site / Telefone / Balcão | `cartorio@paroquiaspedroesjoao.pt` | — | Normal | `[Casamento] PED-AAAA-NNN` |
| **Crisma — Jovens e Adultos (`crisma`)** | Site / Telefone / Balcão | `cartorio@paroquiaspedroesjoao.pt` | — *(coordenação a confirmar)* | Normal | `[Crisma] PED-AAAA-NNN` |
| **Catequese / 1.ª Comunhão (`catequese`)** | Site / Telefone / Balcão | `cartorio@paroquiaspedroesjoao.pt` | — *(email próprio da Catequese a confirmar)* | Normal | `[Catequese] PED-AAAA-NNN` |
| **Pedido de Certidão (`certidao`)** | Site / Telefone / Balcão | `cartorio@paroquiaspedroesjoao.pt` | — | Normal | `[Certidão] PED-AAAA-NNN` |
| **Unção dos Doentes (`uncao`)** | Telefone / Balcão *(registo interno; sem formulário no site)* | `cartorio@paroquiaspedroesjoao.pt` | `geral@paroquiaspedroesjoao.pt` *(quando urgente)* | **Alta / Urgente** *(se assinalado urgente)* ou Normal | `[URGENTE · Unção dos Doentes] PED-AAAA-NNN` ou `[Unção dos Doentes] PED-AAAA-NNN` |
| **Funeral (`funeral`)** | Telefone / Balcão *(registo interno)* | `cartorio@paroquiaspedroesjoao.pt` | `geral@paroquiaspedroesjoao.pt` | **Alta / Urgente** | `[URGENTE · Funeral] PED-AAAA-NNN` |
| **Acolhimento / Contacto Geral (`acolhimento`)** | Site / Telefone / Balcão | `geral@paroquiaspedroesjoao.pt` | — | Normal | `[Acolhimento] PED-AAAA-NNN` |
| **Contacto com Movimento (`movimento`)** | Site / Telefone / Balcão | `cartorio@paroquiaspedroesjoao.pt` *(o Cartório encaminha para o movimento, incluindo Agrupamento 1246 — decisão do David de 2026-12-23)* | — *(se um movimento tiver email próprio configurado no painel, segue com CC para o Cartório)* | Normal | `[Movimento: <Nome>] PED-AAAA-NNN` |

#### Dois Modos Configuráveis de Email RGPD (`MODOS_EMAIL`)
A equipa pastoral pode experimentar e comparar os dois modos diretamente no Painel do Cartório (alteração reservada ao papel **Pároco / Coordenação**):

1. **`resumo_estruturado` — Resumo estruturado seguro *(pedido do Cartório; modo ativo por defeito na demo)*:**
   - Envia um corpo de email limpo e padronizado com os campos mínimos necessários para o Cartório ou movimento responder rapidamente: código `PED-AAAA-NNN`, tipo/subtipo, origem, data/hora ou época pretendida, nome de contacto, meio de contacto e resumo breve (sempre sem anexos de documentos nem dados clínicos).
   - Define `Reply-To` (`responderA`) quando o paroquiano indica um endereço de email válido.
   - Inclui nota explícita de RGPD Art. 9.º no rodapé (confidencialidade, proibição de reencaminhamento indevido e prazo de eliminação a definir) e ligação direta ao pedido no Painel (`#pedido=PED-AAAA-NNN`).
2. **`aviso_minimo` — Aviso mínimo sem dados pessoais *(máxima proteção RGPD art. 9.º)*:**
   - Envia apenas uma notificação breve contendo o código `PED-AAAA-NNN`, o tipo de pedido, a origem, o indicador de prioridade e a ligação direta ao Painel do Cartório autenticado.
   - **Garantia estrita:** o corpo do email **nunca** inclui nome, telefone, email, `Reply-To` pessoal, intenção de Missa nem quaisquer pormenores introduzidos pelo paroquiano — os dados só são consultados dentro do Painel autenticado.

#### Camada de Transporte Intercambiável (`shared/transporte.js`)
- **Modo `demo` (ativo em GitHub Pages):** valida o campo *honeypot* anti-spam (`website` — rejeitando silenciosamente submissões automatizadas sem alterar o estado), persiste o pedido via `armazem`, gera o email exato com `reencaminharPedido`, guarda o registo no histórico `emailsSimulados` (até 30 entradas recentes) e devolve `{ pedido, email, entregueVia: 'demo' }`. Nenhum email real é enviado.
- **Contrato `producao`:** envia `POST JSON` (`{ pedido, reencaminhamento }`) para um endpoint serverless/Apps Script configurável (`endpoint`), com `Accept: application/json`, sem nunca expor chaves API nem credenciais SMTP no navegador. A arquitetura detalhada de passagem a produção fica documentada em `docs/arquitetura-producao-reencaminhamento.md`.

### 6.4 Painel da Equipa do Cartório (Demo) e Papéis *(decisão nossa sobre papéis e edição estruturada)*
*Construído em `cartorio/`, como página própria comum às quatro maquetes e sincronizada em tempo real com `index.html` e `propostas/*`. Preserva o parâmetro `?de=<propostaId>` para regressar de imediato à maquete de origem e abre diretamente qualquer pedido via `#pedido=PED-AAAA-NNN`.*

- **Seletor de papel simulado em 1 clique** (com aviso claro de que na produção existirá autenticação real):
  - **Secretariado do Cartório:** gestão de todos os pedidos (filtrar, alterar estados, registar notas internas assinadas como *Cartório Paroquial*, simular resposta ao paroquiano) e edição de avisos, horários e movimentos.
  - **Pároco / Coordenação:** acesso completo a tudo acima + assinatura de notas como *Pároco / Coordenação* + controlo exclusivo de **publicar/atualizar o Boletim Pastoral da semana** e de **alterar o modo de privacidade do reencaminhamento de emails** (`resumo_estruturado` vs. `aviso_minimo`). Quando em modo *Secretariado*, estes controlos mostram aviso claro com botão de 1 clique para alternar de papel e testar de imediato, garantindo que nenhum revisor fica bloqueado.
    - **Notas reservadas *(proposta a confirmar)*:** o pároco pode marcar uma nota como reservada, e o Secretariado vê apenas que ela existe.
    - **Delegação da publicação *(proposta a confirmar)*:** quando está ausente, o pároco autoriza o Secretariado a publicar o Boletim até uma data à escolha. A autorização termina sozinha nessa data.
- **Separador 1 — Caixa de Pedidos:**
  - Contadores por estado (*Novo*, *Em análise*, *Confirmado*, *Concluído*).
  - 7 pedidos fictícios pré-carregados `(Exemplo)` cobrindo Missas, Batizado, Casamento, Catequese, uma certidão e um funeral registado por telefone, mais suporte completo na lista, filtros, registo e ficha para **Crisma (`crisma`)**, **Unção dos Doentes (`uncao`)**, **Acolhimento (`acolhimento`)** e **Movimentos (`movimento`)**.
  - **«Registar pedido recebido»:** o Cartório introduz os pedidos feitos por telefone ou ao balcão, incluindo funerais e pedidos de Unção dos Doentes, para existir uma só lista. Cada pedido mostra a origem (*Site*, *Telefone* ou *Balcão*).
  - **Funerais e pedidos urgentes de Unção dos Doentes no topo da lista**, assinalados como urgentes por texto e ícone, e não só pela cor.
  - **Responsável:** cada pedido pode ser atribuído a uma pessoa da equipa (nomes `(Exemplo)`), com filtro *«Os meus pedidos»*.
  - **Pedidos novos e parados:** contador de pedidos novos sempre visível e destaque para os que estão há mais de 3 dias úteis sem resposta *(prazo a confirmar)*. A maquete simula o email de aviso ao Cartório, sem o enviar.
  - Filtros por tipo e estado, painel de detalhe (incluindo pré-visualização do email reencaminhado gerado para aquele pedido), transição de estados, registo de notas internas e simulação de envio de resposta com histórico datado.
- **Separador 2 — Intenções por Missa:**
  - Escolhe-se o dia e a Missa, e aparece a lista das intenções **confirmadas**, pronta a imprimir para o celebrante através de `cartorio/print.css`.
  - A folha impressa traz só a intenção e o tipo. Não inclui contactos nem observações internas.
- **Separador 3 — Gestão de Conteúdos sem Código (Demo):**
  - **Aviso de destaque no topo do site** (ligar/desligar + texto).
  - **Edição estruturada de horários em tempo real:** alterar horários de Missa de um dia da semana, desligar a Missa da Capela do Livramento num domingo em que não haja (*«Pode haver Missa na Capela… Desligue se não houver»*), editar horário de atendimento do Cartório e criar **horários especiais** por data (Natal, Páscoa, feriados e dias santos) — recalculando automaticamente a tabela pública, o indicador **«Próxima Missa»**, o estado **«Cartório aberto/fechado»** e os horários disponíveis no formulário de Marcação de Missa em `index.html` e nas 4 propostas!
  - **Boletim Pastoral da semana** (título, resumo/reflexão e avisos).
  - **Movimentos** (editar resumo de um movimento existente ou adicionar um novo movimento de teste).
  - **Reencaminhamento de emails (novo acordeão):** seletor de modo RGPD (`resumo_estruturado` vs. `aviso_minimo`, reservado ao papel *Pároco / Coordenação*), consulta da tabela de destinos por tipo/movimento e registo dos **últimos emails reencaminhados (demo)**.
  - Botão **«Repor demonstração original»** sempre acessível.

---

## 7. As 6 Entregas em GitHub Pages (`index.html`, `cartorio/` e 4 Propostas)

### 7.0 Página-Índice de Validação (`index.html`)
Pensada para abrir diretamente na reunião do Conselho Pastoral e da Equipa da Visita Pastoral:
1. Boas-vindas com logótipo oficial e objetivo da sessão.
2. **5 cartões comparativos das maquetes** ligados ao motor real (exibindo ao vivo Próxima Missa, horários do dia e estado do Cartório, personalidade, ponto forte, pré-visualização rápida e botão principal **«Abrir maquete completa (end-to-end) →»**).
3. **Roteiro de teste em 3 minutos** (explorar Sacramentos e horários → enviar um pedido fictício com pré-visualização de email reencaminhado → abrir o Cartório diretamente nesse pedido e testar a edição sem código).
4. **Quadro Comparativo de Alojamento, Reencaminhamento de Email e Manutenção sem Código (para a fase seguinte):**
   - *Opção 1 — Site moderno estático + Painel de edição visual gratuito (ex.: Cloudflare/Netlify + Pages CMS/Decap) + Endpoint leve de reencaminhamento/Folha do Cartório:* ~0 €/ano além do domínio já existente; preserva 100% do modo cinemático, velocidade e acessibilidade.
   - *Opção 2 — Google Workspace para Instituições sem Fins Lucrativos (Google Sites/Estático + Forms + Sheets + Apps Script):* 0 €, ambiente familiar para voluntários; modo cinemático mais limitado caso se use Google Sites.
   - *Opção 3 — WordPress gerido:* boa autonomia editorial, mas implica custo recorrente de alojamento e manutenção contínua de segurança/plugins.
5. **5 perguntas simples de apoio à decisão** para facilitar a votação final do grupo.

### 7.1 As 5 Maquetes Completas (`propostas/...`)
Todas incluem uma barra superior discreta de pré-visualização (*Voltar ao Índice · Saltar entre Propostas 1–5 · Abrir Painel do Cartório · Pausar movimento · Texto maior*) ligada a `shared/conforto.js` e `shared/site-publico.js`.

Todas mostram também a mesma informação essencial e o mesmo motor interativo, para a comparação ser justa:
- rodapé comum com Missas, Lausperene, Cartório, contactos e donativos MBWAY;
- aviso de destaque e horários especiais ao vivo, quando existirem;
- guia completo dos 6 Sacramentos (+ nota vocacional sobre a Ordem), centro de pedidos com reencaminhamento estruturado para email e pré-visualização transparente;
- bloco de urgências pastorais e porta de acolhimento **«Precisa de nós?»**, com a mesma informação e o desenho próprio de cada maquete. Na Maquete 3, o acolhimento surge logo abaixo das 4 portas (já aplicado no esboço, com textos a rever com o pároco).

1. **Maquete 1 — «Luz e Presença» (`propostas/luz-e-presenca/index.html`)** — *Cinemática & Contemplativa*
   - Palco editorial em atos alternados (azul paroquial profundo `#1D4362` com textura luminosa de azulejos ↔ esmalte branco AAA `#FAF8F4`). Barra de progresso de leitura no topo, revelações suaves ao deslizar (`animation-timeline: view()`), destaque contemplativo para o Lausperene e transições suaves.
2. **Maquete 2 — «Casa Comum» (`propostas/casa-comum/index.html`)** — *Editorial Luminosa & Acessibilidade em 1.º Lugar*
   - Superfície clara em esmalte/calcário quente com apontamentos de azul oficial e ouro, abrindo de imediato com o painel prático **«Hoje na Paróquia»** (Próxima Missa + Lausperene + estado do Cartório agora), tipografia generosa de base, cartões amplos e ritmo sereno pensado especialmente para leitura imediata por todas as idades.
3. **Maquete 3 — «Caminho e Comunidade» (`propostas/caminho-e-comunidade/index.html`)** — *Orientada a Ações & Movimentos*
   - Layout modular minimalista estilo *bento* organizado por 4 portas de intenção logo no ecrã inicial (*Ir à Missa e Adoração*, *Sacramentos e Pedidos*, *Descobrir Movimentos*, *Ler o Boletim*), dando máximo destaque visual e interativo ao diretório de movimentos e ao assistente guiado de pedidos.
4. **Maquete 4 — «Traço Paroquial» (`propostas/traco-paroquial/index.html`)** — *Arquitetónica & Minimalista de Revista*
   - Inspirada diretamente na geometria do logótipo da igreja e nas grelhas retangulares dos azulejos: linhas estruturais finas (`1px` cor junta de azulejo), contraste editorial entre títulos serif modernos e corpo sans-serif limpo, composições assimétricas com muito respiro branco, linha temporal elegante de horários (com destaque à Capela do Livramento) e foco no Boletim Pastoral.
5. **Maquete 5 — «Painel de Azulejos» (`propostas/painel-de-azulejos/index.html`)** — *Interativa & Telemóvel em 1.º Lugar* (pedida pelo David a 2026-12-23)
   - **Ideia:** o site é a parede. Uma figura grande, pintada em nove azulejos, muda com o tempo litúrgico (coroa do Advento com as velas já acesas, presépio, barca, cruz, ramos, círio, pomba) e leva uma fita de missal com a cor do dia. Nas grandes festas dá lugar a uma pintura própria: concha do Batismo (São João), chaves e rede (São Pedro), estrela e lírio (solenidades e festas de Nossa Senhora e Mãe da Igreja; a 1 de janeiro fica o presépio), cálice e hóstia (Corpo de Deus) e velas acesas (1 e 2 de novembro). À volta, um azulejo por tema: Missas, Leituras, Santos, Vela, Calendário, Notícias, Ajudar, Pedidos, Grupos e «Precisa de nós?».
   - **Dois níveis:** *virar* (o verso, em barro, responde ao essencial) e *mergulhar* (a sala do tema, com os blocos partilhados). O endereço guarda onde a pessoa está, por isso o botão «voltar» do telemóvel fecha o verso ou a sala em vez de sair.
   - **Centro na vida litúrgica, não nos movimentos:** leituras, santo, calendário e oração em primeiro plano; os movimentos aparecem pelos encontros na agenda e no azulejo «Grupos».
   - **Roda do ano:** 52 ou 53 semanas em anel, a girar com o dedo, com barra e botões equivalentes para teclado; «Ver o painel neste dia» mostra a parede noutra data.
   - **Vela:** fica acesa até à meia-noite só naquele telemóvel; nada é enviado e a intenção escolhida não é guardada.
   - **Leituras:** referências, resumo por palavras próprias e uma pergunta; os textos completos abrem na página oficial (direitos de autor). Estão carregados todos os dias até 30 de junho de 2027 e, daí até ao fim do ano litúrgico (27 de novembro), os domingos e grandes dias. Dias sem leituras carregadas dizem-no e dão a ligação. Para mostrar os textos completos é preciso autorização escrita do Secretariado Nacional de Liturgia (pedido em `docs/pedido-autorizacao-leituras.md`).
   - **Perguntas frequentes** (pedidas pelo David a 2026-12-31): um friso azul fecha a parede de lado a lado e abre uma sala com dez perguntas; cada resposta abre ao toque e leva ao horário, ao pedido, ao telefone ou ao mapa. Só diz o que está confirmado; o resto fica «a confirmar com a paróquia». Um 11.º azulejo quadrado foi posto de lado, porque deixava um buraco no desenho da parede.
   - **«Por fazer»** (pedido pelo David a 2026-12-31): no rodapé, uma lista fechada com o que falta confirmar e quem pode responder. É para a fase de maquete: não se imprime e sai quando o site for oficial.
   - **Como chegar** (nas 5 propostas): a morada da igreja e a da Capela, nos horários, com um botão que abre o caminho no Google Maps. O mapa embutido foi posto de lado, porque enviava dados de quem visita para a Google e obrigava a pedir consentimento.
   - **Ouvir as leituras** (pedido pelo David a 2026-12-24): um botão lê em voz alta o dia, as leituras ditas por extenso («Evangelho segundo São Lucas, capítulo 1…»), o resumo e a pergunta. Tem pausa, parar e «Mais devagar», realça a frase que está a ser lida e os botões acompanham a página. A voz é a do aparelho, de preferência em português de Portugal; sem voz portuguesa, a página avisa em vez de ler com sotaque estrangeiro. Nada começa sozinho, e cala-se ao mudar de dia ou sair da sala. Para quem prefere uma voz humana, há uma ligação à oração em áudio desse dia no Passo a Rezar, até uma semana à frente. Alternativas postas de lado: gravar áudio (alguém teria de o fazer todos os dias) e um serviço de voz na Internet (pago, e o texto sairia do aparelho).
   - **Sem promessas falsas:** no Tríduo Pascal não se mostra o horário da semana; notícias, encontros e formas de ajudar levam `(Exemplo)` ou nota equivalente.

---

## 8. Verificação e Qualidade Automatizada

- **Validação HTML:** `html-validate` nas 7 páginas (`index.html`, `cartorio/index.html` e as 5 propostas em `propostas/*/index.html`).
- **Testes unitários (`node --test`):** formatos flexíveis de hora em `lerHora` (`10:00`, `10h`, `09:30`), cálculo da Próxima Missa (incluindo 1.º sábado do mês e salto de dias especiais sem Missa), estado do Cartório (incluindo dias especiais com `cartorioFechado`), horários disponíveis por dia/local na Marcação de Missas, criação/transição de pedidos (incluindo Sacramentos, validação obrigatória de consentimento RGPD no site, bloqueio *honeypot* e Unção urgente no topo junto aos funerais), reencaminhamento de emails (`resumo_estruturado` vs. `aviso_minimo` sem dados pessoais no corpo), transporte (`demo` e contrato HTTP `producao`), migração automática `versao: 1 → 2`, permissões dos papéis do Cartório e edição estruturada + reposição no CMS demo. Incluem ainda: pedidos sem resposta fora do prazo, lista de intenções só com pedidos confirmados e sem contactos, notas reservadas e fim automático da delegação.
- **Testes automatizados de interface e acessibilidade (Playwright + `@axe-core/playwright`):**
  - Desktop (`1440×900`) e telemóvel (`390×844`) nas 7 páginas (`index.html`, `cartorio/index.html` e as 5 propostas), incluindo verificação com **«Texto maior (A+)»** ativo.
  - Zero violações WCAG 2.1 AA, zero erros de consola/HTTP, zero overflow horizontal, verificação real de «Pausar movimento» (`#btn-movimento`) e «Texto maior» (`#btn-texto`) sincronizados entre páginas.
  - **Fluxos E2E ponta a ponta:** (1) guia do Batismo → validação RGPD → submissão e pré-visualização do email para `cartorio@paroquiaspedroesjoao.pt` → abertura direta `#pedido=ID` no Cartório; (2) alternar para `aviso_minimo` como Pároco → confirmar ausência de nome/contacto no email gerado; (3) marcar Missa → confirmar e imprimir Folha de Intenções sem contactos → criar Horário Especial que apaga essa Missa e validar alerta; (4) editar aviso, Boletim, movimento e conforto no Cartório e confirmar sincronização imediata nas propostas.
- **GitHub Actions:** validação automática (`html-validate`, `node --test` e Playwright + `axe-core`) em cada push/PR + publicação automática em GitHub Pages.

---

## 9. O que Fica ao Critério do Construtor

- Escolha final das famílias tipográficas (priorizando legibilidade, leveza e carregamento rápido).
- Curvas exatas de transição/animação, breakpoints responsivos e organização interna das folhas CSS de cada maquete.
- Redação detalhada dos 7 pedidos fictícios `(Exemplo)`, das 3 edições de demonstração do Boletim Pastoral e dos textos base dos 4 movimentos etiquetados como «Exemplo a confirmar».
- Estrutura fina dos testes Playwright e da GitHub Action de validação e deploy.

---

## 10. Por Confirmar com o Pároco e o Cartório

As maquetes podem avançar sem estas respostas, usando textos de exemplo assinalados. O site final não.

**Com o pároco**
- [ ] Contacto para urgências pastorais fora do horário do Cartório, e quem atende.
- [ ] Horário das confissões, que não consta do cartaz.
- [ ] Horários especiais do Natal, do Tríduo Pascal e da Páscoa.
- [ ] Quem acolhe os contactos de *«Estou de luto»*, *«Preciso de ajuda»* e *«Quero aproximar-me da Igreja»*.
- [ ] Quem pode publicar o Boletim na sua ausência.
- [ ] Quem pode ver cada tipo de pedido e durante quanto tempo se guardam os dados (RGPD art. 9.º).
- [ ] Modo de reencaminhamento de emails preferido para produção (*Resumo estruturado seguro* vs. *Aviso mínimo sem dados no email*).

**Com o Cartório**
- [ ] Em que domingos há Missa na Capela do Livramento (de 15 em 15 dias, a partir de que data).
- [ ] Que certidões se pedem mais e que dados são necessários para as encontrar.
- [ ] Como se tratam hoje os pedidos de funeral, do primeiro contacto à celebração.
- [ ] Prazo razoável para responder a um pedido.
- [ ] Que informação deve ter a folha de intenções entregue ao celebrante.
- [ ] Antecedência recomendada, documentos e percursos exatos a divulgar no guia de cada sacramento (Batismo, 1.ª Comunhão/Catequese, Crisma jovens/adultos, Unção dos Doentes e Matrimónio).
- [ ] Endereços de email oficiais dos movimentos e núcleos (caso algum movimento passe a receber contactos diretos em vez de encaminhamento via `cartorio@paroquiaspedroesjoao.pt`).
