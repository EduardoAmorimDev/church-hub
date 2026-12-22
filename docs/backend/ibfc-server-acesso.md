# ibfc-server: contrato de acesso ao Painel

**Status:** proposta, 2026-12-22. As rotas existem (`ibfc-server.md` §8); as mudanças descritas aqui, não. As telas
do backoffice rodam sobre o mock json-server (`apps/backoffice/mock/`), que responde este contrato.

**Para quem:** quem implementa o `ibfc-server`.

**Fontes de produto:** Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página 845:167. Critérios:
`.tasks/sign-in.md`. Regras: `docs/domain/sign_in.md`.

**O que continua valendo:** tudo o que esta página não cita, com o envelope de `ibfc-server.md` §3. Os campos novos dos
erros ficam ao lado de `error` e `message`.

---

## 1. `POST /auth/login`

```ts
// 401 CredencialInvalidaException
{
  error: string
  message: string
  tentativasRestantes: number
} // 4 na 1ª errada, 1 na 4ª
// 423 CredencialBloqueadaException
{
  error: string
  message: string
  bloqueadoAte: string
} // ISO com offset
```

- A 5ª senha errada já responde `423`, e o bloqueio dura 15 minutos.
- A contagem é por e-mail e vale também para e-mail sem cadastro ou sem conta ativa. Se só contasse os cadastrados, o
  aviso da 4ª tentativa revelaria quem tem conta.
- Entrar com sucesso ou redefinir a senha zera a contagem e tira o bloqueio.

Sem os campos novos, a tela mostra só "E-mail ou senha incorretos." e o bloqueio sem a hora.

## 2. `POST /auth/recuperacao-senha`

`202 {}` sempre, com o mesmo corpo para qualquer e-mail. **A resposta deixa de trazer `link` e `expiraEm`**: hoje quem
sabe o e-mail de alguém recebe o link e toma a conta (`ibfc-server.md` §10, item 1).

- O link vai só por e-mail, aponta para `/reset-password?token=` do Painel, vale 1 hora e um uso.
- Um link novo invalida o anterior.
- Limite de pedidos por e-mail, sem mudar a resposta: além do limite, `202 {}` sem enviar.

## 3. `GET /auth/recuperacao-senha/:token` e `POST /auth/redefinir-senha`

Sem mudança de corpo nem de status. A tela usa o status e o código, e não a mensagem:

| Status     | Código                      | Tela                               |
| ---------- | --------------------------- | ---------------------------------- |
| 410        | `TokenExpiradoException`    | "Este link expirou. Peça um novo." |
| 409        | `TokenJaUtilizadoException` | "Este link já foi usado."          |
| 422 ou 204 | `TokenInvalidoException`    | "Este link não é válido."          |
| 422        | `SenhaFracaException`       | a mensagem, no campo Senha         |

## 4. `GET /auth/convites/:token`

```ts
// 200
{
  email: string
  nomePessoa: string | null // null quando o e-mail não tem cadastro
  papeis: PapelPainel[] // novo; 1 ou mais, sem 'lider'
}
```

| Status     | Código                             | Quando                                      |
| ---------- | ---------------------------------- | ------------------------------------------- |
| 410        | `TokenExpiradoException`           | passou de 7 dias ou o convite foi reenviado |
| 410        | `ConviteCanceladoException` (novo) | revogado pelo administrador                 |
| 409        | `TokenJaUtilizadoException`        | o acesso já foi criado                      |
| 422 ou 204 | `TokenInvalidoException`           | token desconhecido                          |

O link do convite do Painel aponta para `/invite?token=`. O prazo passa de 3 para 7 dias
(`CONVITE_ATIVACAO_TTL_SECONDS`), como em `ibfc-server-configuracoes.md` §8.

## 5. `POST /auth/ativar-conta`

Corpo `{ token, senha, nome }`. `nome` é novo e obrigatório no convite do Painel; no convite do App continua ausente.

- `200`: sessão, com os papéis do convite no token. Cria a pessoa quando o e-mail não tem cadastro e atualiza o nome
  quando tem.
- `400`: "Informe o nome."
- `422 SenhaFracaException`, e os status de §4 quando o convite deixou de valer.
- `409` com outro código: conta já ativa. A tela mostra a mensagem; como somar os papéis é pendência de
  `ibfc-server-configuracoes.md` §9.

## 6. Segurança e LGPD

- **⚠ Pendente (go-live).** Tirar o link da resposta de §2.
- **⚠ Pendente (go-live).** Enviar os e-mails: hoje o backend só grava log.
- **⚠ Pendente (go-live).** Não gravar token de link nem senha em log, inclusive no log de acesso, porque o token vai no
  caminho do `GET`.
- **⚠ Pendente (go-live).** Auditoria de entrada, bloqueio, troca de senha e convite aceito, com data e pessoa.
- A contagem de e-mails sem cadastro guarda dado pessoal: definir por quanto tempo.

**Recomendação:** validar bloqueio, prazos e retenção com Segurança da Informação e com o DPO/Jurídico antes de ir ao ar.
