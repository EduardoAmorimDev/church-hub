# Processo de tela do backoffice

O caminho que levou Início e Visitantes do design ao código. Toda tela nova do backoffice segue
estes passos, nesta ordem. Um passo só começa quando o anterior terminou.

Caminhos que começam com `docs/`, `.tasks/` ou `.checks/` são da raiz do repositório; os da app
trazem o prefixo `apps/backoffice/`.

1. **Ler o Figma.** Abra os nodes da tela pelo link que o dono passou (os nodes do Lamb estão em `docs/figma/links.md`).
   Carregue a skill `figma-design-to-code` antes de qualquer `get_design_context` e consulte
   `packages/ui/docs/figma-components.md` para saber qual componente de `@church/ui` substitui
   cada componente do Lamb. O assento View tem cota de leituras: se o Figma recusar a leitura,
   pare e avise o dono; não planeje sem a transcrição.
2. **Listar diferenças e o que falta.** Compare o design com o que o código já tem e entregue
   ao dono três listas: o que já existe, o que é diferente e o que falta (componente do design
   system, rota do backend, regra sem dono). O dono decide o que entra antes do plano.
3. **Rascunhar a regra de negócio.** Escreva ou atualize `docs/domain/<fluxo>.md` (nome em
   inglês, `snake_case`; texto em pt-BR) com o status "rascunho, aguardando validação do dono",
   seguindo a seção "Regras de negócio" do `AGENTS.md` da raiz. Quem vê o quê segue
   `docs/domain/access.md`: quem acumula papéis tem a soma dos acessos.
4. **Planejar.** Rode `/tlc-plan` sobre o pedido, o design e o rascunho de domínio. O resultado
   é `.tasks/<tela>.md`, com critérios observáveis e as decisões difíceis de desfazer. Dois
   padrões já decididos pelo dono viram critério em toda tela com ação:
   - se a ação deu certo e a lista falhou ao recarregar, a lista anterior continua na tela e um
     toast avisa o erro;
   - o botão da ação fica desabilitado desde a confirmação até a chamada voltar e a lista ser
     relida, contando o prazo de "Desfazer". Vale para todo botão que dispara a mesma ação sobre
     o mesmo item; uma ação em lote deixa de fora o item em envio.
5. **Propor o contrato.** Cada rota que o backend ainda não tem vira uma proposta em
   `docs/backend/ibfc-server-<área>.md` (corpo, status, mensagens de erro), e cada rota ganha
   uma linha em `docs/backend/contracts.md` com o estado `proposto`.
6. **Implementar.** Rode `/tlc-implement` com `profile: ui` (declarado no `AGENTS.md` da raiz),
   nesta ordem:
   1. o handler do mock em `apps/backoffice/mock/handlers/handlers.ts` e o teste de contrato em
      `apps/backoffice/mock/contract.spec.ts`;
   2. o BFF em `apps/backoffice/app/api/`;
   3. o serviço em `apps/backoffice/services/`;
   4. a tela em `apps/backoffice/app/(panel)/`;
   5. o checklist em `.checks/<tela>.md`;
   6. a conferência no navegador com o Playwright, sobre o mock: entrar com cada perfil que vê a
      tela e com um perfil acumulado, percorrer o fluxo desde o login, repetir só com o teclado (Tab, Enter e Esc) e olhar também os toasts e
      os erros do console;
   7. um verificador independente, que prova cada check e compara a tela com o Figma. Se o código
      mudar depois do PASS, ele confere de novo o que mudou antes do push.
7. **Commitar na `main`.** Commits coerentes, sem branch nem PR, seguindo
   `docs/principles/commit-convention.md`. O hook `pre-push` roda `npm run verify`; o push só sai
   quando o dono pede.
