# Arquitetura de Produção — Reencaminhamento de Pedidos, Alojamento sem Código e RGPD

> **Paróquia de São Pedro e São João do Estoril** (Patriarcado de Lisboa · Vigararia de Cascais)  
> Documento técnico e operacional de passagem do piloto em GitHub Pages para o site definitivo em `paroquiaspedroesjoao.pt`.

---

## 1. Visão Geral da Passagem a Produção

O piloto foi desenhado para que a mudança do modo de demonstração (`demo`, sem envio real de emails) para produção (`producao`) exija apenas alterar a configuração de `criarTransporte(...)` em [`shared/transporte.js`](../shared/transporte.js), sem reescrever formulários, validações nem regras de reencaminhamento:

```js
import { criarTransporte } from './shared/transporte.js';

// Piloto em GitHub Pages (grava localmente no navegador, não envia emails reais)
const transporteDemo = criarTransporte({ modo: 'demo', armazem });

// Site definitivo em produção (envia para o endpoint da paróquia sem segredos no navegador)
const transporteProducao = criarTransporte({
  modo: 'producao',
  armazem,
  endpoint: '/api/pedidos'
});
```

### Fluxo Ponta a Ponta em Produção

```mermaid
flowchart LR
  paroquiano["Paroquiano (Site Público)"] --> site["Site Estático (HTML/CSS/JS + shared/transporte.js)"]
  site -->|"POST JSON /api/pedidos (HTTPS, sem segredos)"| api["Endpoint Serverless ou Apps Script"]

  api --> defesa["Validação, Honeypot, Rate-Limit, CORS e Allow-List"]
  defesa -->|"Bloqueado (spam / inválido)"| rejeitado["Resposta 400 / 429 ou descarte silencioso"]

  defesa -->|"Válido"| motorSrv["Regras de Reencaminhamento (resumo_estruturado ou aviso_minimo)"]
  motorSrv -->|"SMTP / API autenticada (SPF + DKIM + DMARC)"| emailCartorio["cartorio@paroquiaspedroesjoao.pt (Missas, Sacramentos, Certidões, Movimentos, registos internos)"]
  motorSrv -->|"Acolhimento / CC urgente"| emailGeral["geral@paroquiaspedroesjoao.pt"]
  motorSrv -.->|"Opcional (obrigatório em aviso_minimo)"| painel["Painel do Cartório Autenticado / Registo Seguro"]

  equipa["Equipa do Cartório e Pároco"] --> cms["CMS sem Código (Pages CMS / Decap CMS / Sheets)"]
  cms -->|"Publica horários, avisos, boletim e movimentos"| site
```

---

## 2. Contrato HTTP de `POST /api/pedidos`

O adaptador [`shared/transporte.js`](../shared/transporte.js) em modo `producao` valida todos os campos localmente através de `registarPedido` (em [`shared/motor-paroquia.js`](../shared/motor-paroquia.js)), calcula o objeto de reencaminhamento com `reencaminharPedido` e executa um pedido `POST` JSON para `endpoint`.

### 2.1 Pedido HTTP (Cliente → Servidor)

- **Método e URL:** `POST /api/pedidos` (mesma origem recomendada) ou `POST https://api.paroquiaspedroesjoao.pt/api/pedidos`.
- **Cabeçalhos enviados pelo navegador (estritamente sem segredos):**
  ```http
  Content-Type: application/json
  Accept: application/json
  ```
- **Regra inegociável:** o código entregue ao navegador **nunca** inclui cabeçalhos `Authorization`, chaves API, palavras-passe SMTP nem segredos de webhook. Toda a autenticação perante o serviço de email ou base de dados reside exclusivamente em variáveis de ambiente do servidor.

#### Exemplo de Corpo JSON (`{ pedido, reencaminhamento }`)

*(Dados estritamente fictícios de exemplo, sem dados pessoais reais. Quando o paroquiano preenche o campo facultativo `emailContacto`, esse endereço segue em `pedido.emailContacto` e em `reencaminhamento.responderA` no modo `resumo_estruturado`.)*

```json
{
  "pedido": {
    "id": "PED-2026-008",
    "tipo": "batizado",
    "origem": "site",
    "estado": "novo",
    "nome": "Sofia Demo (Exemplo)",
    "contacto": "000 000 008",
    "subtipo": "Criança",
    "pormenores": "Gostávamos de marcar o batismo em maio.",
    "responsavel": "",
    "consentimentoRgpd": true,
    "criadoEm": "2026-12-22T15:00:00.000Z",
    "historico": [
      {
        "em": "2026-12-22T15:00:00.000Z",
        "autor": "Site",
        "tipo": "registo",
        "texto": "Pedido recebido (Site)"
      }
    ]
  },
  "reencaminhamento": {
    "para": "cartorio@paroquiaspedroesjoao.pt",
    "cc": "",
    "assunto": "[Batizado] PED-2026-008",
    "responderA": "",
    "prioridade": "normal",
    "modo": "resumo_estruturado",
    "rotaLabel": "Cartório Paroquial",
    "avisoRgpd": "RGPD Art. 9.º (Modo Resumo Estruturado): mensagem confidencial destinada apenas ao tratamento pastoral e administrativo deste pedido. Não reencaminhar indevidamente e eliminar após conclusão segundo a política da paróquia.",
    "corpo": "Paróquia de S. Pedro e S. João do Estoril — Novo pedido\nCódigo: PED-2026-008\nTipo: Batizado (Criança)\nOrigem: Site\nPrioridade: Normal\nDestino: Cartório Paroquial\n\nQuem pede: Sofia Demo (Exemplo)\nContacto: 000 000 008\nResumo / pormenores: Gostávamos de marcar o batismo em maio.\n\nAbrir no Painel do Cartório: #pedido=PED-2026-008\n---\nRGPD Art. 9.º (Modo Resumo Estruturado): mensagem confidencial destinada apenas ao tratamento pastoral e administrativo deste pedido. Não reencaminhar indevidamente e eliminar após conclusão segundo a política da paróquia."
  }
}
```

> **Nota sobre campos específicos:**
> - Em `tipo: "missa"`, `pedido` inclui também `tipoIntencao`, `intencao`, `data` (`YYYY-MM-DD`), `hora` (`10h00`) e `local` (`Igreja Paroquial` ou `Capela de N.ª Sr.ª do Livramento`).
> - Em `tipo: "movimento"`, `pedido` inclui `movimentoId` (ex.: `"agrupamento-1246"`), sendo o assunto `[Movimento: Agrupamento 1246 — Escuteiros (CNE)] PED-AAAA-NNN` e o destinatário o Cartório (`cartorio@paroquiaspedroesjoao.pt`), que encaminha para o movimento sem expor emails externos no site.
> - Em `tipo: "uncao"`, **não existe submissão a partir do site** (`origem: "site"` é rejeitada por `registarPedido` — decisão do David de 2026-12-23). O tipo existe apenas para registo interno no Painel do Cartório após telefonema ou visita ao balcão, incluindo `urgente` (`boolean`).
> - Quando o modo ativo é `aviso_minimo`, `reencaminhamento.responderA` segue vazio (`""`) e `reencaminhamento.corpo` **não contém** nome, contacto, email, intenção, subtipo nem pormenores.

### 2.2 Códigos de Resposta Esperados (Servidor → Cliente)

| Código HTTP | Significado | Exemplo de corpo JSON | Comportamento no cliente (`shared/transporte.js`) |
|---|---|---|---|
| `200 OK` ou `202 Accepted` | Pedido validado e email entregue/colocado em fila | `{ "ok": true, "id": "PED-2026-008" }` | Devolve `{ bloqueado: false, pedido, email, entregueVia: 'http' }` |
| `400 Bad Request` | Campos inválidos ou consentimento RGPD em falta | `{ "ok": false, "erro": "Dados inválidos", "campos": { ... } }` | Lança `Error` legível em `pt-PT` indicando erro `400` |
| `403 Forbidden` | Origem CORS não autorizada | `{ "ok": false, "erro": "Origem não autorizada" }` | Lança `Error` legível em `pt-PT` |
| `413 Payload Too Large` | Pedido acima do limite permitido (ex.: > 16 KB) | `{ "ok": false, "erro": "Pedido demasiado grande" }` | Lança `Error` legível em `pt-PT` |
| `429 Too Many Requests` | Limite anti-spam excedido (*rate-limit*) | `{ "ok": false, "erro": "Demasiados pedidos" }` | Lança mensagem dedicada: *«Demasiados pedidos num curto espaço de tempo...»* |
| `500` / `502` / `503` | Falha temporária no servidor de email | `{ "ok": false, "erro": "Serviço indisponível" }` | Lança `Error` amigável sugerindo repetir ou ligar para o Cartório (`+351 21 466 1819`) |

### 2.3 Proteções Anti-Spam e Regras de Segurança no Servidor

1. **Lista fechada de destinatários (*allow-list*) e revalidação no servidor:** o servidor **nunca** deve usar `reencaminhamento.para` nem `reencaminhamento.cc` enviados pelo navegador sem os validar ou recalcular a partir da tabela oficial mantida no servidor (`ROTAS_REENCAMINHAMENTO`, limitada a `cartorio@paroquiaspedroesjoao.pt` e `geral@paroquiaspedroesjoao.pt`, salvo endereços expressamente confirmados pela paróquia). Isto impede que o endpoint seja abusado como *open mail relay* para terceiros.
2. **Honeypot silencioso (`website`):** o formulário inclui um campo oculto `website` (ocultado visualmente e de leitores de ecrã com `aria-hidden="true"` e `tabindex="-1"`). `shared/transporte.js` bloqueia silenciosamente qualquer submissão em que `website` não esteja vazio (devolvendo `{ bloqueado: true, entregueVia: 'honeypot' }`), e o servidor deve aplicar a mesma verificação caso um bot envie `POST` diretamente.
3. **Rate-limiting por IP:** máximo recomendado de **5 submissões por 15 minutos por IP** (e 20 por dia), devolvendo HTTP `429` com cabeçalho `Retry-After`.
4. **CORS restrito ao domínio oficial:** aceitar apenas `Origin: https://paroquiaspedroesjoao.pt` e `https://www.paroquiaspedroesjoao.pt` (rejeitando origens externas com `403` e não usar `Access-Control-Allow-Origin: *`).
5. **Limite de tamanho e higienização de cabeçalhos:** limitar o corpo HTTP a **16 KB** (recusando anexos) e remover quebras de linha (`\r`, `\n`) de `assunto` e `responderA` antes de compor cabeçalhos SMTP/API (*header injection prevention*).
6. **Numeração definitiva no servidor:** o código `PED-AAAA-NNN` gerado no cliente serve como referência local; em produção com registo persistente, o servidor gera ou confirma um identificador único (sequencial atómico ou prefixo + carimbo) para evitar colisões entre submissões simultâneas.
7. **Entregabilidade de email (DNS):** configurar registos **SPF**, **DKIM** e **DMARC** no domínio `paroquiaspedroesjoao.pt` para o serviço de envio escolhido, reduzindo a probabilidade de os pedidos irem parar à pasta de *Spam* do Cartório.
8. **Escudo anti-bot opcional (fase 2):** se o volume de spam automatizado justificar, adicionar **Cloudflare Turnstile** (invisível, sem cookies publicitários e compatível com RGPD), validando o token no servidor sem alterar a experiência dos paroquianos.

---

## 3. Quadro Comparativo de 3 Opções de Alojamento e CMS sem Código

Todas as opções assumem que a paróquia mantém o domínio próprio **`paroquiaspedroesjoao.pt`** (~15–20 €/ano de renovação DNS, já existente).

| Critério | Opção 1 — Cloudflare Pages + Cloudflare Worker + Pages CMS *(Recomendada)* | Opção 2 — Netlify + Netlify Forms/Functions + Decap CMS | Opção 3 — Google Workspace Sem Fins Lucrativos + Google Sites/Forms + Apps Script |
|---|---|---|---|
| **Custo anual aproximado** *(além do domínio)* | **~0 €/ano** (Pages, Worker até 100 000 pedidos/dia, Pages CMS gratuito; envio via SMTP/API gratuita como Resend, Brevo ou Google Workspace dentro da quota paroquial) | **~0 €/ano** no plano gratuito (100 submissões/mês em Netlify Forms ou 125 000 invocações/mês em Netlify Functions; se exceder limites ou precisar de mais utilizadores, ~200+ €/ano) | **0 €/ano** (Google Workspace for Nonprofits gratuito mediante elegibilidade como IPSS/instituição religiosa reconhecida) |
| **Facilidade de edição sem código** | **Alta:** o Pages CMS liga-se ao repositório Git com interface limpa em português/inglês para editar horários, avisos, Boletim e movimentos sem ver código | **Alta:** o Decap CMS (antigo Netlify CMS) oferece painel visual no próprio site (`/admin`) com pré-visualização e publicação direta | **Muito alta** para quem já usa Google Docs/Forms/Sheets; edição por arrastar blocos no Google Sites e gestão de pedidos numa Folha Google |
| **Suporte às 5 maquetes e modo cinemático** | **100% nativo:** aloja exatamente o HTML/CSS/JS das 5 propostas (incluindo *Luz e Presença*, *Painel de Azulejos*, `view-transition`, WCAG 2.1 AA e CSP limpa) com velocidade global | **100% nativo:** aloja exatamente as 5 propostas com pré-visualizações automáticas por alteração (*Deploy Previews*) | **Limitado em Google Sites:** perde grande parte do desenho cinemático, tipografia fina, acessibilidade avançada e controlo de CSP *(alternativa híbrida abaixo)* |
| **Reencaminhamento de emails por tipo e movimento** | **Totalmente personalizável:** o Worker em `/api/pedidos` aplica a tabela exata (`cartorio@`, `geral@`, com pedidos de movimentos encaminhados via Cartório), prioridade urgente, `Reply-To` e modos `resumo_estruturado` / `aviso_minimo` | **Totalmente personalizável** via Netlify Function (`/api/pedidos`); Netlify Forms nativo é simples mas mais rígido para encaminhar por movimento/urgência | **Muito bom via Apps Script:** envia diretamente a partir da conta institucional `@paroquiaspedroesjoao.pt` com `MailApp`/`GmailApp` (limite de 100 a 1 500 emails/dia) e pode registar simultaneamente numa Folha Google |
| **Registo opcional no Painel do Cartório** | Pode gravar em Cloudflare D1 / KV protegido por Cloudflare Access (login só para equipa do Cartório) ou enviar webhook para uma Folha privada | Pode gravar em Netlify Blobs/DB ou encaminhar para Folha privada, com autenticação via Netlify Identity / Access | Nativo: cada pedido pode entrar numa Folha Google partilhada apenas com a equipa do Cartório (com controlo de permissões Google) |
| **Principais cuidados** | Requer configurar inicialmente o Worker + DNS SPF/DKIM/DMARC do fornecedor de envio (trabalho único de arranque) | Atenção às quotas gratuitas de Netlify Forms (100/mês) e à configuração de autenticação do Decap CMS | Google Sites tem limitações estéticas/WCAG; Apps Script requer conta institucional dedicada (não pessoal de um voluntário) para continuidade |

### Recomendação Prática para a Paróquia

- **Cenário principal recomendado (Opção 1 — Cloudflare Pages + Worker + Pages CMS):** preserva 100% da qualidade visual, da acessibilidade intergeracional e do desempenho das 5 propostas a custo operacional de **~0 €/ano**, com edição de conteúdos sem código pelo Cartório e controlo total sobre o contrato `POST /api/pedidos` e os modos RGPD.
- **Variante híbrida muito prática (Site em Cloudflare Pages ou Netlify + Envio via Google Workspace / Apps Script):** se a paróquia já usar (ou ativar gratuitamente) o **Google Workspace para Instituições sem Fins Lucrativos** para `cartorio@paroquiaspedroesjoao.pt` e `geral@paroquiaspedroesjoao.pt`, o Worker em `/api/pedidos` pode reencaminhar para um Web App privado de Apps Script (autenticado por segredo partilhado apenas servidor-a-servidor) ou usar a API de envio configurada com o domínio oficial — evitando contratar serviços de email terceiros e dando à equipa uma Folha de registo familiar quando precisarem do modo `aviso_minimo`.

---

## 4. Checklist RGPD Art. 9.º (Pároco e Patriarcado de Lisboa)

Os pedidos paroquiais (Sacramentos, intenções de Missa, Catequese e movimentos) constituem **categorias especiais de dados pessoais** ao abrigo do **Artigo 9.º do RGPD** (dados que revelam convicções religiosas), acrescidos da proteção reforçada de menores na Catequese e Escutismo (**Artigo 8.º do RGPD** e **Lei n.º 58/2019**).

Esta checklist deve ser revista e validada pelo **Pároco (Padre Paulo Figueira)** em articulação com o **Encarregado de Proteção de Dados (EPD/DPO) do Patriarcado de Lisboa** antes da entrada em produção.

### 4.1 Minimização de Dados e Limites por Tipo de Pedido

- [ ] **Sem anexos de identificação pelo site:** nenhum formulário permite carregar fotografias ou PDFs de Cartão de Cidadão, certidões civis ou assentos; toda a documentação canónica é entregue presencialmente no Cartório.
- [ ] **Reconciliação (Confissões) sem formulário:** nunca recolher matérias de consciência nem pedidos escritos de confissão.
- [ ] **Funerais e Unção dos Doentes só por telefone (sem formulário online):** falecimentos e pedidos de Unção dos Doentes encaminham exclusivamente para chamada telefónica direta (`+351 21 466 1819` + contacto fora de horas a indicar pela paróquia), para não haver demora nem recolha de dados de saúde na internet.
- [ ] **Regra interna da Unção dos Doentes no Painel (dados clínicos proibidos):**
  - [ ] No registo interno após telefonema ou atendimento ao balcão, proibir explicitamente o registo ou retransmissão de diagnósticos, sintomas, medicação ou relatórios clínicos — anotar apenas nome de contacto, telefone e local aproximado da visita.
- [ ] **Menores (Catequese / 1.ª Comunhão / Escutismo):**
  - [ ] Garantir que o pedido é submetido pelo **encarregado de educação**, recolhendo apenas os dados mínimos para contacto inicial (ano/etapa e contacto do encarregado), deixando a ficha completa para entrega presencial/assinada.
- [ ] **Folha de Intenções para o altar:** a folha impressa para o celebrante contém apenas o tipo de intenção e o texto da intenção confirmada — nunca nomes de contacto, telefones, emails nem notas internas.

### 4.2 Escolha do Modo de Reencaminhamento de Email

| Modo disponível no motor | O que segue no email | Quando escolher | Requisito operacional |
|---|---|---|---|
| **`resumo_estruturado`** *(pedido inicial do Cartório)* | Código `PED-AAAA-NNN`, tipo/subtipo, nome de quem pede, contacto, `Reply-To`, resumo breve e aviso RGPD (sem anexos nem dados clínicos) | Quando a equipa pretende responder diretamente a partir da caixa de email institucional sem gerir uma base de dados separada | Caixas `@paroquiaspedroesjoao.pt` protegidas com TLS, MFA e política periódica de eliminação de emails após conclusão |
| **`aviso_minimo`** *(máxima proteção RGPD Art. 9.º)* | Apenas código `PED-AAAA-NNN`, tipo, origem, prioridade e ligação `#pedido=...` (**zero** nome, contacto, email, intenção ou pormenores) | Quando o Patriarcado/Pároco exige que nenhum dado pessoal sensível circule em email | Requer **Painel do Cartório autenticado** (ou registo encriptado com acesso restrito) onde a equipa consulta os dados completos |

- [ ] **Decisão do Pároco / EPD:** confirmar formalmente qual dos dois modos (`resumo_estruturado` vs. `aviso_minimo`) vigorará em produção e fixá-lo na configuração do servidor.

### 4.3 Prazos de Conservação e Eliminação (Proposta a Confirmar)

| Tipo de registo | Prazo sugerido em suporte digital (email / painel web) | Destino após o prazo |
|---|---|---|
| **Pedidos gerais / Acolhimento / Movimentos** | Eliminar da caixa de entrada/painel até **30 a 90 dias** após conclusão do contacto | Apagamento definitivo |
| **Intenções de Missa** | Eliminar dados de contacto até **30 dias** após a celebração da Missa | Apenas registo litúrgico habitual do Cartório, se aplicável |
| **Pedidos iniciais de Sacramentos e Certidões** | Eliminar o pedido web até **90 dias** após abertura do processo no Cartório (ou após recusa/desistência) | Os documentos oficiais passam a constar apenas nos livros/arquivo canónico paroquial |
| **Unção dos Doentes (registo interno de telefone/balcão)** | Eliminar do painel **imediatamente após a visita** (máx. **15 dias**) | Apagamento definitivo (sem retenção de dados logísticos nem clínicos) |
| **Registos técnicos (*logs* de anti-spam / IP)** | Máximo de **30 dias** (apenas para segurança/rate-limit, sem corpo do formulário) | Rotação automática |

- [ ] Validar os prazos acima com o Pároco e o EPD do Patriarcado de Lisboa e definir quem executa a limpeza mensal/trimestral.

### 4.4 Controlo de Acessos, Contas e Subcontratantes

- [ ] **Contas institucionais (nunca pessoais):** todos os encaminhamentos usam os endereços oficiais da paróquia (`cartorio@paroquiaspedroesjoao.pt` e `geral@paroquiaspedroesjoao.pt`), encaminhando o Cartório internamente os contactos dirigidos aos movimentos.
- [ ] **Autenticação forte (MFA):** ativar autenticação de dois fatores em todas as contas de email, no painel do alojamento (Cloudflare/Netlify/Google Workspace), no CMS sem código e no Painel do Cartório em produção.
- [ ] **Separação de papéis:** manter distinção entre **Secretariado do Cartório** e **Pároco / Coordenação** (ex.: notas reservadas ao Pároco, alteração de modo RGPD e delegação de publicação do Boletim).
- [ ] **Acordos de Tratamento de Dados (DPA):** confirmar os DPA padrão dos fornecedores escolhidos (Cloudflare, Netlify ou Google Workspace — dando preferência a tratamento na EEE/UE e cláusulas contratuais-tipo válidas).
- [ ] **Proibição de reencaminhamento automático para emails pessoais:** impedir regras de encaminhamento de `cartorio@` ou `geral@` para contas privadas pessoais sem autorização expressa e proteção equivalente.

### 4.5 Minuta de Texto de Consentimento e Informação RGPD (A Validar com o Patriarcado)

**Texto curto junto à caixa obrigatória (`consentimentoRgpd`) nos formulários:**

> *«Tomei conhecimento de que os dados que indico neste formulário serão tratados pela Paróquia de São Pedro e São João do Estoril apenas para dar resposta a este pedido pastoral ou administrativo, de acordo com a Política de Privacidade. Confirmo que não envio documentos de identificação nem dados clínicos e, no caso de menores, que atuo como encarregado de educação.»*

**Elementos obrigatórios na página de Política de Privacidade do site definitivo:**
- [ ] **Responsável pelo tratamento:** Fábrica da Igreja Paroquial de São Pedro e São João do Estoril (morada oficial: Praceta Padre João Soares Cabeçadas, 60, 2765-486 Estoril; contacto de privacidade a indicar).
- [ ] **Contacto do Encarregado de Proteção de Dados (EPD/DPO):** contacto oficial do EPD do Patriarcado de Lisboa (a preencher com o texto vigente do Patriarcado).
- [ ] **Finalidade e fundamento de licitude:** resposta a pedidos pastorais, celebrações e atividades da paróquia (RGPD Art. 6.º n.º 1 alínea a) e Art. 9.º n.º 2 alíneas a) e d)).
- [ ] **Destinatários:** exclusivamente a equipa autorizada do Cartório Paroquial, o Pároco e, nos pedidos dirigidos a um movimento específico, a coordenação oficial desse movimento encaminhada pelo Cartório. Sem cedência a terceiros comerciais.
- [ ] **Prazos de conservação:** conforme tabela validada na Secção 4.3.
- [ ] **Direitos do titular:** acesso, retificação, apagamento, limitação, oposição, retirada do consentimento a qualquer momento (sem afetar a licitude do tratamento anterior) e direito de reclamação junto da **CNPD** (Comissão Nacional de Proteção de Dados).

---

## 5. Passos Finais Antes de Publicar em `paroquiaspedroesjoao.pt`

1. Fechar as questões em aberto com o Pároco e o Cartório (contacto de urgência fora de horas, horário de confissões, modo de email RGPD e prazos de conservação).
2. Escolher 1 das 5 propostas visuais na reunião do Conselho Pastoral / Equipa da Visita Pastoral e substituir todos os textos marcados `(Exemplo)` pelos conteúdos oficiais.
3. Remover `<meta name="robots" content="noindex, nofollow">` e abrir `robots.txt` apenas no domínio final de produção (mantendo o repositório de demonstração sempre bloqueado à indexação).
4. Publicar o endpoint `POST /api/pedidos` com SPF/DKIM/DMARC ativos, configurar `criarTransporte({ modo: 'producao', endpoint: '/api/pedidos', ... })` e realizar um teste real ponta a ponta para cada tipo de pedido e movimento antes da divulgação pública.
