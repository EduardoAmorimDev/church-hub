# Configurações: meu perfil, usuários e acessos

Profile: `ui` · handoff: on, um lote (as slices dividem o mesmo modal, mock e BFF; estimativa ~95k).

Sources:

- `.tasks/settings.md`: critérios 1 a 62, Decided, Out of scope e Unresolved (os defaults em aberto valem).
- Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página 843:288. **Binding para a interface**: as 8 telas
  em desktop, tablet e mobile. Abertas em 2026-12-22 pelo Figma MCP, com captura de todas e contexto de quatro.
- `docs/backend/ibfc-server-configuracoes.md`: **binding para as rotas**.
- Dono, 2026-12-22 (conversa): as sete decisões, que vencem o Figma onde diferem.

## Out of scope

O Out of scope da task.

## Landing

Toca `packages/ui` (`Modal`, `Cell`, `Table`) e `apps/backoffice`: mock, `app/api/settings/`,
`lib/{navigation,profileEvents,settingsSchema,settingsUrl}`, `lib/server/settingsRoute`, `services/settings` e
`app/(panel)/{AppShell,settings}`. Reusa `Modal`, `Tabs`, `Table`, `TableCardList`, `Checkbox`, `SearchField`,
`Dialog`, `Alert`, `EmptyState`, `useLatestLoad`, `readBackendSession` e `saveSession`.

| One-way door                 | Literal shape                                                              | Alternative rejected                                        |
| ---------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Rotas do backend             | as oito de `.tasks/settings.md` Surface                                    | as de hoje: apagam Líder, exigem cadastro e devolvem o link |
| Estado na URL                | `settings=<passo>` e `settings-id=<id>`, por cima dos parâmetros da página | rota própria: sai da página de trás                         |
| Cor da ação no `Modal`       | `primaryAction.color?: 'neutral' \| 'accent'`, padrão `neutral`            | `footer` próprio: perde o empilhamento do celular           |
| Iniciais na célula de avatar | `initials?: string` em `Cell` e `CellContent`                              | `src` com imagem de "@": um asset para um caractere         |

- Nada mais aqui é difícil de reverter.

## Test policy (proposta: o repo não declara)

| Código                                        | Provas                     | Cobertura                                 |
| --------------------------------------------- | -------------------------- | ----------------------------------------- |
| Decide e é alcançado por uma rota (BFF, mock) | a rota e o formato         | um caso por entrada aceita, recusa e erro |
| Decide na tela                                | render com Testing Library | um caso por ramo                          |
| Helper puro (`lib/`)                          | spec próprio               | um caso por linha da tabela               |
| Serviço (rotas, 204, 403)                     | spec próprio               | um caso por método e por ramo             |

## Checks

`ST<n>` prova o critério `<n>` da task. Prova: `npm test -w web -- <arquivo> -t "ST<n> "`. Arquivos:
**modal** `app/(panel)/settings/SettingsModal/SettingsModal.spec.tsx` · **shell**
`app/(panel)/AppShell/AppShell.spec.tsx` · **url** `lib/settingsUrl/settingsUrl.spec.ts` · **schema**
`lib/settingsSchema/settingsSchema.spec.ts` · **bff** o `route.spec.ts` ao lado de cada rota de
`app/api/settings/` · **mock** `mock/handlers/handlers.spec.ts` · **contrato** `mock/contract.spec.ts`.
Cada componente, hook e módulo tem ainda o próprio spec ao lado, com o mesmo `ST<n>`; o do serviço é
`services/settings/settings.spec.ts`. Em `packages/ui`: ST25 em `Cell.spec.tsx`, ST30 em `TableCard.spec.tsx`
e ST53 em `Modal.spec.tsx`.

| Slice       | Checks e provas                                                                                                                                           |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Abrir     | ST1 shell · ST2 `app/(panel)/settings/page.spec.tsx` · ST3 modal · ST4 url, modal · ST5 url, modal · ST6 url · ST7 `packages/ui` Modal (R205) e navegador |
| 2 Perfil    | ST8 a ST11 modal, schema · ST12 modal, shell, `HomePage.spec.tsx` · ST13 a ST15 modal                                                                     |
| 3 Senha     | ST16 modal · ST17 schema, modal · ST18 modal · ST19 modal, bff · ST20 modal · ST21 bff                                                                    |
| 4 Lista     | ST22 a ST29 modal · ST30 modal e navegador · ST31 modal                                                                                                   |
| 5 Convidar  | ST32 a ST35 modal · ST36 mock · ST37 modal, mock · ST38 mock · ST39 modal · ST40 mock · ST41 bff                                                          |
| 6 Editar    | ST42 a ST47 modal · ST48 mock · ST49 a ST51 modal · ST52 mock                                                                                             |
| 7 Retirar   | ST53 a ST58 modal · ST54, ST55, ST56 e ST58 também no mock                                                                                                |
| 8 Garantias | ST59 modal · ST60 mock · ST61 bff · ST62 mock                                                                                                             |

## Screens (ui)

| Screen                 | Copy and elements | Arrangement                                                          | Visual unproven           |
| ---------------------- | ----------------- | -------------------------------------------------------------------- | ------------------------- |
| Meu perfil, admin      | ST8               | abas acima do corpo; Salvar por último na linha, primeiro no celular | espaço, cor, peso         |
| Meu perfil, Secretaria | ST3, ST8          | sem abas, 560                                                        | espaço, cor, peso         |
| Usuários e acessos     | ST22 a ST26       | busca antes de Convidar; cinco colunas em ordem; cartões no celular  | larguras das colunas, cor |
| Alterar senha          | ST16              | Voltar, título, três campos                                          | espaço, cor, peso         |
| Convidar usuário       | ST32              | e-mail antes dos papéis; caixas, não rádios (dono)                   | espaço, cor, peso         |
| Editar acesso          | ST42 a ST45       | papéis, carteira, busca, lista, resumo                               | espaço, cor, peso         |
| Desativar              | ST53              | pergunta dentro do modal, sem diálogo                                | espaço, peso              |
| Revogar                | ST56              | pergunta dentro do modal, sem diálogo                                | espaço, peso              |

## Coverage

| Set (size)                    | Member -> proof                                                                                                                     | Unproven             |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| telas desenhadas (8)          | perfil admin ST8 · perfil secretaria ST3 · usuários ST22 · senha ST16 · convidar ST32 · editar ST42 · desativar ST53 · revogar ST56 | -                    |
| passos da URL (7)             | `profile`, `password`, `users`, `invite`, `edit`, `deactivate`, `revoke` ST4                                                        | -                    |
| perfis (4)                    | admin, secretaria, mentor, admin+mentor ST3                                                                                         | -                    |
| regras da senha (5)           | atual vazia, 8, letra e número, espaço, confirmação ST17                                                                            | -                    |
| transições do convite (6)     | criar ST35 · substituir ST38 · expirar ST40 · reenviar pendente e expirado ST55 · revogar ST56                                      | aceitar (fora daqui) |
| rotas só de administrador (6) | todas ST60                                                                                                                          | -                    |

## Swept

O Swept da task vale como está.

## Verification

Rodada 1 (2026-12-22, verificador independente): **FAIL**. Corrigido e refeito no navegador:

- Desativar e Revogar mostravam também um toast de erro falso, porque a lista era relida antes de a URL mudar.
- O foco saía do modal depois de um clique fora com alterações; "Limpar" também perdia o foco.
- Uma busca pendente em Visitantes fechava o modal, e Esc fechava a gaveta que estava atrás.
- Salvar e usar o Voltar do navegador levava a pessoa de volta à página anterior.
- A lista podia ficar no esqueleto sem "Tentar de novo".
- Provas fracas em ST3, ST5, ST12, ST15, ST30, ST53 a ST58, e módulos sem spec próprio.

Ficam só no contrato, porque o mock não as modela: o fim das outras sessões (ST19) e o link anterior que deixa
de valer (ST38, ST55).

Rodada 2 (2026-12-22, mesmo verificador): **PASS**. Os defeitos da rodada 1 foram refeitos no navegador e as
falhas injetadas que sobreviviam agora são pegas. Dois achados de severidade baixa ficam em aberto:

- Em Visitantes, buscar, abrir Configurações e fechar em menos de 0,3 s pode reabrir o modal ou tirar a busca
  da URL.
- Na lista de usuários, "Tentar de novo" e "Limpar busca" deixam o foco fora do modal até o próximo Tab.
