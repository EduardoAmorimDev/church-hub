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

## 1. Conferir Figma e Playwright

Antes de qualquer leitura, confira as duas ferramentas e diga ao dono o resultado numa linha.

- **Figma:** é um conector MCP. Chame `whoami` do Figma MCP. Se ele não existir ou pedir login,
  pare e peça ao dono para conectar pelo `/mcp`.
- **Playwright:** use o conector MCP, se houver um. Sem ele, vale a skill global
  `playwright-skill`; confira que o navegador abre:

  ```bash
  node -e "require(process.env.HOME + '/.agents/skills/playwright-skill/node_modules/playwright').chromium.launch().then(b => b.close()).then(() => console.warn('playwright ok'))"
  ```

  Se falhar, avise o dono já no início: sem o Playwright, a conferência no navegador do processo de
  tela não acontece. Não instale nada nem adicione conector sem o dono aprovar.

## 2. Ler o link

A entrada é uma URL no formato `figma.com/design/<fileKey>/<nome>?node-id=<a-b>`.

- `fileKey` é o segmento depois de `/design/`. Numa URL de branch
  (`/design/<fileKey>/branch/<branchKey>/…`), use o `branchKey`.
- `nodeId` vem do parâmetro `node-id`, trocando o hífen por dois-pontos: `570-12730` vira
  `570:12730`.
- Sem `node-id`, ou com uma URL que não é `figma.com/design/`, peça ao dono o link do frame.

## 3. Abrir a sessão e achar as telas

1. Chame `create_session` do Figma MCP com o `fileKey` e uma descrição curta da tarefa. Reuse o
   `sessionId` devolvido nas chamadas seguintes.
2. Chame `get_metadata` no `nodeId`.
3. Se a resposta começar com o bloco `Currently selected nodes:`, os nodes desse bloco são as
   telas que valem. Não amplie a lista.
4. Sem esse bloco, liste os frames filhos do node (nome e id) e pergunte ao dono quais valem.
   Não siga sem a resposta.

## 4. Ler o design

Carregue a skill `figma-design-to-code` antes de qualquer `get_design_context`. Leia cada tela
escolhida e consulte `packages/ui/docs/figma-components.md` para traduzir cada componente do
Lamb para `@church/ui`.

O assento View do Figma tem cota de leituras (20 por mês). Leia só os nodes escolhidos. Se o
Figma recusar uma leitura, pare, avise o dono e não planeje sem a transcrição.

Guarde cada captura no diretório temporário da sessão e passe os caminhos ao verificador, para ele
comparar a tela com o Figma sem gastar a cota de novo.

## 5. Entregar o diagnóstico ao dono

Antes de planejar, compare o design com o código (`packages/ui`, `apps/backoffice`,
`docs/backend/`) e entregue ao dono, nesta ordem:

- **o que já existe**: componentes, rotas do BFF e do backend, regras já escritas em
  `docs/domain/`;
- **o que é diferente**: onde o design diverge do que existe;
- **o que falta**: componente do design system, rota do backend, regra de negócio sem doc.

Para cada decisão que depende do dono, traga a sua recomendação, o motivo numa linha e o que vale
se ele não responder. Espere o dono decidir o que entra.

## 6. Seguir o processo de tela

Com a decisão do dono, siga `apps/backoffice/docs/screen-workflow.md` a partir do passo do
rascunho de domínio, na ordem da doc. Leia a doc a cada uso: se ela mudar, vale a versão nova, e
esta skill não repete os passos.
