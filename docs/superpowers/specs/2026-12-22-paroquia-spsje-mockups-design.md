# Desenho do Projeto — Estudo de Maquetes para o Site da Paróquia de São Pedro e São João do Estoril

**Data:** 2026-12-22  
**Autor:** Estudo co-desenhado com David Gonçalves  
**Estado:** Aprovado pelo David a 2026-12-22, incluindo as melhorias do Cartório e do pároco. As escolhas marcadas *(proposta a confirmar)* esperam a resposta do pároco e do Cartório (secção 10).  
**Repositório-alvo:** `davgonca/paroquia-spsje-mockups` (novo repositório público dedicado com GitHub Pages, `noindex, nofollow` e zero dados pessoais reais)

---

## 1. Intenção e «Porquê»

A **Paróquia de São Pedro e São João do Estoril** (Patriarcado de Lisboa · Vigararia de Cascais · Pároco: Padre Paulo Jorge Ferregatão Neves Figueira) não dispõe atualmente de website próprio ativo. A informação online encontra-se dispersa pela página de Facebook (`@spedrosjoao`), por diretórios externos com horários desatualizados e pelo site independente do Centro Social Paroquial (`cspspsje.pt`), embora o domínio `paroquiaspedroesjoao.pt` já exista para os emails institucionais.

O **Conselho Pastoral** e a **Equipa da Visita Pastoral do Bispo** — composta por representantes de todos os movimentos da paróquia, de gerações muito diversas — precisam de validar e escolher **uma direção visual e funcional** para o futuro site permanente da paróquia.

Este projeto entrega um **portal de estudo e pré-visualização interativa em GitHub Pages** com **4 maquetes completas e distintas**, construídas sobre o mesmo motor interativo de demonstração, para que a equipa possa testar em telemóvel e computador:
- um visual moderno, minimalista e cinemático ancorado na identidade real da igreja (os seus murais contemporâneos de azulejos interiores e o logótipo arquitetónico oficial);
- acessibilidade genuína para todas as idades, incluindo paroquianos seniores;
- os fluxos reais de pedidos ao Cartório (tanto para paroquianos como para a equipa de gestão);
- e uma demonstração prática de atualização de conteúdos sem necessidade de programar, acompanhada de um guia comparativo de alojamento futuro.

---

## 2. Objetivos, Não-Objetivos e Anti-Objetivos

### Objetivos
1. **Comparação real entre 4 direções distintas:** disponibilizar 4 maquetes com estruturas, ritmos visuais e hierarquias genuinamente diferentes (não meras variações de cor), a partir de uma página-índice de revisão em GitHub Pages.
2. **Autenticidade local imediata:** usar o logótipo oficial vetorizado (`@spedrosjoao`), a paleta real da igreja (azul paroquial `#1D4362`, azulejos interiores em azul-cobalto, ouro/mel e esmalte branco, madeira quente do altar), os horários oficiais confirmados no cartaz paroquial (Missas, Capela de N.ª Sr.ª do Livramento, Lausperene, Cartório e Donativos MBWAY) e os movimentos reais da paróquia.
3. **Conciliar modo cinemático com acessibilidade intergeracional:** combinar transições suaves e ritmo contemplativo com contraste WCAG 2.1 AA/AAA, botão persistente **«Pausar movimento»** (WCAG 2.2.2) e controlo **«Texto maior»** (`A / A+`).
4. **Testar ponta a ponta os pedidos ao Cartório e o respetivo Painel (modo demo):** permitir submeter os 3 pedidos prioritários (**Marcação de Missas**, **Pedido de Informação para Sacramentos (Batizados e Casamentos)** e **Inscrição na Catequese**) e o **Pedido de Certidão**, e gerir esses pedidos imediatamente no **Painel do Cartório**.
5. **Demonstrar manutenção sem código e apoiar a futura decisão de alojamento:** oferecer um separador de **«Gestão de Conteúdos sem Código (Demo)»** que atualiza em tempo real avisos, boletim, horários e movimentos em todas as maquetes, mais um quadro comparativo claro das opções futuras de alojamento.
6. **Acolher e responder ao que é urgente:** mostrar em todas as maquetes um contacto para urgências pastorais e uma porta de entrada para quem está de luto, precisa de ajuda ou quer aproximar-se da Igreja.

### Não-Objetivos (fora desta fase)
- Não é o site final de produção: não inclui servidor, base de dados remota, envio real de emails nem autenticação real.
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
  - Os ativos visuais originais (em WebP com `srcset` responsivo) focam-se exclusivamente em: (1) **murais contemporâneos de azulejos em azul-cobalto, ouro/mel e luz natural** inspirados diretamente nas fotografias do interior real, sem pessoas; (2) **texturas arquitetónicas de esmalte branco, madeira de nogueira e luz litúrgica**; e (3) **vetorização SVG fiel do logótipo oficial** traçada diretamente a partir do cartaz fornecido. Ficam ainda espaços limpos preparados para substituir facilmente por fotografias oficiais reais (sem rostos ou com consentimento) na fase de produção.
- **Faixa de demonstração transparente:** indicação clara em todas as páginas de que se trata de maquetes de validação e de que nenhum pedido é enviado para o Cartório real.
- **Dados sensíveis na fase de produção *(proposta a confirmar)*:** pedidos de sacramentos e intenções de Missa revelam convicções religiosas, que são uma categoria especial de dados no RGPD (art. 9.º), e a unção dos doentes envolve dados de saúde. Antes de o site receber pedidos reais, a paróquia define por escrito:
  - quem vê cada tipo de pedido, incluindo os dados de menores da Catequese;
  - durante quanto tempo se guardam os pedidos e quem os apaga;
  - o texto de informação e de consentimento, validado com o Patriarcado.

### Arquitetura de Navegação Interna de Cada Maquete *(decisão nossa)*
Para conciliar o ritmo cinemático em scroll (Maquete 1) com máxima simplicidade para paroquianos seniores e conforto em telemóvel (`390×844`):
- Cada maquete (`propostas/<slug>/index.html`) tem **duas vistas principais** alternadas com `document.startViewTransition` (progressivo) e gestão acessível de foco no `<h1>` ativo:
  1. **Vista «Site Público»** (por defeito): página fluida e contínua organizada em 5 secções navegáveis pelo menu superior (*Início*, *Horários e Lausperene*, *Movimentos e Pastorais*, *Boletim Pastoral*, *Pedidos ao Cartório*), com filtros interativos e separadores de formulários sem sair da página. Permite que paroquianos mais velhos percorram tudo em scroll natural ou saltem diretamente pelo menu, e dá fôlego real às revelações suaves em scroll (`animation-timeline: scroll()/view()`).
  2. **Vista «Painel do Cartório (Demo)»**: ecrã dedicado de gestão (com o seu próprio `<h1>` exclusivo enquanto visível, ocultando a vista pública via `hidden` para manter sempre um único `<h1>` visível e evitar páginas móveis intermináveis). Inclui um botão permanente **«Ver alterações no Site Público»** que regressa imediatamente à vista pública com transição suave.

### Acessibilidade Intergeracional (WCAG 2.1 AA mínimo; AAA no texto corrido)
- **Contraste:** `>= 4.5:1` em todo o texto normal (`>= 7:1` no corpo principal) e `>= 3:1` em ícones, controlos e bordas de foco.
- **Controlos persistentes de conforto em todas as páginas *(decisão nossa)*:**
  - **«Pausar movimento» / «Retomar movimento»** (WCAG 2.2.2) — desativa todas as animações, revelações de scroll e transições de vista, respeitando automaticamente `prefers-reduced-motion: reduce`.
  - **«Texto maior» (`A / A+`)** — aumenta a escala tipográfica base (`100%` → `118%`) sem quebrar layouts nem provocar scroll horizontal.
  - Preferências sincronizadas em `localStorage` entre o índice e as 4 maquetes.
- **Semântica e teclado:** ligação «Saltar para o conteúdo», foco visível de alto contraste (`:focus-visible`), alvos tácteis `>= 44×44px` nos controlos principais, navegação por setas/Home/End nos separadores (`role="tab"`), anúncios `aria-live="polite"` para confirmações e folha de impressão `print.css` limpa.

### Stack de Front-End e Segurança
- **HTML5 semântico + CSS moderno + ES Modules JS puro** (sem frameworks pesados nem passo de compilação obrigatório), seguindo o padrão comprovado de desempenho e simplicidade do `agr1246-site-mockups`.
- **CSP limpa:** zero scripts inline e zero atributos `style="..."` em HTML.
- **Idioma:** Português de Portugal (`lang="pt-PT"`) em 100% da interface e dos dados.
- **Estado de demonstração resiliente:** `localStorage` com chave versionada (`paroquia_spsje_demo_v1`), fallback automático em memória se o navegador bloquear armazenamento, e botão **«Repor dados de demonstração»**.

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
   - **Igreja Paroquial:** Praceta Padre João Soares Cabeçadas, 60, 2765-486 Estoril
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
     - Domingo `10h30` *(de 15 em 15 dias)*. Em vez de adivinhar uma data-âncora arbitrária, o cálculo automático da **«Próxima Missa»** usa o horário semanal determinístico da Igreja Paroquial e apresenta a Capela do Livramento em destaque dedicado com um interruptor editável no Painel do Cartório (**«Há Missa na Capela do Livramento este domingo — 10h30»**, ligado/desligado em 1 clique).
   - **Lausperene (Adoração ao Santíssimo):**
     - Segunda-feira: `10h00–13h00` e `17h00–18h45`
     - Terça, Quarta e Quinta-feira: `10h40–18h45`
     - Sexta-feira, Sábado e Domingo: `17h00–18h45`
   - **Cartório Paroquial:**
     - Segunda a Sexta-feira: `10h00–12h00` e `16h00–18h00` (o motor calcula se está *Aberto agora* ou qual a próxima abertura, respeitando alterações feitas no editor sem código).
   - **Horários especiais (Natal, Tríduo Pascal, Páscoa, feriados e dias santos):**
     - Cada data especial tem o seu próprio horário e **substitui** o horário semanal nesse dia: Missas, Lausperene e Cartório.
     - Aparecem em destaque no topo do site desde 15 dias antes *(proposta a confirmar)* e saem sozinhos depois da data.
     - Na maquete usam-se datas de exemplo, marcadas `(Exemplo)`, até a paróquia indicar as reais.

3. **Diretório de Movimentos e Pastorais (12 entradas + cartão CSPSPSJE):**
   - **Confirmados (8):**
     1. **Agrupamento 1246 — Escuteiros (CNE)** *(Juventude e Escutismo)*
     2. **FNA — Fraternidade de Nuno Álvares** *(Juventude e Escutismo / Adultos)*
     3. **Catequese Paroquial** *(Formação e Comunidade)*
     4. **Mar Solidário** *(Caridade e Ação Social)*
     5. **Conferência Vicentina** *(Caridade e Ação Social)*
     6. **Ministros da Palavra** *(Liturgia)*
     7. **Acólitos** *(Liturgia)*
     8. **Areias** *(Formação e Comunidade — nota «descrição a completar pelo núcleo»)*
   - **Exemplos típicos claramente marcados com etiqueta «Exemplo a confirmar» (4):**
     9. **Coro Paroquial** *(Liturgia)*
     10. **Grupo de Jovens** *(Juventude e Escutismo)*
     11. **Ministros Extraordinários da Comunhão** *(Liturgia)*
     12. **Pastoral Familiar** *(Formação e Comunidade)*
   - **Filtro por categoria** (*Todos*, *Liturgia*, *Caridade e Ação Social*, *Juventude e Escutismo*, *Formação e Comunidade*) + **pesquisa de texto livre**.

4. **Boletim Pastoral e Áreas Pastorais:**
   - Edição da semana legível diretamente no ecrã (sem obrigar a descarregar PDF), com título, reflexão breve de demonstração, avisos da semana, destaques das pastorais e botão **«Imprimir / Guardar PDF»**.
   - Arquivo navegável com 3 edições de demonstração + síntese das 4 grandes áreas pastorais articuladas com os movimentos.

---

## 6. Motor Funcional Partilhado (`shared/motor-paroquia.js`)

### 6.1 Pedidos dos Paroquianos (4 fluxos), Urgências e Acolhimento
1. **Marcação de Missa:**
   - Campos: **local** (*Igreja Paroquial* por defeito, ou *Capela de N.ª Sr.ª do Livramento — Domingo 10h30 quinzenal, sujeito a confirmação de calendário*) *(decisão nossa)*, tipo de intenção (*Sufrágio*, *Ação de graças*, *Intenção particular*), descrição da intenção, data pretendida, lista dinâmica de horários disponíveis para esse dia/local (calculada pelo motor a partir do horário ativo!), nome de quem pede, contacto (telefone ou email) e observações.
   - Nota visível: *«Pedido sujeito a confirmação pela equipa do Cartório.»*
2. **Pedido de Informação para Sacramentos (Batizado ou Casamento):**
   - Campos: escolha entre **Batizado** ou **Casamento** → exibe de imediato um resumo orientador (antecedência recomendada, documentos habituais e passos na paróquia, poupando contactos repetitivos ao Cartório), época/mês pretendido, nome, contacto e dúvida.
3. **Inscrição na Catequese:**
   - Campos: ano/etapa (1.º ao 10.º ano / Crisma), primeiro nome fictício de demonstração *(lembrete explícito para não introduzir dados reais de menores na maquete)*, nome do encarregado de educação, contacto, preferência de horário e caixa de conhecimento RGPD.
4. **Pedido de Certidão** *(proposta a confirmar)*:
   - Campos: tipo (*Batismo*, *Crisma* ou *Matrimónio*), nome de quem consta no registo, data ou ano aproximado, finalidade (por exemplo, casamento ou ser padrinho/madrinha), nome de quem pede e contacto.
   - Nota visível: *«O Cartório confirma onde está o registo e como levantar a certidão.»*

- **Ao submeter:** gera código `PED-2026-XXX`, guarda no estado partilhado, anuncia confirmação acessível (`aria-live`) e mostra atalho imediato **«Ver este pedido no Painel do Cartório →»**.
- **Urgências pastorais (falecimento e unção dos doentes)** *(proposta a confirmar)*:
  - **Não têm formulário:** ninguém nesta situação deve ficar à espera de resposta a um pedido escrito.
  - Todas as maquetes mostram um bloco sempre fácil de encontrar, com o telefone do Cartório, o seu horário e um contacto para fora de horas.
  - Enquanto a paróquia não indicar esse contacto, a maquete mostra *«Contacto a indicar pela paróquia»*. Não se inventa nenhum número.
- **«Precisa de nós?»: porta de acolhimento** *(proposta a confirmar)*:
  - Três entradas em linguagem simples: *«Estou de luto»*, *«Preciso de ajuda»* e *«Quero aproximar-me da Igreja»*.
  - Cada uma tem uma mensagem breve e um contacto direto. A ajuda liga também à Conferência Vicentina, ao Mar Solidário e ao Centro Social Paroquial.
  - Não pede que se descreva a situação por escrito, para não recolher dados sensíveis.

### 6.2 Painel da Equipa do Cartório (Demo) e Papéis *(decisão nossa sobre papéis e edição estruturada)*
*Construído em `cartorio/`, como página própria comum às quatro maquetes. Enquanto não existir o site público, a secção «Como aparece no site» mostra o efeito de cada alteração.*

- **Seletor de papel simulado em 1 clique** (com aviso claro de que na produção existirá autenticação real):
  - **Secretariado do Cartório:** gestão de todos os pedidos (filtrar, alterar estados, registar notas internas assinadas como *Cartório Paroquial*, simular resposta ao paroquiano) e à edição de avisos, horários e movimentos.
  - **Pároco / Coordenação:** acesso completo a tudo acima + assinatura de notas como *Pároco / Coordenação* + controlo exclusivo de **publicar/atualizar o Boletim Pastoral da semana** (quando em modo *Secretariado*, o formulário do Boletim aparece em modo «Rascunho — publicação reservada à Coordenação/Pároco» com botão de 1 clique para alternar de papel e testar de imediato, garantindo que nenhum revisor fica bloqueado).
    - **Notas reservadas** *(proposta a confirmar)*: o pároco pode marcar uma nota como reservada, e o Secretariado vê apenas que ela existe.
    - **Delegação da publicação** *(proposta a confirmar)*: quando está ausente, o pároco autoriza o Secretariado a publicar o Boletim até uma data à escolha. A autorização termina sozinha nessa data.
- **Separador 1 — Caixa de Pedidos:**
  - Contadores por estado (*Novo*, *Em análise*, *Confirmado*, *Concluído*).
  - 7 pedidos fictícios pré-carregados `(Exemplo)` cobrindo Missas, Batizado, Casamento, Catequese, uma certidão e um funeral registado por telefone.
  - **«Registar pedido recebido»:** o Cartório introduz os pedidos feitos por telefone ou ao balcão, incluindo funerais, para existir uma só lista. Cada pedido mostra a origem (*Site*, *Telefone* ou *Balcão*).
  - **Funerais no topo da lista**, assinalados como urgentes por texto e ícone, e não só pela cor.
  - **Responsável:** cada pedido pode ser atribuído a uma pessoa da equipa (nomes `(Exemplo)`), com filtro *«Os meus pedidos»*.
  - **Pedidos novos e parados:** contador de pedidos novos sempre visível e destaque para os que estão há mais de 3 dias úteis sem resposta *(prazo a confirmar)*. A maquete simula o email de aviso ao Cartório, sem o enviar.
  - Filtros por tipo e estado, painel de detalhe, transição de estados, registo de notas internas e simulação de envio de resposta com histórico datado.
- **Separador 2 — Intenções por Missa:**
  - Escolhe-se o dia e a Missa, e aparece a lista das intenções **confirmadas**, pronta a imprimir para o celebrante através de `print.css`.
  - A folha impressa traz só a intenção e o tipo. Não inclui contactos nem observações internas.
- **Separador 3 — Gestão de Conteúdos sem Código (Demo):**
  - **Aviso de destaque no topo do site** (ligar/desligar + texto).
  - **Edição estruturada de horários em tempo real:** alterar horários de Missa de um dia da semana, ligar/desligar o aviso *«Há Missa na Capela do Livramento este domingo (10h30)»*, editar horário de atendimento do Cartório e criar **horários especiais** por data (Natal, Páscoa, feriados e dias santos) — recalculando automaticamente a tabela pública, o indicador **«Próxima Missa»**, o estado **«Cartório aberto/fechado»** e os horários disponíveis no formulário de Marcação de Missa!
  - **Boletim Pastoral da semana** (título, resumo/reflexão e avisos).
  - **Movimentos** (editar resumo de um movimento existente ou adicionar um novo movimento de teste).
  - Botão **«Repor demonstração original»** sempre acessível.

---

## 7. As 5 Entregas em GitHub Pages

### 7.0 Página-Índice de Validação (`index.html`)
Pensada para abrir diretamente na reunião do Conselho Pastoral e da Equipa da Visita Pastoral:
1. Boas-vindas com logótipo oficial e objetivo da sessão.
2. **4 cartões comparativos das maquetes** (pré-visualização visual, personalidade, ponto forte e botão «Abrir maquete»).
3. **Roteiro de teste em 3 minutos** (explorar horários/movimentos → enviar um pedido fictício → abrir o Cartório e testar a edição sem código).
4. **Quadro Comparativo de Alojamento e Manutenção sem Código (para a fase seguinte):**
   - *Opção 1 — Site moderno estático + Painel de edição visual gratuito (ex.: Cloudflare/Netlify + Pages CMS/Decap) + Formulários/Folha do Cartório:* ~0 €/ano além do domínio já existente; preserva 100% do modo cinemático, velocidade e acessibilidade.
   - *Opção 2 — Google Workspace para Instituições sem Fins Lucrativos (Google Sites + Forms + Sheets + Apps Script):* 0 €, ambiente familiar para voluntários; modo cinemático mais limitado.
   - *Opção 3 — WordPress gerido:* boa autonomia editorial, mas implica custo recorrente de alojamento e manutenção contínua de segurança/plugins.
5. **5 perguntas simples de apoio à decisão** para facilitar a votação final do grupo.

### 7.1 As 4 Maquetes Completas (`propostas/...`)
Todas incluem uma barra superior discreta de pré-visualização (*Voltar ao Índice · Saltar entre Propostas 1–4 · Pausar movimento · Texto maior*) e acesso direto ao *Painel do Cartório (Demo)*.

Todas mostram também a mesma informação essencial, para a comparação ser justa:
- rodapé comum com Missas, Lausperene, Cartório, contactos e donativos (já aplicado no esboço);
- horários especiais em destaque, quando existirem;
- bloco de urgências pastorais e porta de acolhimento **«Precisa de nós?»**, com a mesma informação e o desenho próprio de cada maquete. Na Maquete 3, o acolhimento surge logo abaixo das 4 portas (já aplicado no esboço, com textos a rever com o pároco).

1. **Maquete 1 — «Luz e Presença» (`propostas/luz-e-presenca/index.html`)** — *Cinemática & Contemplativa*
   - Palco editorial em atos alternados (azul paroquial profundo `#1D4362` com textura luminosa de azulejos ↔ esmalte branco AAA `#FAF8F4`). Barra de progresso de leitura no topo, revelações suaves ao deslizar (`animation-timeline: view()`), destaque contemplativo para o Lausperene e transições suaves entre vistas.
2. **Maquete 2 — «Casa Comum» (`propostas/casa-comum/index.html`)** — *Editorial Luminosa & Acessibilidade em 1.º Lugar*
   - Superfície clara em esmalte/calcário quente com apontamentos de azul oficial e ouro, abrindo de imediato com o painel prático **«Hoje na Paróquia»** (Próxima Missa + Lausperene + estado do Cartório agora), tipografia generosa de base, cartões amplos e ritmo sereno pensado especialmente para leitura imediata por todas as idades.
3. **Maquete 3 — «Caminho e Comunidade» (`propostas/caminho-e-comunidade/index.html`)** — *Orientada a Ações & Movimentos*
   - Layout modular minimalista estilo *bento* organizado por 4 portas de intenção logo no ecrã inicial (*Ir à Missa e Adoração*, *Pedidos ao Cartório*, *Descobrir Movimentos*, *Ler o Boletim*), dando máximo destaque visual e interativo ao diretório de movimentos e ao assistente guiado de pedidos.
4. **Maquete 4 — «Traço Paroquial» (`propostas/traco-paroquial/index.html`)** — *Arquitetónica & Minimalista de Revista*
   - Inspirada diretamente na geometria do logótipo da igreja e nas grelhas retangulares dos azulejos: linhas estruturais finas (`1px` cor junta de azulejo), contraste editorial entre títulos serif modernos e corpo sans-serif limpo, composições assimétricas com muito respiro branco, linha temporal elegante de horários (com destaque à Capela do Livramento) e foco no Boletim Pastoral.

---

## 8. Verificação e Qualidade Automatizada

- **Validação HTML:** `html-validate` nas 5 páginas (`index.html` + 4 propostas).
- **Testes unitários (`node --test`):** cálculo da Próxima Missa (incluindo 1.º sábado do mês), estado do Cartório, horários disponíveis por dia/local na Marcação de Missas, criação/transição de pedidos, permissões dos papéis do Cartório e edição estruturada + reposição no CMS demo. Incluem ainda: horário especial a substituir o semanal (Próxima Missa, Cartório e horários do formulário), funerais no topo da lista, pedidos sem resposta fora do prazo, lista de intenções só com pedidos confirmados e sem contactos, notas reservadas e fim automático da delegação.
- **Testes automatizados de interface e acessibilidade (Playwright + `@axe-core/playwright`):**
  - Desktop (`1440×900`) e telemóvel (`390×844`) nas 5 páginas e nas vistas Site Público + Painel do Cartório.
  - Segundo fluxo completo: registar um funeral por telefone → atribuir responsável → confirmar; e confirmar uma Missa → imprimir a folha de intenções.
  - Zero violações WCAG 2.1 AA, zero erros de consola, zero overflow horizontal, verificação real de «Pausar movimento» e «Texto maior», e fluxo E2E completo (submeter pedido → gerir no Cartório → editar horário/aviso/boletim sem código → confirmar atualização imediata no Site Público).
- **GitHub Actions:** validação automática em cada push + publicação automática em GitHub Pages.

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
- [ ] Quem pode ver cada tipo de pedido e durante quanto tempo se guardam os dados.

**Com o Cartório**
- [ ] Que certidões se pedem mais e que dados são necessários para as encontrar.
- [ ] Como se tratam hoje os pedidos de funeral, do primeiro contacto à celebração.
- [ ] Prazo razoável para responder a um pedido.
- [ ] Que informação deve ter a folha de intenções entregue ao celebrante.
