# Configurações: meu perfil, usuários e acessos

> Build this with **tlc-implement**. Every criterion below becomes a check with a proof, referenced
> by its number. Nothing under `Unresolved` gets settled while building.

## Intent

Hoje "Configurações" abre uma página em construção. Quem usa o Painel não corrige o próprio nome,
telefone ou e-mail nem troca a senha, e o administrador não vê quem tem acesso: dar, mudar ou
retirar acesso e montar a carteira de um mentor depende de alguém mexer direto no backend. A fonte
não traz números desse custo.

"Configurações" passa a abrir um modal sobre a página atual. Todos editam o próprio perfil e trocam a
senha. O administrador também lista usuários e convites, convida, edita papéis e carteira, desativa
acessos e reenvia ou revoga convites. Design: Figma IBFC · Backoffice, página 843:288, 8 telas em três
larguras.

62 critérios em 8 slices · 5 one-way doors · 15 em aberto, dos quais 5 bloqueiam o go-live

## Criteria

### Slice 1: Abrir o modal

1. Quando a pessoa aciona "Configurações" no menu lateral, o modal "Configurações" abre sobre a página
   atual, sem sair dela, e a URL ganha `settings=profile`; os outros parâmetros continuam.
2. Quando a pessoa entra em `/settings`, ela vai para `/home?settings=profile`, com o modal aberto.
3. Dado o papel Administrador (sozinho ou acumulado), o modal tem 720px e as abas "Meu perfil" e
   "Usuários e acessos", nesta ordem. Sem ele, tem 560px, não tem abas e mostra só o perfil.
4. Se a URL traz um passo de usuários e a pessoa não é administradora, ou traz um valor desconhecido
   em `settings`, então: no primeiro caso abre o perfil; no segundo, nada abre.
5. Quando o modal fecha (Fechar, X, Esc ou clique fora), `settings` e `settings-id` saem da URL e os
   outros parâmetros ficam.
6. Sempre, nome, e-mail, telefone e texto de busca ficam fora da URL: só vão o passo e o identificador.
7. Abaixo de 768px, o modal ocupa a tela inteira e o rodapé empilha as ações, com a principal em cima.

### Slice 2: Meu perfil

8. O perfil mostra Nome, Telefone (`(51) 98930-9158`) e E-mail preenchidos, a ajuda "É o e-mail de
   entrada no Painel.", o título "Senha", "Troque a senha de entrada no Painel." e o botão "Alterar
   senha"; o rodapé tem "Fechar" e "Salvar".
9. Enquanto o perfil carrega, aparece "Carregando perfil…" e "Salvar" fica desabilitado.
10. Se o perfil não carrega, aparece "Não foi possível carregar o seu perfil." com "Tentar de novo".
11. Quando salva sem nome, com telefone fora de 10 ou 11 dígitos ou com e-mail inválido, aparecem "Informe
    o nome.", "Informe DDD e número." e "Informe um e-mail válido." no campo, e nada é enviado.
12. Quando salva com dados válidos, a alteração vale na hora, sem aprovação; o modal fecha, aparece o
    toast "Perfil atualizado." e o nome novo aparece no menu e na saudação do Início sem recarregar.
13. Se o e-mail já é de outra pessoa (409), aparece "Este e-mail já está em uso." no campo E-mail e o
    modal continua aberto com os valores.
14. Se salvar falha por outro motivo, aparece "Não foi possível salvar. Tente de novo." no modal, com os
    valores digitados, sem toast de sucesso.
15. Dado o perfil com alterações não salvas, quando a pessoa fecha o modal, troca de aba ou aciona "Alterar
    senha", aparece "Descartar alterações?" com "Descartar" e "Continuar editando"; só "Descartar" sai.

### Slice 3: Alterar senha

16. "Alterar senha" troca o miolo do modal por "Voltar", o título "Alterar senha", "Senha atual" (placeholder
    "Sua senha atual"), "Nova senha" (placeholder "Mínimo de 8 caracteres", ajuda "Mínimo de 8 caracteres,
    com letra e número.") e "Confirmar nova senha" (placeholder "Repita a nova senha"); rodapé "Cancelar" e
    "Alterar senha". "Voltar" e "Cancelar" voltam ao perfil.
17. Quando envia, valem no campo, sem chamada: "Informe a sua senha atual."; "A senha precisa ter 8 caracteres
    ou mais." com menos de 8; "A senha precisa ter letra e número."; "A senha não pode ter espaços."; e "As
    senhas não conferem." quando a confirmação difere.
18. Se a senha atual está errada, aparece "A senha atual não confere." no campo e a tela continua.
19. Quando a senha é trocada, a tela volta ao perfil com o toast "Senha alterada."; as outras sessões da
    pessoa terminam e a atual continua, sem novo login.
20. Se a troca falha por outro motivo, aparece "Não foi possível alterar a senha. Tente de novo." no modal.
21. Sempre, a senha vai só no corpo da requisição: nunca em URL, log ou mensagem de erro.

### Slice 4: Lista de usuários e acessos

22. A aba mostra a busca "Nome ou e-mail", "Convidar" e a tabela Pessoa, Papel, Carteira, Acesso e Ações:
    primeiro os usuários por nome, depois os convites pendentes e por fim os expirados, por e-mail. O
    rodapé tem só "Fechar", preenchido.
23. Na linha de um usuário: avatar, nome e e-mail; os papéis do Painel separados por vírgula, na ordem
    Administrador, Mentor, Secretaria; e a etiqueta "Ativo". O papel Líder não aparece.
24. Carteira mostra "{n} GCs" ("1 GC" no singular) para mentor, "Nenhum GC" para mentor sem GCs e "—" para
    quem não é mentor.
25. Na linha de um convite: avatar "@", o e-mail, "Convite ainda não aceito", e a etiqueta "Pendente" ou
    "Expirado".
26. A linha da própria pessoa não tem menu. A de outro usuário tem "Editar acesso" e "Desativar acesso". A de
    convite pendente tem "Reenviar" e "Revogar convite"; a de expirado, só "Reenviar".
27. Quando digita na busca, a lista mostra só quem tem o texto no nome ou no e-mail, sem diferenciar
    maiúsculas nem acentos. Sem resultado: "Nenhum usuário encontrado para '{texto}'." com "Limpar busca".
28. Enquanto a lista carrega pela primeira vez, a tabela mostra o esqueleto.
29. Se a lista não carrega, aparece "Não foi possível carregar os usuários." com "Tentar de novo".
30. Entre 768 e 1023px a coluna Carteira some. Abaixo de 768px a lista vira cartões com o acesso como
    etiqueta e os pares Papel e Carteira.
31. Se uma ação deu certo e a lista falhou ao recarregar, a lista anterior continua e aparece o toast "Não
    foi possível atualizar a lista de usuários."

### Slice 5: Convidar

32. "Convidar" troca o miolo por "Voltar", "Convidar usuário", E-mail (placeholder "nome@email.com") e Papel,
    com uma caixa de seleção por papel e a descrição do Figma; rodapé "Cancelar" e "Enviar convite".
    "Voltar" e "Cancelar" voltam à lista.
33. Quando envia com e-mail vazio ou inválido, ou sem papel, aparecem "Informe um e-mail válido." e "Escolha
    pelo menos um papel.", e nada é enviado.
34. Dá para marcar mais de um papel; Líder não é oferecido.
35. Quando o convite é enviado, a lista ganha a linha "Pendente", a tela volta à lista e aparece o toast
    "Convite enviado.". Um mentor convidado começa com "Nenhum GC".
36. Um e-mail sem cadastro na igreja também pode ser convidado.
37. Se o e-mail já tem acesso (409), aparece "Este e-mail já tem acesso ao Painel." no campo.
38. Dado um convite em aberto para o e-mail, um novo convite toma o lugar dele: continua uma linha só, com
    os papéis novos, e o link anterior deixa de valer.
39. Se o envio falha por outro motivo, aparece "Não foi possível enviar o convite. Tente de novo." no modal.
40. Um convite vale 7 dias e uma única ativação; depois do prazo a linha mostra "Expirado".
41. Sempre, o link e o token do convite ficam fora do navegador, mesmo que o backend os envie.

### Slice 6: Editar acesso e carteira

42. "Editar acesso" mostra "Voltar", "Editar acesso · {nome}", o e-mail só para leitura, os papéis marcados e
    o rodapé "Cancelar" e "Salvar".
43. Enquanto Mentor está marcado, aparece "Carteira de GCs (Opcional)", "Um GC pode ter mais de um mentor.",
    a busca "Buscar" e uma caixa por GC, com os da carteira primeiro e cada grupo por nome. Marcar não muda
    a ordem.
44. O resumo diz "{n} GCs na carteira: {nomes sem o prefixo GC}.", "1 GC na carteira: {nome}." ou "Nenhum GC
    na carteira.".
45. "Limpar" desmarca todos os GCs, mesmo os que a busca escondeu; ele some quando não há GC marcado.
46. A busca filtra os GCs pelo nome sem perder as marcações; sem resultado, "Nenhum GC encontrado.".
47. Quando salva, papéis e carteira mudam juntos, numa chamada só; a tela volta à lista com o toast "Acesso
    atualizado.". Sem Mentor, a carteira é esvaziada.
48. Sempre, salvar aqui preserva o papel Líder da pessoa.
49. Sem papel marcado, aparece "Escolha pelo menos um papel." e nada é enviado.
50. Se os GCs não carregam, aparece "Não foi possível carregar os GCs." com "Tentar de novo", e "Salvar" fica
    desabilitado enquanto Mentor estiver marcado.
51. Se salvar falha, aparece "Não foi possível salvar. Tente de novo." no modal, com as marcações.
52. Um GC pode estar na carteira de mais de um mentor.

### Slice 7: Desativar, reenviar e revogar

53. "Desativar acesso" pergunta "Desativar o acesso de {nome}?", com "Esta pessoa não consegue mais entrar no
    Painel. O cadastro de pessoa continua." e o rodapé "Cancelar" e "Desativar acesso" (azul).
54. Quando confirma, a pessoa sai da lista e aparece o toast "Acesso desativado."; ela perde só o Painel:
    quem é Líder continua no App. Para voltar, precisa de um convite novo.
55. "Reenviar" age direto, com o toast "Convite reenviado."; a linha fica "Pendente", com 7 dias novos, e o
    link anterior deixa de valer.
56. "Revogar convite" pergunta "Revogar o convite de {e-mail}?", com "O link enviado deixa de funcionar." e o
    rodapé "Cancelar" e "Revogar convite" (azul); ao confirmar, a linha sai e aparece "Convite revogado.".
57. Se a ação falha, aparece o toast "Não foi possível desativar o acesso. Tente de novo.", "Não foi possível
    reenviar o convite. Tente de novo." ou "Não foi possível revogar o convite. Tente de novo.", e a linha fica.
58. Se o usuário ou o convite não existe mais (204) ou já mudou de situação (409), aparece um toast com "Este
    acesso não existe mais.", "Este convite não existe mais." ou a mensagem do backend, e a lista é relida.

### Slice 8: Garantias

59. Do acionamento até a chamada voltar e a lista ser relida, o botão da ação fica desabilitado, e também as
    outras ações sobre a mesma linha; um duplo clique envia uma chamada só.
60. Se quem não é administrador chama as rotas de usuários, convites ou acesso, recebe 403.
61. Se o backend responde fora do contrato, o BFF responde 502 com a mensagem genérica.
62. Ninguém muda ou desativa o próprio acesso: a rota responde 409 "Você não pode mudar o próprio acesso.".

## States

```mermaid
stateDiagram-v2
    [*] --> Pendente: convidar (35)
    Pendente --> Pendente: reenviar ou convidar de novo (55, 38)
    Pendente --> Expirado: 7 dias (40)
    Expirado --> Pendente: reenviar (55)
    Pendente --> [*]: revogar (56)
    Pendente --> Ativo: aceitar o convite (existente, fora daqui)
    Ativo --> [*]: desativar (54)
```

## Out of scope

- Telas de quem recebe o convite ("Convite cancelado", ativar conta) - são do lote 7 do Figma.
- Implementar as rotas no `ibfc-server` e enviar e-mail de verdade.
- Estado "Inativo" na lista - o dono decidiu que a pessoa sai da lista.
- Dar ou tirar o papel Líder - pertence à liderança do GC.
- Trocar o e-mail de outra pessoa - o campo é só leitura no design.
- A legenda "A lista rola dentro do modal (63 GCs)." - é anotação do design.

## Observable

| Surface                    | Decision                        | Landing                                   |
| -------------------------- | ------------------------------- | ----------------------------------------- |
| modal, perfil              | carregando, erro, vazio         | 9, 10; vazio n/a - o perfil sempre existe |
| modal, perfil              | sair com alterações             | 15                                        |
| modal, lista               | carregando, erro, sem resultado | 28, 29, 27                                |
| modal, lista               | vazio                           | n/a - quem abre está sempre na lista      |
| modal, lista               | ordem e densidade               | 22, 30                                    |
| modal, lista               | sem permissão                   | 4, 60                                     |
| modal, desativar e revogar | confirma antes                  | 53, 56                                    |
| modal, reenviar            | confirma antes                  | n/a - não retira nada, decisão do dono    |
| modal, carteira            | erro e sem resultado            | 50, 46                                    |
| rotas do BFF               | formato do erro e códigos       | 13, 18, 37, 58, 60, 61                    |
| rotas do BFF               | limite de chamadas              | Unresolved 5                              |

## Swept

- validation: 11, 17, 33, 49
- failure modes: 14, 20, 39, 51, 57
- idempotency and retry: 59
- authorization: 60, 62
- concurrency and ordering: 58
- data lifecycle: 40, 54; retenção em Unresolved 2
- external-dependency failure: 61
- state transitions: 35, 40, 54, 55, 56
- observability: Unresolved 4

## Impact

| Front         | What changes                                                                                                                     |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| domain        | termo novo: `Convite do Painel` - pedido de acesso por e-mail, com papéis e prazo de 7 dias                                      |
| domain        | termo novo: `Carteira` editável - antes só lida pelo Início e por Solicitações; mudar a carteira muda o que o mentor vê nos dois |
| domain        | `/settings` deixa de ser página em construção; `UNDER_CONSTRUCTION_SECTIONS` perde `settings`                                    |
| docs          | `ibfc-server-painel-inicio.md` §8 dizia que montar a carteira estava fora de escopo                                              |
| design system | `Modal` ganha a cor da ação principal; o padrão continua neutro                                                                  |
| stored data   | no backend: convite sem pessoa vinculada; nada a migrar no front                                                                 |

## Decided

| Decision                           | Shape                                                                                    | Alternative rejected                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Papéis e carteira numa rota só     | `PUT /admin/usuarios/:idPessoa/acesso` `{ papeis, carteira }`, preserva `lider`          | `POST …/papeis`: substitui a lista e apagaria Líder; duas chamadas podem falhar pela metade |
| Convite por e-mail                 | `POST /admin/convites` `{ email, papeis }`, sem `link` nem `token` na resposta           | `POST /admin/usuarios/:idPessoa/convite`: exige pessoa cadastrada e devolve o link          |
| Troca de senha devolve sessão nova | `POST /admin/perfil/senha` `{ senhaAtual, novaSenha }` → sessão; as outras são revogadas | enviar o refresh token no corpo: ele pode ser trocado durante a própria chamada             |
| Perfil do Painel tem rota própria  | `PATCH /admin/perfil` `{ nome, telefone, email }`                                        | `PATCH /perfil/contato`: não tem nome e passará a gerar solicitação no App                  |
| Estado do modal na URL             | `settings=profile\|password\|users\|invite\|edit\|deactivate\|revoke` e `settings-id`    | rota própria: sairia da página que está atrás do modal                                      |

## Surface

| Route                                      | In                          | Out                    | Status                  | Criteria   |
| ------------------------------------------ | --------------------------- | ---------------------- | ----------------------- | ---------- |
| `PATCH /admin/perfil`                      | `nome`, `telefone`, `email` | perfil                 | 200, 400, 409           | 12, 13     |
| `POST /admin/perfil/senha`                 | `senhaAtual`, `novaSenha`   | sessão                 | 200, 422                | 18, 19     |
| `GET /admin/usuarios`                      | -                           | `usuarios`, `convites` | 200, 403                | 22 a 25    |
| `PUT /admin/usuarios/:idPessoa/acesso`     | `papeis`, `carteira`        | usuário                | 200, 204, 400, 403, 409 | 47, 48, 62 |
| `DELETE /admin/usuarios/:idPessoa/acesso`  | -                           | `{}`                   | 200, 204, 403, 409      | 54, 62     |
| `POST /admin/convites`                     | `email`, `papeis`           | convite                | 201, 400, 403, 409      | 35 a 38    |
| `POST /admin/convites/:idConvite/reenviar` | -                           | convite                | 200, 204, 403, 409      | 55, 58     |
| `DELETE /admin/convites/:idConvite`        | -                           | `{}`                   | 200, 204, 403, 409      | 56, 58     |

## Sources

- Figma `HQ5Vfbwug9vzIskrlSIXJW` - **binding for the interface**: desktop 843:12726, 843:15469,
  843:18142, 843:23704, 843:32546, 843:47390, 843:54399 e 843:68874; tablet 843:297 e 843:298; mobile
  843:302 e 843:303. Onde um critério difere do Figma, vale a decisão do dono abaixo.
- Dono, 2026-12-22 (conversa): "pode seguir com as 8 telas e as recomendações". As recomendações: vários
  papéis, com caixa de seleção e Líder preservado; Desativar tira só o Painel; a pessoa desativada sai da
  lista; convidar e-mail sem cadastro, 7 dias, uso único; "Meu perfil" salva na hora; convite expirado só
  reenvia; trocar a senha encerra as outras sessões.
- `docs/domain/access.md` RN-01 - quem acumula papéis soma os acessos.
- `docs/backend/ibfc-server.md` - o que existe hoje.

## Unresolved

| #   | Kind           | Question                                                                                                                                              | Until answered                                                                        |
| --- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 1   | blocks go-live | O `ibfc-server` implementa as rotas, o papel `mentor` e a carteira?                                                                                   | a tela só funciona no mock                                                            |
| 2   | blocks go-live | Segurança da Informação e DPO/Jurídico validam senha, troca do e-mail de login, gestão de acesso e retenção dos convites?                             | nenhum dado real                                                                      |
| 3   | blocks go-live | O backend só registra e-mail em log. Quem entrega o convite?                                                                                          | o toast diz "Convite enviado.", mas ninguém recebe                                    |
| 4   | blocks go-live | Quem deu, mudou ou retirou acesso fica registrado em auditoria?                                                                                       | proposto no contrato, sem tela                                                        |
| 5   | open           | Limite de tentativas da senha atual?                                                                                                                  | o mesmo do login (423), com a mensagem do backend no modal                            |
| 6   | open           | Convidar um e-mail que já tem convite em aberto?                                                                                                      | substitui o anterior (38)                                                             |
| 7   | open           | Trocar o e-mail de login exige confirmar pelo e-mail novo ou pela senha?                                                                              | não; muda na hora                                                                     |
| 8   | open           | Telefone é obrigatório no próprio perfil?                                                                                                             | sim                                                                                   |
| 9   | open           | Em Alterar senha, Convidar e Editar, sair com alterações pergunta antes?                                                                              | X, Esc, clique fora e troca de aba perguntam; "Voltar" e "Cancelar" não               |
| 10  | open           | A largura dos campos varia entre os quadros do Figma (inteira no perfil do desktop, 257px nos outros)                                                 | largura inteira em todas                                                              |
| 11  | open           | A lista cresce a ponto de precisar de páginas?                                                                                                        | lista inteira, busca no navegador                                                     |
| 12  | open           | Textos que o Figma não traz (carregando, erros, "Perfil atualizado.", "Acesso atualizado.")                                                           | os dos critérios                                                                      |
| 13  | open           | Quem é Líder com conta ativa aceita o convite do Painel como?                                                                                         | o contrato propõe somar os papéis à conta que já existe                               |
| 14  | open           | "Limpar" da carteira está na nota do design, sem desenho                                                                                              | botão ao lado do título da carteira                                                   |
| 15  | blocks go-live | O login do Painel exige letra maiúscula e minúscula (`LoginPage.tsx:21`), e a política do `ibfc-server` e o Figma pedem só letra e número. Qual vale? | a troca segue o backend; quem escolhe senha sem maiúscula não consegue entrar de novo |
