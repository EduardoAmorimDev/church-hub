# Acesso ao Painel: login, senha e convite

Profile: `ui` · handoff: on, um lote (as telas dividem a mesma coluna, as mesmas ações e o mesmo mock; ~70k).

Sources:

- `.tasks/sign-in.md`: critérios 1 a 45, Decided, Out of scope e Unresolved (os defaults em aberto valem).
- Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página 845:167. **Binding para a interface**: as 17 telas do
  desktop e o login do mobile, abertos em 2026-12-22 pelo Figma MCP, com contexto e captura. Tablet e resto do
  mobile não foram abertos: seguem a nota 8 de 845:188.
- `docs/backend/ibfc-server-acesso.md`: **binding para as rotas**.
- Dono, 2026-12-22 (conversa): as nove decisões, que vencem o Figma onde diferem.

## Out of scope

O Out of scope da task.

## Landing

Toca só `apps/backoffice`: `proxy.ts`, `lib/{http,returnPath,passwordPolicy,panelRoles}`, `app/actions/{auth,access}`,
`app/(access)/` e o mock. Reusa `Alert`, `TextField`, `Button`, `Logo`, `Typography`, `readBackendSession` e
`saveSession`.

| One-way door                       | Literal shape                                                                   | Alternative rejected                                                |
| ---------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Mudanças no contrato               | as de `.tasks/sign-in.md` Decided e Surface                                     | as de lá                                                            |
| Endereços públicos                 | `/forgot-password`, `/reset-password?token=`, `/invite?token=`, fora do `proxy` | passos dentro de `/login`: o e-mail precisa de um endereço por link |
| Parâmetros do login                | `from=<caminho>`, `session=expired`, `password=changed`                         | guardar no navegador: não sobrevive ao redirecionamento do `proxy`  |
| Ações de acesso são Server Actions | `app/actions/access` devolve `{ kind: … }`, como `login`                        | rota em `app/api`: `apiFetch` trata todo 401 como sessão vencida    |

- Nada mais aqui é difícil de reverter.

## Test policy (proposta: o repo não declara)

| Código                                    | Provas                     | Cobertura                                 |
| ----------------------------------------- | -------------------------- | ----------------------------------------- |
| Decide na ação do servidor, `proxy`, mock | a ação ou rota e o formato | um caso por entrada aceita, recusa e erro |
| Decide na tela                            | render com Testing Library | um caso por ramo                          |
| Helper puro (`lib/`)                      | spec próprio               | um caso por linha da tabela               |

## Checks

`SI<n>` prova o critério `<n>` da task. Prova: `npm test -w web -- <arquivo> -t "SI<n> "`. Arquivos, em
`apps/backoffice/`: **login** `app/(access)/login/LoginPage/LoginPage.spec.tsx` · **rota-login**
`app/(access)/login/page.spec.tsx` · **esqueci** `app/(access)/forgot-password/ForgotPasswordPage/*.spec.tsx` ·
**nova** `app/(access)/reset-password/` (página e tela) · **convite** `app/(access)/invite/` (página e tela) · **auth**
`app/actions/auth/auth.spec.ts` · **access** `app/actions/access/access.spec.ts` · **proxy** `proxy.spec.ts` ·
**retorno** `lib/returnPath/returnPath.spec.ts` · **http** `lib/http/http.spec.ts` · **senha**
`lib/passwordPolicy/passwordPolicy.spec.ts` · **papéis** `lib/panelRoles/panelRoles.spec.ts` · **mock**
`mock/handlers/handlers.spec.ts` · **contrato** `mock/contract.spec.ts`.

| Slice       | Checks e provas                                                                                                                                    |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Entrar    | SI1 login · SI2 `app/(access)/AccessPage/AccessPage.spec.tsx` e navegador · SI3, SI4 login · SI5 auth · SI6 auth, access                           |
| 2 Erros     | SI7 auth, login · SI8 auth, login, mock · SI9 auth, login, mock · SI10 login · SI11 auth, login · SI12 login · SI13 auth, login · SI14, SI45 login |
| 3 Esqueci   | SI15 login, esqueci · SI16 access, esqueci, mock · SI17 access · SI18, SI19 esqueci                                                                |
| 4 Nova      | SI20 nova · SI21 access, nova, rota-login · SI22 access, nova, mock                                                                                |
| 5 Voltar    | SI23 proxy, http, auth, retorno · SI24 rota-login, login, proxy · SI25 retorno, auth                                                               |
| 6 Convite   | SI26 convite · SI27 papéis, convite · SI28, SI29 convite · SI30 access, contrato · SI31 a SI34 access, convite, mock · SI35, SI36 access, convite  |
| 7 Garantias | SI37 senha, nova, convite · SI38 access, nova, convite · SI39, SI40 esqueci, nova, convite · SI41 nova, convite · SI42, SI43 proxy · SI44 access   |

## Screens (ui)

| Screen               | Copy and elements | Arrangement                                                     | Visual unproven   |
| -------------------- | ----------------- | --------------------------------------------------------------- | ----------------- |
| Login (e preenchido) | SI1               | logo, título, descrição, campos, Entrar, Esqueci; sem cartão    | espaço, cor, peso |
| Entrando             | SI4               | o mesmo botão, desabilitado, sem ícone                          | cor               |
| Credencial           | SI7               | alerta entre o cabeçalho e os campos                            | espaço, cor       |
| 4ª tentativa         | SI8               | alerta de atenção no mesmo lugar                                | espaço, cor       |
| Bloqueado            | SI9, SI10         | ação dentro do alerta; Entrar desabilitado                      | espaço, cor       |
| Sem rede             | SI12              | alerta no mesmo lugar, campos preenchidos                       | espaço, cor       |
| Sessão expirada      | SI24              | alerta de atenção no mesmo lugar                                | espaço, cor       |
| Senha alterada       | SI21              | alerta de sucesso no mesmo lugar                                | espaço, cor       |
| Esqueci minha senha  | SI15              | um campo; Voltar com seta, à esquerda                           | espaço, cor, peso |
| Link enviado         | SI16, SI18        | duas frases; botão antes de Voltar; sem campo                   | espaço, cor, peso |
| Nova senha           | SI20              | dois campos, sem Voltar                                         | espaço, cor, peso |
| Link expirado        | SI22              | Enviar novo link antes de Voltar                                | espaço, cor, peso |
| Criar acesso         | SI26, SI27        | aviso do papel antes dos campos; e-mail, nome, senha, confirmar | espaço, cor, peso |
| Convite expirado     | SI31              | título, frase, um botão                                         | espaço, cor, peso |
| Convite já usado     | SI32              | título, frase, um botão                                         | espaço, cor, peso |
| Convite cancelado    | SI33              | título, frase, um botão                                         | espaço, cor, peso |

## Coverage

| Set (size)                   | Member -> proof                                                                                                                                                                                                                                             | Unproven |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| telas desenhadas (17)        | login SI1 · preenchido SI1 · entrando SI4 · credencial SI7 · 4ª SI8 · bloqueado SI9 · sem rede SI12 · sessão SI24 · alterada SI21 · esqueci SI15 · enviado SI16 · nova SI20 · link expirado SI22 · criar SI26 · expirado SI31 · usado SI32 · cancelado SI33 | -        |
| falhas do login (6)          | credencial SI7 · última tentativa SI8 · bloqueio com hora SI9 · bloqueio sem hora SI11 · sem rede SI12 · servidor SI13                                                                                                                                      | -        |
| estados do link de senha (4) | válido SI20 · vencido, usado, inválido SI22                                                                                                                                                                                                                 | -        |
| estados do convite (5)       | válido SI26 · vencido SI31 · usado SI32 · cancelado SI33 · inválido SI34                                                                                                                                                                                    | -        |
| regras da senha (4)          | 8, letra e número, espaço, confirmação SI37                                                                                                                                                                                                                 | -        |
| páginas públicas (4)         | `/login`, `/forgot-password`, `/reset-password`, `/invite` SI42                                                                                                                                                                                             | -        |

- Checks que nomeiam status ou formato: SI7 a SI11, SI13, SI17, SI22, SI30 a SI36, SI38, SI44, cada um com prova na ação que lê
  a resposta.

## Swept

O Swept da task vale como está.

## Verification

Rodada 1 (2026-12-22, verificador independente): **FAIL**. Corrigido e refeito no navegador:

- Um envio antes da hidratação punha a senha na URL e no log: os formulários agora são `post`.
- Com o relógio do computador errado, o bloqueio não aparecia ou durava demais: a espera vem do servidor.
- Um segundo clique depois do sucesso enviava de novo.
- "Tentar de novo" perdia o foco.
- A ordem dos elementos e o filtro de log (SI43) não tinham prova.

Rodada 2: **FAIL**, com 44 de 44 provados. A prova do foco era fraca, e um redirecionamento de volta ao login
travava a tela; agora ela é liberada em 10 s.

Rodada 3: **PASS**, 44 de 44. No total, as falhas que sobreviveram nas rodadas 1 e 2 agora são pegas.

SI45 entrou depois da rodada 3, a pedido do dono: tem teste e foi conferido no navegador pelo autor, sem nova rodada
do verificador independente.

Fica em aberto:

- Não verificados: build de produção, `ibfc-server` real e leitor de tela.
- Tablet e o resto do mobile não têm captura do Figma para comparar; foram conferidos pela regra da nota 8.
