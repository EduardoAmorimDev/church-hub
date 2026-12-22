# ibfc-server: contrato de Configurações do Painel

**Status:** proposta, 2026-12-22. Nada disto está implementado no `ibfc-server`. A tela do backoffice
roda sobre o mock json-server (`apps/backoffice/mock/`), que responde este contrato.

**Para quem:** quem implementa o `ibfc-server`.

**Fontes de produto:** Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página 843:288. Critérios:
`.tasks/settings.md`. Regras: `docs/domain/settings.md`.

**O que continua valendo:** as convenções de `docs/backend/ibfc-server.md` §3 (envelope `{ data }` /
`{ error, message }`, 204 para "não encontrado", erros de guard no formato do Nest). O papel `mentor` e a
tabela da carteira estão propostos em `ibfc-server-painel-inicio.md` §1 e §8.

---

## 1. Papéis

| Rota                                       | admin | secretaria | mentor | lider |
| ------------------------------------------ | ----- | ---------- | ------ | ----- |
| `GET /perfil` (existe)                     | sim   | sim        | sim    | sim   |
| `PATCH /admin/perfil`                      | sim   | sim        | sim    | 403   |
| `POST /admin/perfil/senha`                 | sim   | sim        | sim    | 403   |
| `GET /admin/usuarios`                      | sim   | 403        | 403    | 403   |
| `PUT /admin/usuarios/:idPessoa/acesso`     | sim   | 403        | 403    | 403   |
| `DELETE /admin/usuarios/:idPessoa/acesso`  | sim   | 403        | 403    | 403   |
| `POST /admin/convites`                     | sim   | 403        | 403    | 403   |
| `POST /admin/convites/:idConvite/reenviar` | sim   | 403        | 403    | 403   |
| `DELETE /admin/convites/:idConvite`        | sim   | 403        | 403    | 403   |

## 2. Tipos

```ts
type PapelPainel = 'admin' | 'secretaria' | 'mentor' // 'lider' nunca aparece aqui

type UsuarioPainel = {
  idPessoa: string
  nome: string
  email: string
  papeis: PapelPainel[] // 1 ou mais
  carteira: string[] // idGrupoCrescimento; [] para quem não é mentor
  voce: boolean // a pessoa do token
}

type ConvitePainel = {
  idConvite: string
  email: string
  papeis: PapelPainel[]
  situacao: 'pendente' | 'expirado'
  expiraEm: string // ISO com offset
}
```

Nenhuma resposta traz `link` nem `token` do convite: o link vai só no e-mail.

## 3. `PATCH /admin/perfil`

Corpo `{ nome, telefone, email }`, os três obrigatórios; `telefone` só com dígitos (10 ou 11). Vale na hora,
sem solicitação, e o e-mail novo passa a ser o login. É outra rota porque `PATCH /perfil/contato` é do App,
não aceita nome e passará a criar solicitação (`ibfc-server-solicitacoes.md` §7).

- `200 { id, nome, email, telefone }`
- `400`: campo ausente ou inválido
- `409 EmailEmUsoException`: "Este e-mail já está em uso."

## 4. `POST /admin/perfil/senha`

Corpo `{ senhaAtual, novaSenha }`. **Revoga todas as sessões da credencial e devolve uma nova**, que o BFF
grava no cookie: assim só a sessão atual continua.

- `200 { accessToken, accessTokenExpiraEm, refreshToken }`
- `422 SenhaAtualIncorretaException`: "A senha atual não confere."
- `422 SenhaFracaException`: as mensagens de `ibfc-server.md` (política de senha)
- `423 CredencialBloqueadaException`: o mesmo limite de tentativas do login (proposta)

Um `401` aqui significaria sessão vencida e tiraria a pessoa do Painel; por isso a senha errada é `422`.
Nenhuma das duas senhas vai para log.

## 5. `GET /admin/usuarios`

`200 { usuarios: UsuarioPainel[]; convites: ConvitePainel[] }`, sem paginação. Traz só quem tem um papel do
Painel; quem é só `lider` fica fora. `usuarios` por nome; `convites` com os pendentes antes dos expirados, por
e-mail. Convite aceito ou revogado não aparece.

## 6. `PUT /admin/usuarios/:idPessoa/acesso`

Corpo `{ papeis: PapelPainel[]; carteira: string[] }`. Troca os papéis do Painel e a carteira numa transação e
**preserva `lider`**. Sem `mentor`, a carteira fica vazia, seja qual for o valor enviado.

- `200 UsuarioPainel`
- `204`: a pessoa não tem acesso ao Painel
- `400 AcessoException`: "Escolha pelo menos um papel.", ou papel ou GC desconhecido
- `409 AcessoProprioException`: "Você não pode mudar o próprio acesso."

## 7. `DELETE /admin/usuarios/:idPessoa/acesso`

Retira os papéis do Painel e a carteira. Mantém a pessoa, a credencial e o papel `lider`.

- `200 {}`; `204` quando a pessoa não tem acesso; `409 AcessoProprioException`
- `409 UltimoAdministradorException`: "O Painel precisa de pelo menos um administrador." Vale também para a
  §6, e cobre dois administradores que se retiram ao mesmo tempo.
- O efeito é imediato: a próxima chamada a `/admin/*` é recusada, mesmo com um access token ainda no prazo.

## 8. Convites

`POST /admin/convites`, corpo `{ email, papeis }`. O e-mail não precisa ter cadastro.

- `201 ConvitePainel`, válido por 7 dias e para uma ativação
- `400`: e-mail inválido ou nenhum papel
- `409 AcessoExistenteException`: "Este e-mail já tem acesso ao Painel."
- Com um convite em aberto para o e-mail, o novo substitui o anterior e invalida o link dele.

`POST /admin/convites/:idConvite/reenviar`: `200 ConvitePainel`, com o mesmo `idConvite`, link novo e 7 dias
novos; vale para pendente e expirado. `DELETE /admin/convites/:idConvite`: `200 {}`.

- `204` nas duas: convite inexistente ou revogado
- `409 ConviteAceitoException`: "Este convite já foi aceito."
- `409 ConviteExpiradoException`, só no `DELETE`: "Este convite já expirou."

## 9. Pendências

- **⚠ Pendente (go-live).** O envio de e-mail hoje só grava log: nenhum convite chega a ninguém.
- **⚠ Pendente (go-live).** O TTL atual (`CONVITE_ATIVACAO_TTL_SECONDS`) é de 3 dias; aqui são 7.
- **⚠ Pendente (go-live).** Aceitar um convite sem pessoa cadastrada: onde a pessoa informa o nome.
- **⚠ Pendente (go-live).** Aceitar com conta de Líder já ativa: hoje daria 409 "Esta conta já foi ativada";
  a proposta é somar os papéis à conta.
- **⚠ Pendente (go-live).** Auditoria: registrar quem deu, mudou ou retirou cada acesso, e quando.

## 10. LGPD e segurança

- Nome e e-mail de quem tem acesso só vão para o Administrador; a lista não traz telefone.
- A lista revela o vínculo com a igreja, dado pessoal sensível (Lei 13.709/2018, art. 5º, II).
- Definir por quanto tempo guardar o e-mail de convites expirados e revogados.

**Recomendação:** validar senha, troca do e-mail de login e gestão de acesso com Segurança da Informação e com
o DPO/Jurídico antes de ir ao ar.
