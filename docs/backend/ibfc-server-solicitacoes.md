# ibfc-server: contrato de Solicitações do Painel

**Status:** proposta, 2026-12-15. Nada disto está implementado no `ibfc-server`. A tela do
backoffice existe e roda sobre o mock json-server (`apps/backoffice/mock/`), que responde este
contrato; com o backend real ela só funciona depois que ele o implementar.

**Para quem:** quem implementa o `ibfc-server`.

**Fontes de produto:**

- Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página **[INÍCIO] Solicitações** (803:1167).
- Critérios: `.tasks/change-requests.md`. Regras: `docs/domain/change_requests.md`.

**O que continua valendo:** as convenções de `docs/backend/ibfc-server.md` §3: envelope `{ data }` /
`{ error, message }`, 204 para "não encontrado", erros de guard no formato do Nest e paginação pelos
cabeçalhos `pagination-total` e `pagination-page`. Os tipos `DiaSemana` e `Endereco` são os da §6
daquele arquivo. Quando esta proposta virar código, o conteúdo entra no `ibfc-server.md`, que
continua sendo a fonte da verdade.

Pendências estão marcadas com **⚠ Pendente** e reunidas na §8.

---

## 1. Visão geral e papéis

Uma **solicitação** é o pedido de alteração de um ou mais campos do cadastro de uma pessoa
(`perfil`) ou de um GC (`gc`), feito pelo App. Ela nasce `pendente` e é decidida **uma vez só**: a
decisão aprova alguns campos, recusa os outros e fecha o pedido inteiro.

| Rota                                              | admin       | secretaria | mentor         | lider |
| ------------------------------------------------- | ----------- | ---------- | -------------- | ----- |
| `GET /admin/inicio/solicitacoes/resumo`           | perfil + GC | perfil     | GC da carteira | 403   |
| `GET /admin/solicitacoes`                         | perfil + GC | perfil     | GC da carteira | 403   |
| `GET /admin/solicitacoes/:idSolicitacao`          | perfil + GC | perfil     | GC da carteira | 403   |
| `POST /admin/solicitacoes/:idSolicitacao/decisao` | perfil + GC | perfil     | GC da carteira | 403   |
| `POST /admin/solicitacoes/aprovar`                | perfil + GC | perfil     | GC da carteira | 403   |

- O escopo é aplicado no backend. A lista traz só o que o papel alcança; uma solicitação fora do
  escopo responde `403` nas rotas com `:idSolicitacao`.
- O papel `mentor` e a carteira estão propostos em `ibfc-server-painel-inicio.md` §1 e §8. Quem é
  `admin` e `mentor` tem o escopo de `admin`; quem é `secretaria` e `mentor` tem os pedidos de perfil
  e os de GC da carteira (P5 daquele arquivo).
- O resumo do card do Início está na §7 de `ibfc-server-painel-inicio.md` e não muda.

## 2. A solicitação

```ts
type Solicitacao = {
  idSolicitacao: string
  tipo: 'perfil' | 'gc'
  titulo: string // nome da pessoa ou do GC
  solicitante: {
    nome: string
    propriaPessoa: boolean // true quando a pessoa pediu a alteração do próprio perfil
  }
  enviadaEm: string // ISO com offset
  alteracoes: Alteracao[] // 1 ou mais, um item por campo
  decisao: Decisao | null // null enquanto pendente
}

type Alteracao = {
  alteradoNoPainelEm: string | null // ISO; só quando o campo mudou no Painel depois de enviadaEm
} & (
  | {
      campo: 'telefone' | 'email' | 'profissao' | 'dataNascimento'
      atual: string | null
      novo: string | null
    }
  | { campo: 'endereco'; atual: Endereco | null; novo: Endereco | null }
  | {
      campo: 'estadoCivil'
      atual: EstadoCivil | null
      novo: EstadoCivil | null
    }
  | { campo: 'diaHorario'; atual: DiaHorario; novo: DiaHorario }
)

type EstadoCivil = {
  estado: string // texto de exibição, ex.: "Casada"
  conjuge: { idPessoa: string; nome: string } | null
}
type DiaHorario = { diaSemana: DiaSemana; hora: string } // "HH:mm"

type Decisao = {
  resultado: 'aprovada' | 'recusada' | 'parcial'
  camposAprovados: Campo[]
  motivo: string | null // null só quando tudo foi aprovado
  decididaPor: string // nome
  decididaEm: string // ISO com offset
}

type Campo = Alteracao['campo']
```

- **Formatos:** `telefone` só com dígitos e DDD; `dataNascimento` em `YYYY-MM-DD`. O front formata e
  destaca só a parte que mudou, por isso os valores vêm tipados, e não como texto pronto.
- **`null`:** em `atual`, o campo está vazio; em `novo`, o pedido remove o valor.
- **`atual` de um pedido pendente** é o valor do cadastro **na hora da consulta**, e não o de quando o
  pedido foi feito. **De um pedido decidido**, é o valor que valia no momento da decisão: o
  histórico não muda depois.
- **`diaHorario`** é um campo só, mesmo quando mudam o dia e a hora.
- `alteradoNoPainelEm` exige que o backend guarde quando cada campo mudou, o que hoje não existe.

## 3. `GET /admin/solicitacoes`

| Parâmetro       | Efeito                                                              |
| --------------- | ------------------------------------------------------------------- |
| `situacao`      | `pendente` (padrão) ou `decidida`                                   |
| `busca`         | parte do `titulo`, sem diferenciar maiúsculas nem acentos; opcional |
| `page`, `limit` | padrão `1` e `20`; `limit` de no máximo `100`                       |

Ordem: `pendente` por `enviadaEm` asc (a mais antiga primeiro); `decidida` por `decididaEm` desc.

```ts
// 200, com pagination-total e pagination-page; lista vazia quando não há nada
Solicitacao[]
```

- `400 BusinessException`: `"Situação inválida"`.

## 4. `GET /admin/solicitacoes/:idSolicitacao`

```ts
// 200; inexistente → 204; fora do escopo → 403
Solicitacao & {
  subtitulo: string | null // perfil: "Membro · GC Exemplo", só com o que existir
  origem: 'app'
}
```

## 5. `POST /admin/solicitacoes/:idSolicitacao/decisao`

Serve para aprovar, recusar e aprovar em parte. O campo do pedido que não está em
`camposAprovados` é recusado com o `motivo`.

```jsonc
{
  "camposAprovados": ["telefone", "dataNascimento"], // vazio = recusar tudo
  "motivo": "O dado informado não existe" // null quando todos os campos são aprovados
}
```

- Sucesso: `200` com a `Solicitacao` decidida. Inexistente → `204`. Fora do escopo → `403`.
- **Tudo ou nada:** gravar os campos aprovados, criar o vínculo de cônjuge nos dois cadastros e fechar
  o pedido acontecem numa transação só.
- **Uma vez só:** a troca de `pendente` para decidida é condicional no banco. A segunda decisão, de
  outra pessoa ou de um reenvio, recebe `409` e não grava nada.
- Depois de gravar, o backend avisa quem pediu, com o resultado e o motivo. Uma falha no aviso não
  desfaz a decisão.

| Status | `error`                          | `message`                                  |
| ------ | -------------------------------- | ------------------------------------------ |
| 400    | `BusinessException`              | `"Informe o motivo da recusa."`            |
| 400    | `BusinessException`              | `"O motivo tem no máximo 280 caracteres."` |
| 400    | `BusinessException`              | `"Campo não faz parte da solicitação."`    |
| 409    | `SolicitacaoJaDecididaException` | `"Esta solicitação já foi decidida."`      |
| 409    | `EmailEmUsoException`            | `"Este e-mail já está em uso"` (já existe) |

**E-mail é login.** Hoje `PATCH /perfil/contato` também troca o e-mail da credencial, que passa a ser
o novo login. Aprovar `email` precisa fazer o mesmo. **⚠ Pendente P3:** o que acontece ao aprovar a
**remoção** do e-mail de quem tem credencial.

## 6. `POST /admin/solicitacoes/aprovar`

Aprova vários pedidos **de um campo só**. Não existe recusa em lote.

```jsonc
{ "idsSolicitacao": ["<id>", "<id>"] } // de 1 a 100
```

```ts
// 200, mesmo quando parte falha
{
  aprovadas: string[] // idSolicitacao
  falhas: Array<{ idSolicitacao: string; mensagem: string }>
}
```

- Cada pedido é uma transação própria, com as regras da §5: um que falha não desfaz os outros.
- Vira item de `falhas`, e não erro da chamada: pedido já decidido, inexistente, fora do escopo, com
  e-mail em uso ou com mais de um campo (`"Pedidos de vários campos são revisados um a um."`).
- `400 BusinessException`: `"Informe de 1 a 100 solicitações."`.

## 7. O que muda no App

- O App passa a **criar** uma solicitação, em vez de aplicar a mudança. Isso muda
  `PATCH /perfil/contato`, que hoje grava telefone e e-mail direto, e pede rotas novas para os outros
  campos e para o GC. O contrato dessas rotas é do App e não está aqui.
- A foto fica de fora: a foto oficial nunca é substituída pela do App (Figma, Escopo).

**⚠ Pendente P2:** quais campos passam a gerar solicitação.

## 8. Pendências

| #   | Bloqueia | Pendência                                                                                                 | Quem decide       |
| --- | -------- | --------------------------------------------------------------------------------------------------------- | ----------------- |
| P1  | go-live  | Validação LGPD (§9): acesso por campo, retenção do histórico e motivo em texto livre                      | DPO / Jurídico    |
| P2  | go-live  | Campos que geram solicitação e a mudança de `PATCH /perfil/contato`                                       | Produto e backend |
| P3  | não      | Aprovar a remoção do e-mail de quem usa o e-mail como login. Sugestão: recusar com 400                    | Produto e backend |
| P4  | go-live  | Provedor real de push no lugar de `LogNotificacaoPushService` (P6 de `ibfc-server-painel-inicio.md`)      | Backend           |
| P5  | não      | Alguém pode decidir o próprio pedido, ou o mentor a edição do GC em que é líder? Sem trava nesta proposta | Produto           |
| P6  | não      | O acúmulo de 961 pendências do InChurch na migração                                                       | Lucas com o Denis |

## 9. LGPD

As respostas trazem contato, endereço, nascimento, estado civil e cônjuge de membros de uma igreja. A
filiação religiosa é dado pessoal sensível (Lei 13.709/2018, art. 5º, II).

- As rotas exigem JWT com papel; nenhuma é pública.
- Logs não registram corpo de requisição nem de resposta, inclusive o `motivo`.
- O histórico guarda valores antigos e novos. **O prazo de retenção não está definido** (P1).
- `conjuge` expõe uma segunda pessoa, que não fez o pedido.

**Recomendação:** validar com DPO e Jurídico antes de ir ao ar.
