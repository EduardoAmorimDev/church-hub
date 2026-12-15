---
name: create-screen
description: Conduz a criação de uma tela do backoffice do church-hub a partir de um link do Figma, usando os nodes selecionados no Figma como as telas que valem, e segue o processo de tela do repositório até o commit na main. Use quando o dono pedir para criar tela, implementar uma tela do Figma no backoffice ou mandar um link do Figma de uma tela nova. Não use para componentes do design system em packages/ui nem para telas do app nativo.
---

# create-screen

Skill **temporária** deste repositório. Ela conduz o processo de tela do backoffice a partir de um
link do Figma e não substitui esse processo: os passos e a ordem vivem em
`apps/backoffice/docs/screen-workflow.md`, que é a fonte. Quando o processo estiver estável, a
skill é descartada apagando a pasta `.claude/skills/create-screen/`; não há outro arquivo a
desfazer.

## 1. Ler o link

A entrada é uma URL no formato `figma.com/design/<fileKey>/<nome>?node-id=<a-b>`.

- `fileKey` é o segmento depois de `/design/`. Numa URL de branch
  (`/design/<fileKey>/branch/<branchKey>/…`), use o `branchKey`.
- `nodeId` vem do parâmetro `node-id`, trocando o hífen por dois-pontos: `570-12730` vira
  `570:12730`.
- Sem `node-id`, ou com uma URL que não é `figma.com/design/`, peça ao dono o link do frame.

## 2. Abrir a sessão e achar as telas

1. Chame `create_session` do Figma MCP com o `fileKey` e uma descrição curta da tarefa. Reuse o
   `sessionId` devolvido nas chamadas seguintes.
2. Chame `get_metadata` no `nodeId`.
3. Se a resposta começar com o bloco `Currently selected nodes:`, os nodes desse bloco são as
   telas que valem. Não amplie a lista.
4. Sem esse bloco, liste os frames filhos do node (nome e id) e pergunte ao dono quais valem.
   Não siga sem a resposta.

## 3. Ler o design

Carregue a skill `figma-design-to-code` antes de qualquer `get_design_context`. Leia cada tela
escolhida e consulte `packages/ui/docs/figma-components.md` para traduzir cada componente do
Lamb para `@church/ui`.

O assento View do Figma tem cota de leituras (20 por mês). Leia só os nodes escolhidos. Se o
Figma recusar uma leitura, pare, avise o dono e não planeje sem a transcrição.

## 4. Entregar o diagnóstico ao dono

Antes de planejar, compare o design com o código (`packages/ui`, `apps/backoffice`,
`docs/backend/`) e entregue ao dono, nesta ordem:

- **o que já existe**: componentes, rotas do BFF e do backend, regras já escritas em
  `docs/domain/`;
- **o que é diferente**: onde o design diverge do que existe;
- **o que falta**: componente do design system, rota do backend, regra de negócio sem doc.

Espere o dono decidir o que entra.

## 5. Seguir o processo de tela

Com a decisão do dono, siga `apps/backoffice/docs/screen-workflow.md` a partir do passo do
rascunho de domínio, na ordem da doc. Leia a doc a cada uso: se ela mudar, vale a versão nova, e
esta skill não repete os passos.
