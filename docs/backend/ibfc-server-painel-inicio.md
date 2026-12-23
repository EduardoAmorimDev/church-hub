# ibfc-server: contrato do Início do Painel e da Cobrança

**Status:** proposta, 2026-12-14. O dono do church-hub pediu "o contrato necessário para
funcionar, o que o backend deve ter". Nada disto está implementado no `ibfc-server`, cujo HEAD
levantado é `b76a8ea`. Desde 2026-12-22 o backoffice consome a §3 e o `POST /admin/cobrancas` da §4,
que só o mock responde.

**Para quem:** quem implementa o `ibfc-server`.

**Fontes de produto:**

- Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`): páginas **[INÍCIO] Início** (796:40475) e
  **[GCS] Cobrança de relatório** (808:164).
- Critérios: `.tasks/ibfc-server-home-contracts.md`.

**O que continua valendo:** as convenções de `docs/backend/ibfc-server.md` §3. Envelope
`{ data }` / `{ error, message }`, 204 para "não encontrado", erros de guard no formato do Nest,
datas ISO e semanas `YYYY-MM-DD`. Quando este arquivo virar código, o conteúdo dele entra no
`ibfc-server.md`, que continua sendo a fonte da verdade.

As decisões de produto que ainda faltam estão marcadas com **⚠ Pendente** e reunidas na §9.
Nenhuma rota deve ir ao ar com uma pendência marcada como "bloqueia".

---

## Sumário

1. [Visão geral e papéis](#1-visão-geral-e-papéis)
2. [Regra de atraso](#2-regra-de-atraso)
3. [Atrasados do Início](#3-atrasados-do-início)
4. [Cobranças](#4-cobranças)
5. [Aniversariantes](#5-aniversariantes)
6. [Panorama](#6-panorama)
7. [Solicitações (resumo do card)](#7-solicitações-resumo-do-card)
8. [Perfil e carteira do mentor](#8-perfil-e-carteira-do-mentor)
9. [Pendências de produto](#9-pendências-de-produto)
10. [LGPD e dados sensíveis](#10-lgpd-e-dados-sensíveis)
11. [Ordem sugerida de entrega](#11-ordem-sugerida-de-entrega)

---

## 1. Visão geral e papéis

### Um endpoint por card

Cada card do Início e o Panorama têm um endpoint próprio, e não um agregador. O Figma exige erro
**por card** e **por indicador**, cada um com "Tentar novamente" independente ("Erro geral: cada
card mostra o próprio erro (não há tela de erro única)"). Com um agregador, uma falha derrubaria
todos os cards de uma vez e o retry não teria granularidade.

### Novo papel `mentor`

```ts
enum PapelUsuario {
  LIDER = 'lider',
  ADMIN = 'admin',
  SECRETARIA = 'secretaria',
  MENTOR = 'mentor' // novo
}
```

- O papel é concedido pela rota que já existe, `POST /admin/usuarios/:idPessoa/papeis`
  (substitui os papéis). Ter carteira não dá o papel: o Figma tem o estado "Mentor sem carteira"
  ("O mentor entra antes de o administrador montar a carteira dele").
- A **carteira** do mentor são os GCs em que ele é `id_mentor_pessoa` na tabela que já existe,
  `mentoria_grupo_crescimento`. Um GC pode ter mais de um mentor.
- `PapeisGuard` não muda: ele libera quem tem **qualquer** um dos papéis exigidos.

### Quem acessa o quê

| Rota                                                 | admin       | mentor               | secretaria | lider |
| ---------------------------------------------------- | ----------- | -------------------- | ---------- | ----- |
| `GET /admin/inicio/atrasados`                        | todos       | carteira             | 403        | 403   |
| `POST /admin/cobrancas`                              | todos       | carteira (senão 403) | 403        | 403   |
| `POST /admin/cobrancas/em-massa`                     | todos       | carteira (senão 403) | 403        | 403   |
| `GET /admin/cobrancas/template`                      | sim         | sim                  | 403        | 403   |
| `GET /admin/inicio/aniversariantes`                  | 403         | 403                  | sim        | 403   |
| `POST /admin/inicio/aniversariantes/:id/parabenizar` | 403         | 403                  | sim        | 403   |
| `GET /admin/inicio/panorama`                         | sim         | sim (carteira)       | sim        | 403   |
| `GET /admin/inicio/panorama/:chave`                  | sim         | sim (carteira)       | sim        | 403   |
| `GET /admin/inicio/solicitacoes/resumo`              | perfil + GC | GC da carteira       | perfil     | 403   |
| `GET /admin/mentoria/carteira`                       | 403         | sim                  | 403        | 403   |

"Líder não acessa o Painel": o `lider` recebe 403 em todas as rotas desta página. Uma pessoa com
os papéis `lider` e `admin` entra pelo papel `admin`.

**P5, decidida pelo dono em 2026-12-22 (perfil acumulado).** Vale a maior visibilidade: o escopo é a
**soma** do que cada papel alcança. `admin` e `mentor` vê todos os GCs; `secretaria` e `mentor` vê os
atrasados da carteira e as solicitações de perfil mais as de GC da carteira.

---

## 2. Regra de atraso

Um relatório fica **atrasado a partir do dia seguinte ao dia da reunião do GC** naquela semana,
quando não houve envio. O fuso é `America/Sao_Paulo`.

```text
dataReuniao   = semanaInicio (domingo) + offset(grupo_crescimento.dia_semana)
atrasadoDesde = dataReuniao + 1 dia (00:00)
situacao      = entregue                       se data_envio != null
              = pendente                       se agora < atrasadoDesde
              = atrasado                       se agora >= atrasadoDesde
diasAtraso    = dias corridos de atrasadoDesde até hoje, contando o próprio dia (>= 1)
```

Hoje o backend usa outra regra: `PrazoRelatorio.service.ts:23-38` considera atrasado a partir da
quinta-feira depois do sábado. A regra nova muda `GET /admin/conformidade`,
`RegistrarCobranca`, `CobrarEmMassa` e o app do líder (`GET /home` e
`/relatorios/pendentes`).

**⚠ Pendente P1 (bloqueia).** Falta decidir se o app do líder também passa para a regra nova
(prazo exibido ao líder) ou se só o Painel muda. Decide: Lucas com o Denis.

---

## 3. Atrasados do Início

### `GET /admin/inicio/atrasados` (admin, mentor)

Devolve os GCs atrasados de **todas as semanas**, sem precisar de uma chamada por semana como em
`/admin/conformidade`, mais os números da semana atual. A unidade é o **GC**, nunca o relatório.
O escopo é o papel: admin vê todos os GCs ativos, mentor vê só a carteira.

```ts
type LiderGc = {
  idPessoa: string
  nome: string
  primeiroNome: string
  vinculo: 'lider' | 'em_treinamento'
}

// 200
{
  escopo: {
    tipo: 'todos' | 'carteira'
    totalGcs: number // GCs ativos no escopo; mentor sem carteira = 0
  }
  semanaAtual: {
    semanaInicio: string // YYYY-MM-DD
    semanaFim: string
    gcsEntregues: number
    totalGcs: number
    gcsAindaVaoSeReunir: number // dataReuniao desta semana > hoje
    gcsQueJaSeReuniram: number // dataReuniao desta semana <= hoje
  }
  itens: Array<{
    idGrupoCrescimento: string
    nomeGrupoCrescimento: string
    diaReuniao: DiaSemana // tipo já existente (§6 do doc)
    lideres: LiderGc[] // todos os líderes e líderes em treinamento ativos
    relatoriosAtrasados: Array<{
      idRelatorio: string
      semanaInicio: string
      dataReuniao: string // YYYY-MM-DD
      atrasadoDesde: string // YYYY-MM-DD
    }> // do mais antigo para o mais recente; length >= 1
    diasAtraso: number // do relatório mais antigo
    cobradoHoje: null | {
      idCobranca: string
      porNome: string // quem cobrou (admin ou mentor)
      em: string // ISO com offset
    }
  }>
}
```

**Ordenação de `itens`:** primeiro os não cobrados hoje, depois os cobrados ("chips mostram
primeiro os não cobrados"). Dentro de cada grupo, `diasAtraso` em ordem decrescente e, no
empate, `nomeGrupoCrescimento` em ordem crescente.

**Relatórios que nunca foram gerados.** Hoje um relatório só existe depois do cron
`gerar-semana` ou quando o líder abre `GET /home`. Esta rota precisa considerar também a semana
sem linha em `relatorio`: a resposta inclui o `idRelatorio` criado ou garantido para ela. O
front não deve receber GC atrasado sem relatório.

**Erros:**

- 401 e 403 no formato do guard;
- 403 `"Acesso restrito para este perfil"` para secretaria e líder.

Mentor sem carteira recebe **200** com `escopo.totalGcs = 0` e `itens: []`, nunca 204: o front
usa esse valor para o herói "Sua carteira ainda não tem GCs".

**Como o front usa:**

| Campo                                   | Uso no front                                                            |
| --------------------------------------- | ----------------------------------------------------------------------- |
| `itens.length`                          | número do card                                                          |
| `semanaAtual.gcsEntregues` e `totalGcs` | "Esta semana: 56 de 64 entregaram"                                      |
| `cobradoHoje`                           | "Cobrado hoje por {porNome}", "· 1 cobrado hoje", "Todos cobrados hoje" |
| `relatoriosAtrasados.length > 1`        | chip "2 relatórios"                                                     |
| `diasAtraso`                            | chip "há 3 semanas"; chip em danger quando > 14                         |
| `atrasadoDesde`                         | chip "desde ter"                                                        |
| `gcsAindaVaoSeReunir`                   | "· 2 ainda vão se reunir"                                               |
| `gcsQueJaSeReuniram = 0`                | "Nenhum GC se reuniu ainda nesta semana"                                |

---

## 4. Cobranças

### Regras

- **Só GC atrasado é cobrado** (§2). O que está no prazo nunca é cobrado, nem em lote.
- **A unidade é o GC.** Uma cobrança cobre todos os relatórios atrasados do GC naquele momento:
  gera **um** push por destinatário e grava uma linha em `cobranca` por relatório, com o mesmo
  `idCobranca` de grupo, para continuar compatível com `PATCH /cobrancas/:id/lida`.
- **Destinatários:** todos os `lideres` do GC (líder e líder em treinamento). Hoje
  `RegistrarCobranca.usecase.ts` notifica só `gc.idLider`.
- **Co-mentoria:** a cobrança de qualquer mentor ou do admin marca o GC como `cobradoHoje` para
  todos, até a meia-noite em `America/Sao_Paulo`.
- **Desfazer:** é feito no cliente. O front só chama a rota depois dos 4 s de Desfazer, então o
  backend não precisa de agendamento nem de cancelamento.

### `GET /admin/cobrancas/template` (admin, mentor): muda as variáveis

```ts
// 200
{
  template: string // ex.: "Oi, {{primeiroNomeLider}}! O relatório do GC {{gc}} de {{diaReuniao}} ({{data}}) ainda não chegou. Consegue enviar até amanhã?"
  variaveis: ['{{primeiroNomeLider}}', '{{gc}}', '{{diaReuniao}}', '{{data}}']
  limiteCaracteres: 280
}
```

| Variável                | Troca por                                                                                    | Chip no Figma              |
| ----------------------- | -------------------------------------------------------------------------------------------- | -------------------------- |
| `{{primeiroNomeLider}}` | primeiros nomes dos destinatários, unidos com `", "` e o último com `" e "`                  | `{primeiro nome do líder}` |
| `{{gc}}`                | `nomeGrupoCrescimento`                                                                       | `{GC}`                     |
| `{{diaReuniao}}`        | dia da reunião do relatório **mais antigo**, por extenso e em minúsculas (`terça`, `sábado`) | `{dia da reunião}`         |
| `{{data}}`              | `dataReuniao` do relatório mais antigo, em `dd/MM`                                           | `{data}`                   |

As variáveis antigas (`{{lider}}`, `{{situacao}}` e `{{diasAtraso}}`) continuam sendo trocadas
durante a transição, para não quebrar templates salvos em `COBRANCA_TEMPLATE`.

### `POST /admin/cobrancas` (admin, mentor): cobra um GC

```jsonc
// body
{
  "idGrupoCrescimento": "<id>",
  "mensagem": "Oi, {{primeiroNomeLider}}! …", // obrigatória, 1..280 caracteres antes da troca
  "idsDestinatarios": ["<idPessoa>"] // opcional; padrão = todos os líderes do GC
}
```

O corpo atual, `{ idRelatorio, mensagem?, notificarMentor? }`, continua aceito até o front
migrar. Nesse caso, a rota resolve o GC a partir do relatório.

```ts
// 201
{
  idCobranca: string
  idGrupoCrescimento: string
  idsRelatorios: string[] // todos os relatórios atrasados cobertos
  destinatarios: Array<{ idPessoa: string; nome: string }>
  mensagemEnviada: string // já com as variáveis trocadas
  notificacao: {
    destinatarios: number
    entregues: number
    falhas: number
  }
}
```

| Status | Classe                             | Mensagem                                                                      |
| ------ | ---------------------------------- | ----------------------------------------------------------------------------- |
| 400    | `CobrancaException`                | `"Mensagem da cobrança é obrigatória"` / `"Mensagem acima de 280 caracteres"` |
| 400    | `CobrancaException`                | `"Este GC não tem relatório atrasado"`                                        |
| 400    | `CobrancaException`                | `"Destinatário não é líder deste GC"`                                         |
| 403    | guard / `AcessoNegadoException`    | `"Acesso restrito para este perfil"` / `"GC fora da sua carteira"`            |
| 409    | `CobrancaJaRealizadaHojeException` | `"Cobrado hoje por {nome} às {HH:mm}"`. Só existe se P2 decidir pelo bloqueio |
| 429    | `CobrancaRepetidaException`        | `"Este GC acabou de ser cobrado"`                                             |
| 204    | (vazio)                            | GC inexistente                                                                |

**Limite de repetição (dono, 2026-12-23).** Depois de aceitar uma cobrança, o backend
recusa com **429** outra do mesmo GC por **5 minutos**. O front desabilita "Cobrar" até a requisição
terminar, mas não sabe se uma resposta perdida ou fora do contrato chegou a cobrar, e nesse caso
deixa reenviar.

- O limite é por GC, para qualquer pessoa, papel ou formato de corpo.
- Só uma cobrança aceita conta: uma falha pode ser reenviada na hora, e a recusa não reinicia o prazo.
- As validações (400 e 403) vêm antes do limite.
- A checagem e o registro são atômicos: de duas requisições ao mesmo tempo, só uma cobra.
- Com o 429, o front avisa que o GC acabou de ser cobrado, lê a lista de novo e não oferece reenvio.
- É independente do P2, que trata do limite por dia.

O 400 de mensagem vazia **substitui** o comportamento atual, em que a mensagem vazia usa o
template. A partir de agora o front sempre envia o texto.

### `POST /admin/cobrancas/em-massa` (admin, mentor): cobra vários GCs

```jsonc
// body
{
  "idsGruposCrescimento": ["<id>", "<id>"], // 1..N, os marcados no modal
  "mensagem": "Oi, {{primeiroNomeLider}}! …" // trocada por GC
}
```

```ts
// 200 (mesmo com falha parcial; o front reabre o modal só com os que falharam)
{
  resultados: Array<{
    idGrupoCrescimento: string
    status: 'cobrado' | 'ignorado' | 'falhou'
    idCobranca?: string // quando 'cobrado'
    motivo?: string // quando 'ignorado' ou 'falhou', ex.: "Este GC não tem relatório atrasado"
  }>
}
```

- Não usa mais a "semana": cobra exatamente os GCs informados, cada um pela regra de "Cobrar um
  GC".
- Um GC fora da carteira do mentor faz a requisição inteira responder **403**. Nesse caso nada é
  cobrado.
- Um GC cobrado há menos de 5 minutos volta como `ignorado`, com o motivo "Este GC acabou de ser
  cobrado".
- Um GC que deixou de estar atrasado entre a abertura do modal e o envio volta como `ignorado`.

**⚠ Pendente P2 (bloqueia).** O limite de uma cobrança por GC por dia é 🟡 no Figma. Há duas
opções:

- **(a)** a segunda cobrança do dia responde 409 (e `ignorado` no lote);
- **(b)** a segunda cobrança passa, e o modal mostra o alerta Attention "Cobrado hoje por {nome}
  às {hora}".

Decide: Lucas com o Denis. Sem a decisão, implementar (b), que não muda o comportamento atual.

### Push

`LogNotificacaoPushService` só grava log. Enquanto o provedor real não estiver ligado, a
cobrança fica registrada, mas **nenhuma notificação chega ao líder**. Isso bloqueia o go-live,
não o desenvolvimento.

---

## 5. Aniversariantes

### `GET /admin/inicio/aniversariantes` (secretaria)

São os aniversariantes de **hoje** (`America/Sao_Paulo`) entre as pessoas com `status` ativo.
Quem nasceu em 29/02 aparece em 28/02 nos anos não bissextos.

```ts
// 200
{
  totais: {
    hoje: number // todos os aniversariantes
    acionaveis: number // com telefone; base de "N de M parabenizados"
    parabenizados: number
    semTelefone: number
  }
  itens: Array<{
    idPessoa: string
    nome: string
    nomeGrupoCrescimento: string | null
    idade: number
    linkWhatsApp: string | null // VO LinkWhatsApp existente (wa.me/<telefone>); null = sem telefone
    parabenizado: null | { porNome: string; em: string }
  }> // sem telefone por último; depois nome em ordem crescente
}
```

- A **data de nascimento não é exposta**, só `idade`. O telefone só aparece dentro de
  `linkWhatsApp` (minimização, §10).
- Sem aniversariantes hoje, a rota responde `200` com `itens: []` e o front não renderiza o card.

### `POST /admin/inicio/aniversariantes/:idPessoa/parabenizar` (secretaria)

O front chama esta rota quando a secretária toca em "WhatsApp". A rota é idempotente no mesmo
dia: uma segunda chamada devolve a marca que já existe.

```ts
// 200
{
  idPessoa: string
  parabenizado: {
    porNome: string
    em: string
  }
}
```

- 400 `BusinessException` `"Hoje não é aniversário desta pessoa"`
- 204 quando a pessoa não existe

**Armazenamento:** a marca é **por pessoa e por dia**, compartilhada entre todas as pessoas com
papel secretaria. Uma tabela nova `parabenizacao (id_pessoa, data, id_autor, criado_em)` com
`UNIQUE (id_pessoa, data)` atende. "Zera à meia-noite" sai de graça: a leitura filtra
`data = hoje`.

**⚠ Pendente P3.** A marca compartilhada que zera à meia-noite é 🟡 no Figma. Decide: Lucas com
o Denis.

---

## 6. Panorama

### `GET /admin/inicio/panorama` (admin, mentor, secretaria)

Devolve o resumo dos 4 indicadores **do papel**, na ordem do Figma. Um indicador que falha volta
com `estado: 'erro'`, e os outros continuam com valor.

```ts
type IndicadorChave =
  | 'membrosSemGc'
  | 'presencaMedia8Semanas'
  | 'muitasFaltas'
  | 'visitantesNaSemana'
  | 'participantes'
  | 'aniversariantesNaSemana'
  | 'novosMembrosNoMes'

type Indicador = {
  chave: IndicadorChave
  rotulo: string // "Membros sem GC", "Presença média (8 semanas)", …
  estado: 'ok' | 'coletando' | 'erro'
  valor: number | null // null quando 'coletando' ou 'erro'
  unidade: 'contagem' | 'percentual'
  progresso?: {
    // só quando 'coletando'
    atual: number
    meta: number
    unidade: 'semanas' | 'encontros'
  }
}

// 200
{ indicadores: Indicador[] } // sempre 4, na ordem do papel
```

| Papel      | Indicadores, nesta ordem                                                             |
| ---------- | ------------------------------------------------------------------------------------ |
| admin      | `membrosSemGc`, `presencaMedia8Semanas`, `muitasFaltas`, `visitantesNaSemana`        |
| mentor     | `presencaMedia8Semanas`, `muitasFaltas`, `visitantesNaSemana`, `participantes`       |
| secretaria | `membrosSemGc`, `visitantesNaSemana`, `aniversariantesNaSemana`, `novosMembrosNoMes` |

### `GET /admin/inicio/panorama/:chave` (mesmos papéis)

Devolve o indicador e **exatamente o conjunto contado**. O drawer em modo lista usa esta rota, e
o "Tentar novamente" de um único indicador também. Uma `chave` fora do conjunto do papel
responde 403.

```ts
// 200
{ indicador: Indicador; itens: ItemIndicador[] } // itens = [] quando 'coletando'
```

| Chave                     | Definição                                                                                                         | Item                                                                                                     | Ordem                      |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------- |
| `membrosSemGc`            | pessoas ativas, membros, sem vínculo ativo em `participante_grupo_crescimento`                                    | `{ idPessoa, nome }`                                                                                     | nome                       |
| `presencaMedia8Semanas`   | por GC, `presentes / (presentes + ausentes)` dos relatórios entregues nas últimas 8 semanas. ⚠ P4: média do valor | `{ idGrupoCrescimento, nomeGrupoCrescimento, percentual, encontros }`                                    | `percentual` crescente     |
| `muitasFaltas`            | pessoas com presença < 70% nos últimos 10 encontros do GC ("mesma regra do App")                                  | `{ idPessoa, nome, nomeGrupoCrescimento, presencas, encontros: 10 }`                                     | `presencas` crescente      |
| `visitantesNaSemana`      | ⚠ P4: definição pendente                                                                                          | `{ idPessoa, nome, nomeGrupoCrescimento }`                                                               | nome                       |
| `participantes`           | participantes ativos dos GCs da carteira                                                                          | `{ idGrupoCrescimento, nomeGrupoCrescimento, total, pessoas: [{ idPessoa, nome, vinculo }] }` (agrupado) | GC, depois vínculo e nome  |
| `aniversariantesNaSemana` | aniversário entre domingo e sábado da semana atual, pessoas ativas                                                | `{ idPessoa, nome, nomeGrupoCrescimento, diaMes: 'dd/MM' }`                                              | `diaMes`                   |
| `novosMembrosNoMes`       | ingresso no mês corrente. ⚠ P4: qual campo é "data de ingresso"                                                   | `{ idPessoa, nome, dataIngresso }`                                                                       | `dataIngresso` decrescente |

**"Coletando" (não é erro):**

| Indicador               | Quando                                              | `progresso`                                              | Valor no front                           |
| ----------------------- | --------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------- |
| `presencaMedia8Semanas` | menos de 8 semanas com relatório entregue no escopo | `{ atual: semanasComDado, meta: 8, unidade: 'semanas' }` | "—" e "Coletando dados · 3 de 8 semanas" |
| `muitasFaltas`          | menos de 10 encontros registrados no escopo         | `{ atual: encontros, meta: 10, unidade: 'encontros' }`   | "—" e "· 3 de 10 encontros"              |

Para o mentor, todos os indicadores consideram só os GCs da carteira. Sem carteira, presença e
faltas ficam em `coletando` com `atual: 0`, e visitantes e participantes ficam em `0`, como no
Figma "Mentor sem carteira".

---

## 7. Solicitações (resumo do card)

O domínio "solicitação" ainda não existe: hoje `PATCH /perfil/contato` aplica a mudança direto.
O fluxo completo (aprovar, recusar, lote e detalhe) está na página Figma **[INÍCIO]
Solicitações** (803:1167) e tem contrato próprio, `ibfc-server-solicitacoes.md`. Aqui fica só o que
o card do Início lê.

### `GET /admin/inicio/solicitacoes/resumo` (admin, mentor, secretaria)

```ts
// 200
{
  total: number
  dePerfil: number // admin e secretaria
  deGc: number // admin e mentor (mentor: GCs da carteira)
  maisAntigaHaDias: number | null
  aprovaveisEmLote: number // pedidos de um campo só
  primeiras: Array<{
    // até 3, para os chips e os avatares
    idSolicitacao: string
    tipo: 'perfil' | 'gc'
    titulo: string // nome da pessoa ou do GC
    campo: string // "Telefone", "Profissão", "Horário"
  }>
}
```

O título do card muda por papel: "Solicitações para aprovar" (admin), "Edições de GC para
aprovar" (mentor) e "Alterações de perfil para aprovar" (secretaria). Uma solicitação com mais
de 7 dias deixa o contexto em atenção no front.

---

## 8. Perfil e carteira do mentor

### `GET /perfil`: acrescenta `papeis`

```ts
// 200
{ id, nome, email, telefone, gc, papeis: PapelUsuario[] } // novo: papeis
```

Com isso, o backoffice deixa de decodificar o JWT sem validar a assinatura para descobrir o papel
(`apps/backoffice/app/api/profile/route.ts`).

### `GET /admin/mentoria/carteira` (mentor)

```ts
// 200 (lista vazia quando o mentor ainda não tem carteira; nunca 204)
{
  gcs: Array<{
    idGrupoCrescimento: string
    nomeGrupoCrescimento: string
    diaReuniao: DiaSemana
  }>
}
```

O administrador **monta** a carteira em Configurações, com a rota proposta em
`ibfc-server-configuracoes.md` §6. Até ela existir, a carteira é preenchida direto em
`mentoria_grupo_crescimento`.

---

## 9. Pendências de produto

| #   | Bloqueia     | Pendência                                                                                                               | Decide            | Enquanto isso                        |
| --- | ------------ | ----------------------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------ |
| P1  | sim          | Regra de atraso "dia seguinte à reunião" também no app do líder?                                                        | Lucas com o Denis | o Painel não muda de regra           |
| P2  | sim          | Limite de uma cobrança por GC por dia: (a) 409 ou (b) só aviso                                                          | Lucas com o Denis | (b)                                  |
| P3  | não          | "Parabenizado" compartilhado entre as secretarias e zerado à meia-noite                                                 | Lucas com o Denis | como na §5                           |
| P4  | sim (C5)     | Definições: "Visitantes na semana", fórmula da presença média (média por GC ou ponderada) e campo da "data de ingresso" | Lucas com o Denis | indicadores sem definição ficam fora |
| P5  | não          | Perfil acumulado: decidida em 2026-12-22, vale a soma dos acessos (§1)                                                  | Dono              | soma dos acessos                     |
| P6  | go-live      | Provedor real de push no lugar de `LogNotificacaoPushService`                                                           | backend           | cobrança registrada, sem notificação |
| P7  | go-live (§5) | Validação LGPD de aniversariantes (idade e telefone via `wa.me`)                                                        | DPO / Jurídico    | §5 não vai ao ar                     |
| P8  | não          | Limite de repetição da cobrança do mesmo GC: decidido em 2026-12-23, 5 minutos (§4)                                     | Dono              | 5 minutos                            |

---

## 10. LGPD e dados sensíveis

O backend guarda dados de membros de igreja. Pela LGPD (Lei 13.709/2018, art. 5º, II), a
filiação religiosa é dado pessoal sensível. Este contrato foi desenhado com **minimização**:

- **Aniversariantes:** expõem a idade, nunca a data de nascimento. O telefone aparece só dentro
  de `linkWhatsApp`, e só para a secretaria.
- **Listas do Panorama:** trazem nome e GC. Nenhum documento, endereço ou contato.
- **Escopo:** é aplicado no backend (carteira do mentor e conjunto de indicadores do papel), não
  só no front.
- `/core/pessoas` continua sem autenticação (doc §10 item 2). Essa é uma pendência à parte, e
  nenhuma rota daqui deve depender dela.

**Recomendação:** validar §5 e §6 com o DPO / Jurídico antes de ir ao ar. Também é preciso
decidir se o acesso a essas listas deve ser auditado (quem leu, quando), algo que hoje não
existe.

---

## 11. Ordem sugerida de entrega

1. **§2 regra de atraso + §3 atrasados + §4 cobranças.** Destrava o card de atrasados do admin e
   a cobrança na regra do produto, com "cobrado hoje". Depende de P1 e P2.
2. **§8 papel `mentor`, carteira e `papeis` no `/perfil`.** Destrava a visão do mentor em §3 e
   §4.
3. **§6 Panorama.** Depende de P4.
4. **§5 aniversariantes.** Depende de P7.
5. **§7 solicitações.** Depende do contrato `ibfc-server-solicitacoes.md`.

A cada entrega, o front troca o que hoje é provisório. Em `.tasks/home.md`, sai a janela de K
semanas sobre `/admin/conformidade`. Em `.tasks/report-nudge.md`, saem o POST por `idRelatorio`,
o envio só de "{primeiro nome do líder}" e "{GC}" e o modal com um líder só.
