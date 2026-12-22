# Acesso ao Painel: login, senha e convite

> Build this with **tlc-implement**. Every criterion below becomes a check with a proof, referenced
> by its number. Nothing under `Unresolved` gets settled while building.

## Intent

Hoje o login mostra os erros num toast que some, não avisa antes de bloquear, e "Esqueceu a senha?" não
faz nada: quem esquece a senha depende de alguém da TI. O administrador já convida pelo Painel, mas quem
recebe o convite não tem onde criar o acesso. A fonte não traz números desse custo.

O login passa a mostrar os avisos acima dos campos e a voltar para a página em que a pessoa estava. Quem
esqueceu a senha pede um link e cria outra; quem foi convidado cria o acesso e entra direto. Design: Figma
IBFC · Backoffice, página 845:167, 17 telas em três larguras.

45 critérios em 7 slices · 6 one-way doors · 16 em aberto, dos quais 5 bloqueiam o go-live

## Criteria

### Slice 1: Entrar

1. `/login` mostra, nesta ordem: o logo, "Entrar no Painel", "Painel de Gestão da IBFC", "E-mail" (placeholder
   "nome@ibfc.org.br"), "Senha" (placeholder "Sua senha", com o olho), "Entrar" e "Esqueci minha senha". Não há
   cartão nem "Lembrar de mim".
2. A partir de 768px, a coluna tem 354px e fica no centro da página; abaixo disso, ocupa a largura menos 16px de
   cada lado e começa a 56px do topo. Vale para todas as telas desta task.
3. Quando envia sem e-mail, com e-mail inválido ou sem senha, aparecem no campo "E-mail obrigatório", "E-mail
   inválido" e "Senha obrigatória", e nada é enviado.
4. Enquanto a chamada não volta, o botão diz "Entrando…", desabilitado, e os campos ficam travados; um duplo
   clique envia uma chamada só.
5. Quando entra, a pessoa vai para o Início, ou para a página guardada (23).
6. Sempre, a sessão criada por login ou convite termina ao fechar o navegador: o cookie não tem prazo gravado.

### Slice 2: Erros do login

7. Quando o backend recusa a credencial (401), aparece o alerta de erro "E-mail ou senha incorretos.", a senha é
   limpa e recebe o foco, e o e-mail continua.
8. Quando a recusa vem com `tentativasRestantes: 1`, o alerta é de atenção e diz "E-mail ou senha incorretos. Mais
   uma tentativa errada bloqueia o acesso por 15 minutos."; senha e foco como em 7.
9. Quando o backend responde 423 com `bloqueadoAte`, o alerta de erro diz "Acesso bloqueado por segurança. Tente de
   novo às 19h15 ou redefina sua senha.", com a hora de São Paulo, e a ação "Redefinir senha"; a senha é limpa.
10. Dado o bloqueio, "Entrar" fica desabilitado até a hora informada e volta sozinho, sem recarregar; o alerta some
    junto. Trocar o e-mail também libera o botão, porque o bloqueio é do e-mail.
11. Se o 423 vem sem `bloqueadoAte`, o alerta diz "Acesso bloqueado por segurança. Tente de novo mais tarde ou
    redefina sua senha." e "Entrar" continua habilitado.
12. Se o navegador está sem conexão, aparece "Não foi possível conectar. Verifique sua internet."; e-mail e senha
    continuam preenchidos.
13. Se o servidor falha ou responde fora do contrato, aparece "Algo deu errado. Tente novamente em instantes.", com
    os campos preenchidos.
14. Quando envia de novo, o alerta anterior some. Nenhum erro do login aparece em toast.

### Slice 3: Esqueci minha senha

15. "Esqueci minha senha" e "Redefinir senha" abrem `/forgot-password` com o e-mail digitado no login já no campo. A
    tela mostra "Esqueci minha senha", "Mandamos um link para você criar uma senha nova.", "E-mail", "Enviar link" e
    "Voltar ao login".
16. Quando envia um e-mail válido, aparece "Link enviado", "Se o e-mail estiver cadastrado, você vai receber um link
    em instantes." e "O link vale por 1 hora.", com ou sem cadastro para o e-mail.
17. Sempre, o link que o `ibfc-server` devolve em `POST /auth/recuperacao-senha` fica fora do navegador.
18. Em "Link enviado", o botão começa desabilitado com "Reenviar em 60 s", conta até zero e vira "Reenviar link";
    reenviar pede outro link para o mesmo e-mail e recomeça a contagem.
19. Se o e-mail é vazio ou inválido, vale o erro de 3. Se o envio falha, aparece o alerta de 12 ou 13 e a tela
    continua como estava.

### Slice 4: Nova senha

20. `/reset-password?token=…` com link válido mostra "Nova senha", "Crie a senha que você vai usar para entrar no
    Painel.", "Senha" (placeholder "Mínimo de 8 caracteres", ajuda "Mínimo de 8 caracteres, com letra e número."),
    "Confirmar senha" (placeholder "Repita a senha") e "Salvar nova senha".
21. Quando a senha é salva, a pessoa vai para o login com o alerta de sucesso "Senha alterada. Entre com a nova
    senha."; a sessão deste navegador termina, e o backend encerra as outras.
22. Se o link venceu (410), foi usado (409) ou não vale (422, 204 ou sem token), ao abrir ou ao salvar, aparece "Link
    expirado" com "Este link expirou. Peça um novo.", "Este link já foi usado. Peça um novo." ou "Este link não é
    válido. Peça um novo.", mais "Enviar novo link", que abre `/forgot-password`, e "Voltar ao login".

### Slice 5: Voltar para a página

23. Quando a sessão vence no meio do uso, ou alguém abre uma página sem sessão, o login guarda só o caminho
    (`/login?from=/people`), sem busca nem filtros, e depois de entrar a pessoa volta para ele.
24. Quando a sessão venceu, o login mostra o alerta de atenção "Sua sessão expirou. Entre de novo para continuar.",
    sem toast. Quem abre uma página sem sessão vê o login sem alerta.
25. Se `from` aponta para outro site, para uma tela de acesso ou não é um caminho do Painel, a pessoa vai para o
    Início.

### Slice 6: Convite

26. `/invite?token=…` com convite válido mostra "Criar acesso", "Seu convite para o Painel de Gestão da IBFC.", o
    aviso do papel, "E-mail" travado com "O convite vale só para este e-mail.", "Nome completo" (placeholder "Nome e
    sobrenome"), "Senha" e "Confirmar senha" como em 20, e "Criar acesso".
27. O aviso diz "Você entra como Secretaria" com a descrição do papel que Configurações já usa. Com mais de um
    papel, junta os nomes ("Você entra como Mentor e Secretaria", na ordem Administrador, Mentor, Secretaria) e soma
    as descrições.
28. Se a pessoa já tem cadastro, o nome vem preenchido e pode ser editado; sem cadastro, vem vazio.
29. Quando envia sem nome, aparece "Informe o nome." no campo e nada é enviado.
30. Quando cria o acesso, a pessoa entra direto no Início, com os papéis do convite, sem passar pelo login. Se outra
    sessão estava aberta no navegador, a nova toma o lugar dela.
31. Convite vencido (410) mostra "Convite expirado", "Este convite expirou. Peça um novo convite a quem convidou
    você." e "Ir para o login".
32. Convite usado (409) mostra "Convite já usado", "Este convite já foi usado. Entre com seu e-mail e senha." e
    "Entrar".
33. Convite revogado (410 `ConviteCanceladoException`) mostra "Convite cancelado", "Este convite foi cancelado." e "Ir
    para o login".
34. Link que não vale (422, 204 ou sem token) mostra "Convite inválido", "Este link não é válido. Peça um novo convite
    a quem convidou você." e "Ir para o login".
35. Se o convite deixa de valer entre abrir e enviar, a tela troca para a de 31 a 34.
36. Se o backend recusa porque a conta já está ativa (409 com outro código), a mensagem dele aparece no alerta de
    erro e os campos continuam.

### Slice 7: Garantias das telas com link

37. A senha segue RN-05 em 20 e 26, no campo e sem chamada: "A senha precisa ter 8 caracteres ou mais.", "A senha
    precisa ter letra e número.", "A senha não pode ter espaços." e "As senhas não conferem.".
38. Se o backend recusa a senha (422 `SenhaFracaException`), a mensagem dele aparece no campo "Senha".
39. Enquanto a chamada não volta, o botão fica desabilitado com "Enviando…", "Salvando…" ou "Criando acesso…", e os
    campos travados.
40. Se salvar a senha ou criar o acesso falha, aparece o alerta de 12 ou 13 e os campos continuam preenchidos.
41. Se a validação do link falha ao abrir, aparece "Não foi possível abrir este link.", "Algo deu errado. Tente
    novamente em instantes." e "Tentar de novo".
42. As telas de esqueci a senha, nova senha e convite abrem com ou sem sessão; as outras páginas do Painel continuam
    exigindo sessão.
43. Sempre, as respostas de `/invite` e `/reset-password` saem com `Referrer-Policy: no-referrer`, e o código do link
    não aparece em log, em mensagem de erro nem em outra URL do navegador.
44. Se o backend responde 200 fora do contrato ao validar o convite ou o link de senha, vale 41.
45. Se o navegador recusa cookies, aparece o alerta de erro "Seu navegador não guardou a sessão. Permita os cookies
    deste site e entre de novo.", com os campos preenchidos: na hora e sem enviar a senha quando os cookies estão
    desligados; em até 10 segundos quando só o da sessão é descartado. (Dono, 2026-12-22)

## States

```mermaid
stateDiagram-v2
    [*] --> Aberto
    Aberto --> Aberto: senha errada, 1ª a 3ª (7)
    Aberto --> UltimaTentativa: 4ª errada (8)
    UltimaTentativa --> Bloqueado: 5ª errada (9)
    Bloqueado --> Aberto: 15 minutos (10) ou senha redefinida
    UltimaTentativa --> [*]: entrou (5)
    Aberto --> [*]: entrou (5)
```

## Out of scope

- Implementar as mudanças no `ibfc-server` e enviar e-mail de verdade.
- Quem já tem conta de Líder aceitar um convite do Painel - o dono deixou fora; vale 36.
- "Manter conectado" e tempo de sessão - o design deixa em aberto; o dono tirou a opção.
- Autocadastro - só se entra por convite.
- O endereço de ativação do App do líder - o convite dele não abre no Painel.

## Observable

| Surface                      | Decision                       | Landing                                             |
| ---------------------------- | ------------------------------ | --------------------------------------------------- |
| `/login`                     | erro, carregando               | 7 a 13, 4                                           |
| `/login`                     | já com sessão                  | existing - `proxy.ts` leva ao Início                |
| `/login`                     | vazio                          | n/a - o formulário está sempre na tela              |
| `/forgot-password`           | erro, carregando, sucesso      | 19, 39, 16                                          |
| `/reset-password`            | link que não vale, erro        | 22, 40, 41                                          |
| `/invite`                    | convite que não vale, erro     | 31 a 36, 40, 41                                     |
| `/invite`, `/reset-password` | carregando ao abrir            | n/a - o servidor valida antes de responder a página |
| todas                        | ação destrutiva confirma antes | n/a - nenhuma apaga nada                            |
| rotas do backend             | formato do erro e códigos      | 7 a 11, 22, 31 a 36, 38                             |
| rotas do backend             | limite de chamadas             | login 8 a 11; recuperação em Unresolved 5           |

## Swept

- validation: 3, 19, 29, 37
- failure modes: 12, 13, 40, 41
- idempotency and retry: 4, 39
- authorization: 25, 42
- concurrency and ordering: 35
- data lifecycle: 6, 22, 31; retenção em Unresolved 2
- external-dependency failure: 13, 44
- state transitions: 8, 9, 10
- observability: Unresolved 4

## Impact

| Front       | What changes                                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------------- |
| domain      | `docs/domain/settings.md` RN-20: ganha a exceção do endereço que chega por e-mail                                |
| domain      | os papéis do Painel e suas descrições passam a ser usados por Configurações e pelo convite                       |
| behaviour   | `apiFetch` leva o caminho atual ao login; `proxy.ts` ganha páginas públicas e o `from`                           |
| tests       | as specs do login que provavam toast, cartão, textos antigos e "Lembrar de mim" passam a provar 1 a 14 e 23 a 25 |
| stored data | cookie antigo com "Lembrar de mim" continua valendo até vencer (30 dias); nada a migrar                          |

## Decided

| Decision                                  | Shape                                                                                                        | Alternative rejected                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| Endereços que o e-mail usa                | `/invite?token=` e `/reset-password?token=`                                                                  | token no caminho: o backend já monta os links com `?token=`  |
| Quantas tentativas faltam vem do backend  | 401 com `tentativasRestantes`, 423 com `bloqueadoAte` (ISO); conta também e-mail sem cadastro (dono, item 2) | contar no navegador: some ao recarregar e não vê outras abas |
| O que se guarda para voltar               | `from=<caminho>`, sem query (dono, item 3)                                                                   | URL inteira: a busca pode ter nome de pessoa                 |
| Convite devolve os papéis e aceita o nome | `GET /auth/convites/:token` ganha `papeis`; `POST /auth/ativar-conta` ganha `nome`                           | rotas novas só para o Painel: duplicaria a ativação          |
| Convite revogado tem código próprio       | `410 ConviteCanceladoException`                                                                              | tratar como inválido: o design tem tela própria              |
| Sessão sem "Lembrar de mim"               | cookie de sessão sempre (dono, item 1)                                                                       | 30 dias para todos: risco em computador compartilhado        |

## Surface

| Route                                | In                       | Out                             | Status                  | Criteria   |
| ------------------------------------ | ------------------------ | ------------------------------- | ----------------------- | ---------- |
| `POST /auth/login`                   | `email`, `senha`         | sessão                          | 200, 401, 423           | 5, 7 a 11  |
| `POST /auth/recuperacao-senha`       | `email`                  | ignorado                        | 202                     | 16, 17     |
| `GET /auth/recuperacao-senha/:token` | -                        | `email`, `nomePessoa`           | 200, 204, 409, 410, 422 | 20, 22     |
| `POST /auth/redefinir-senha`         | `token`, `senha`         | `{}`                            | 200, 409, 410, 422      | 21, 22, 38 |
| `GET /auth/convites/:token`          | -                        | `email`, `nomePessoa`, `papeis` | 200, 204, 409, 410, 422 | 26 a 34    |
| `POST /auth/ativar-conta`            | `token`, `senha`, `nome` | sessão                          | 200, 409, 410, 422      | 30, 35, 36 |

## Sources

- Figma `HQ5Vfbwug9vzIskrlSIXJW` - **binding for the interface**: desktop 845:4687, 845:5162, 845:6099, 845:6942,
  845:8174, 845:9182, 845:9753, 845:10848, 845:11409, 845:11970 e 845:12348; mobile 845:5143; regras 845:188. O
  tablet e o resto do mobile seguem a nota 8 de 845:188. Onde um critério difere do Figma, vale a decisão do dono.
- Dono, 2026-12-22 (conversa): "pode seguir com as nove recomendações": sem "Lembrar de mim"; aviso na 4ª e
  bloqueio na 5ª, contando e-mails sem cadastro; voltar só ao caminho; papéis somados no convite; Líder com conta
  fica fora; nome preenchido e editável; link de senha usado ou inválido na tela de link expirado; "Convite
  inválido"; exceção de RN-20 para o endereço do e-mail.
- `docs/backend/ibfc-server.md` §4 e §8 - o que existe hoje. `docs/domain/settings.md` RN-05, RN-10, RN-11 e RN-21.

## Unresolved

| #   | Kind           | Question                                                                                                               | Until answered                                                                    |
| --- | -------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1   | blocks go-live | O `ibfc-server` devolve o link de redefinição na resposta pública: quem sabe um e-mail toma a conta. Quando corrige?   | a tela ignora o link; o risco no backend continua                                 |
| 2   | blocks go-live | Segurança da Informação e DPO/Jurídico validam bloqueio, prazos, código na URL (histórico e log de acesso) e retenção? | nenhum dado real                                                                  |
| 3   | blocks go-live | Quem entrega os e-mails de senha e convite, e com que endereço (App ou Painel)?                                        | ninguém recebe; no mock, o endereço é digitado                                    |
| 4   | blocks go-live | O backend registra entrada, bloqueio, troca de senha e convite aceito em auditoria?                                    | proposto no contrato, sem tela                                                    |
| 5   | blocks go-live | O `ibfc-server` implementa o contrato, com 7 dias de convite e limite de pedidos de link por e-mail?                   | sem os campos novos valem 7 e 11; o limite de 60 s é só da tela                   |
| 6   | open           | Redefinir a senha desbloqueia a conta?                                                                                 | o contrato propõe que sim, porque o alerta do bloqueio oferece esse caminho       |
| 7   | open           | O link antigo de um convite reenviado mostra qual tela?                                                                | "Convite expirado"                                                                |
| 8   | open           | O bloqueio vale para o e-mail ou para o navegador?                                                                     | para o e-mail                                                                     |
| 9   | open           | O design conta de "59 s" e não desenha o botão depois da contagem                                                      | começa em 60 e vira "Reenviar link"                                               |
| 10  | open           | Textos que o Figma não traz (39, 41, 45, bloqueio sem hora, "Convite inválido")                                        | os dos critérios                                                                  |
| 11  | open           | O ícone do aviso do papel é um círculo vazio. É provisório?                                                            | o círculo do design                                                               |
| 12  | open           | O título "Link expirado" serve ao link usado e ao inválido?                                                            | sim; só a frase muda                                                              |
| 13  | open           | "Nome completo" exige sobrenome?                                                                                       | não; só não pode ficar vazio                                                      |
| 14  | open           | O `from` da página de uma pessoa leva o identificador dela na URL do login                                             | aceito: é o mesmo identificador que já está no endereço da página                 |
| 15  | open           | Uma página que não existe, em `from`, leva ao Início ou à tela de "não encontrada" do Painel?                          | à de "não encontrada", como se o endereço fosse digitado                          |
| 16  | open           | Quem perde a sessão e clica no menu, sem nenhuma chamada recusada antes, vê o aviso de sessão expirada?                | não: o `proxy` só vê que não há sessão, como em 24; a pessoa ainda volta à página |
