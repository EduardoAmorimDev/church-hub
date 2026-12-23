# ibfc-server: contrato de Visitantes do Painel

**Status:** proposta, 2026-12-15. Nada disto está implementado no `ibfc-server`. O backoffice
constrói a tela sobre o mock json-server (`apps/backoffice/mock/`), que responde exatamente este
contrato; em produção a aba só funciona depois que o backend o implementar.

**Para quem:** quem implementa o `ibfc-server`.

**Fontes de produto:**

- Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página **[PESSOAS] Visitantes** (736:20).
- Critérios: `.tasks/visitors.md`.

**O que continua valendo:** as convenções de `docs/backend/ibfc-server.md` §3: envelope
`{ data }` / `{ error, message }`, 204 para "não encontrado", erros de guard no formato do Nest,
paginação pelos cabeçalhos `pagination-total` e `pagination-page`, datas `YYYY-MM-DD`. Quando
este arquivo virar código, o conteúdo entra no `ibfc-server.md`, que continua sendo a fonte da
verdade.

Pendências de produto estão marcadas com **⚠ Pendente** e reunidas na §7.

---

## 1. Visão geral e papéis

O Painel lista **todos** os visitantes, mostra o detalhe, cadastra quem chega pelo culto e
edita. Não existe fila de revisão no Painel: a duplicata se resolve no App (decisão de produto de
nov/2026, Figma nota 789:42738).

**Muda:** o `GET /admin/visitantes` de hoje (fila de revisão com `possiveisDuplicatas`, §7 do
`ibfc-server.md`) é substituído pelo da §2. Nenhuma tela do Painel consome a fila; o App do líder
não chama rotas `/admin`. `POST /admin/visitantes/:id/confirmar` e `/fundir` não mudam.

| Rota                                | admin | secretaria | mentor                       |
| ----------------------------------- | ----- | ---------- | ---------------------------- |
| `GET /admin/visitantes`             | todos | todos      | ⚠ só a carteira (fora da V1) |
| `GET /admin/visitantes/:idPessoa`   | sim   | sim        | ⚠ só a carteira (fora da V1) |
| `GET /admin/visitantes/duplicatas`  | sim   | sim        | não                          |
| `POST /admin/visitantes`            | sim   | sim        | não                          |
| `PATCH /admin/visitantes/:idPessoa` | sim   | sim        | não                          |
| `GET /admin/grupos-crescimento`     | sim   | sim        | ⚠ (fora da V1)               |

O papel `mentor` e a carteira estão propostos em `ibfc-server-painel-inicio.md` §1 e §8; a visão
do mentor em Visitantes (leitura, só GC de interesse na carteira) usa a mesma carteira e fica
para depois.

## 2. `GET /admin/visitantes`

Query string, todos opcionais:

| Parâmetro           | Efeito                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------- |
| `busca`             | parte do nome (sem diferenciar maiúsculas nem acentos) **ou** parte dos dígitos do telefone |
| `idGc`              | só visitantes com esse GC de interesse                                                      |
| `primeiraVisitaDe`  | `YYYY-MM-DD`, inclusive                                                                     |
| `primeiraVisitaAte` | `YYYY-MM-DD`, inclusive                                                                     |
| `page`, `limit`     | padrão `1` e `10`                                                                           |

Ordem: `primeiraVisita` desc, depois `nome` asc.

```ts
// 200, com pagination-total e pagination-page
Array<{
  idPessoa: string
  nome: string
  telefone: string // só dígitos, com DDD
  primeiraVisita: string // YYYY-MM-DD
  grupoCrescimento: { id: string; nome: string; rede: string | null } | null
  possivelDuplicata: boolean // tem possivelDuplicataDe (§3)
}>
```

## 3. `GET /admin/visitantes/:idPessoa`

```ts
// 200; inexistente → 204
{
  idPessoa: string
  nome: string
  telefone: string
  email: string | null
  bairro: string | null
  cidade: string | null
  primeiraVisita: string // YYYY-MM-DD
  totalVisitas: number
  origem: 'app' | 'painel'
  novo: boolean // ⚠ Pendente P3: o que é "primeira visita recente"
  whatsappUrl: string | null // https://wa.me/55<telefone>, como em GET /gc/mentores
  grupoCrescimento: { id: string; nome: string; rede: string | null } | null
  possivelDuplicataDe: {
    idPessoa: string
    nome: string
    tipo: 'visitante' | 'membro'
  } | null
  historico: Array<{
    // ordenado por data desc
    data: string // YYYY-MM-DD
    local: 'gc' | 'culto' | 'app'
    nomeGrupoCrescimento: string | null // quando local = 'gc'
    registradoPor: string | null // nome de quem registrou
  }>
}
```

## 4. `GET /admin/visitantes/duplicatas`

Chamado quando quem cadastra sai do campo Telefone ou E-mail. Procura **visitantes e membros**.

Query: `telefone` (dígitos) **ou** `email`; `ignorarIdPessoa` opcional (a própria pessoa, na
edição).

```ts
// 200 com a primeira correspondência; nenhuma → 204
{
  idPessoa: string
  nome: string
  tipo: 'visitante' | 'membro'
  campo: 'telefone' | 'email'
  nomeGrupoCrescimento: string | null
  primeiraVisita: string | null // YYYY-MM-DD, só visitante
}
```

- `400 BusinessException`: `"Informe telefone ou e-mail"` quando os dois faltam.

## 5. `POST /admin/visitantes` e `PATCH /admin/visitantes/:idPessoa`

```jsonc
// body (POST e PATCH aceitam os mesmos campos; o PATCH exige os obrigatórios também)
{
  "nome": "Visitante Exemplo",
  "telefone": "11980000001",
  "email": null, // opcional
  "bairro": null, // opcional
  "primeiraVisita": "2026-12-13",
  "idGc": null, // opcional; só GC ativo
  "aceitarDuplicata": false // true quando a pessoa escolheu "Cadastrar mesmo assim"
}
```

- Sucesso: `POST` → `201`, `PATCH` → `200`, com o detalhe da §3.
- O cadastro manual nasce revisado, com `origem: 'painel'` e uma linha de histórico
  `local: 'culto'`, `registradoPor` = quem cadastrou.
- `PATCH` inexistente → `204`.
- `400 BusinessException`: `"Informe o nome."`, `"Informe DDD e número."`,
  `"Informe a data da primeira visita."`, `"A primeira visita não pode ser no futuro."`,
  `"GC inexistente ou inativo"`.
- `409 PossivelDuplicataException` quando telefone ou e-mail já existe e `aceitarDuplicata` não é
  `true`: `{ error, message, duplicata }`, com `duplicata` no formato da §4. O `PATCH` só confere o
  telefone ou o e-mail que mudou: o visitante salvo com duplicata aceita continua editável.
- Com `aceitarDuplicata: true`, o visitante salvo fica com `possivelDuplicataDe` apontando para o
  cadastro encontrado.

## 6. `GET /admin/grupos-crescimento`

Lista os GCs ativos, para o filtro e o campo GC.

```ts
// 200, ordenado por nome
Array<{ id: string; nome: string; rede: string | null }>
```

## 7. Pendências de produto

| #   | Bloqueia | Pendência                                                                                        | Quem decide |
| --- | -------- | ------------------------------------------------------------------------------------------------ | ----------- |
| P1  | não      | Obrigatórios: Nome, Telefone e Primeira visita (Figma "[A VALIDAR]", Questão 26)                 | Produto     |
| P2  | não      | A lista mostra sempre a data da primeira visita (Figma "[A VALIDAR]")                            | Produto     |
| P3  | não      | Selo "Novo": origem App e primeira visita "recente". Quantos dias?                               | Produto     |
| P4  | não      | Mesclar duplicata no Painel fica para depois (Questão 9)                                         | Produto     |
| P5  | não      | Visão do mentor (carteira) depende do papel `mentor` de `ibfc-server-painel-inicio.md`           | Backend     |
| P6  | não      | Observações e Arquivos do visitante: o Figma só desenha o vazio; sem formato de item, ficam fora | Produto     |

## 8. LGPD

Nome, telefone, e-mail e bairro são dados pessoais, e estar no registro de visitantes de uma
igreja revela convicção religiosa (dado sensível, LGPD art. 5º, II). As rotas exigem JWT com
papel; nenhuma rota pública. Logs não registram corpo de requisição nem resposta.
