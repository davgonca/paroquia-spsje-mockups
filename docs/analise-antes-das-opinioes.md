# Análise antes das opiniões

**Data:** 25 de dezembro de 2026.
**Estado:** trabalho em pausa, por decisão do David, até haver opiniões das pessoas que vão mesmo usar o site.
**Para que serve:** guardar o que pensávamos nesta altura, para retomar sem começar do zero e comparar com o que as pessoas disserem.

O que está aqui é a leitura do David e do Claude Code. **Nada do que se propõe foi aprovado nem construído.**

## Onde estamos

- As cinco propostas e o Painel do Cartório estão completos, publicados e com dados inventados.
- O David acha que a **proposta 5, Painel de Azulejos**, é provavelmente a melhor: é a mais visual e interativa, e os azulejos representam a paróquia.
- O Claude Code concorda: é a única das cinco que não podia ser de outra paróquia qualquer.
- Para apresentar, o site está pronto. Para abrir como site oficial, ainda não (ver «O que falta para ser o site oficial»).

## Mostrar só os azulejos ou as cinco?

**Sugestão: destacar os azulejos e manter as outras quatro**, mais pequenas, por baixo, como «Outras ideias que explorámos».

- O Conselho Pastoral deve sentir que escolhe. Com uma só proposta, a conversa passa a ser «sim ou não».
- As outras ainda têm ideias úteis. A «Casa Comum», por exemplo, mostra logo tudo o que há hoje, em letra grande.

## O que não ajuda na página de hoje

- Os azulejos são a última proposta. No telemóvel é preciso passar pelas outras quatro para lá chegar.
- As perguntas são sobre qual a pessoa prefere. O que queremos saber agora é o que falta.

## O que mudaríamos (por aprovar)

1. Azulejos no topo da página, em grande, com «A nossa sugestão».
2. Perguntas novas:
   - Encontrou depressa a próxima Missa?
   - O que falta?
   - O que tirava?
   - O que traria das outras propostas?
3. Um botão «Dar opinião» dentro da própria proposta 5.

## A quem mostrar, e por que ordem

1. **Pároco.** Os resumos das leituras, as frases dos santos e as orações são exemplos que ainda não reviu. Convém que os veja antes de toda a gente.
2. **Conselho Pastoral e Cartório.** Se já receberam a mensagem das cinco propostas, enviar uma curta a explicar a mudança.
3. **Grupos e paroquianos.** Aqui, copiar e enviar as respostas já não chega: é preciso um formulário simples.

## A maior dúvida

**Os mais velhos percebem que se toca no azulejo para o virar?**

Pedir a duas ou três pessoas que encontrem a Missa de domingo, sem as ajudar, e reparar onde param. Vale mais do que dez opiniões.

## O que achamos que falta

- Fotografias dos azulejos verdadeiros da igreja, sem pessoas. Os de agora são ilustrações.
- O horário das Confissões e um contacto para urgências.
- Uma página curta em inglês com as Missas, para quem visita o Estoril.

## O que falta para ser o site oficial

- Confirmar os horários e os contactos em aberto (secção 8 de [`CONTEXTO.md`](../CONTEXTO.md)).
- Pôr os pedidos a funcionar a sério: um serviço que envie os emails, uma base de dados partilhada e uma entrada com palavra-passe no Painel do Cartório. Hoje os dados ficam só no navegador de cada pessoa ([arquitetura](arquitetura-producao-reencaminhamento.md)).
- Contas em nome da paróquia, acesso ao domínio, validação da proteção de dados e duas pessoas responsáveis.
- Resposta ao [pedido de autorização das leituras](pedido-autorizacao-leituras.md), se quisermos mostrar os textos completos.

A lista de acompanhamento está no [roteiro pós-Conselho](https://github.com/davgonca/paroquia-spsje-mockups/issues/20).

### Custos estimados

Preços encontrados em pesquisas em dezembro de 2026, alguns em páginas de terceiros. **Confirmar antes de decidir.**

| O quê | Estimativa |
| :--- | :--- |
| Domínio `.pt` | 16 a 40 € por ano, com IVA |
| Alojamento e base de dados (Cloudflare) | 0 €, ou 5 dólares por mês se o uso crescer |
| Entrada segura no Painel do Cartório (Cloudflare Access) | 0 € até 50 pessoas |
| Envio de emails (Brevo) | 0 € até 300 por dia, ou 9 dólares por mês |

## Quando retomarmos

1. Juntar as opiniões num resumo, sem nomes nem frases atribuídas a ninguém (regra de `CONTEXTO.md`).
2. Comparar com esta análise: o que se confirma e o que estava errado.
3. Decidir com o David o destaque dos azulejos, as perguntas novas e o que falta.
4. Só depois voltar a construir.
