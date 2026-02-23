
## Correcao: Adicionar trackEvent para todos os gatilhos de automacao

### Problema
Dos 7 gatilhos de automacao disponiveis no Admin Hub, apenas 3 emitem eventos para o webhook-receiver:
- `user_login` (funciona)
- `user_logout` (funciona)
- `session_ping` (funciona)

Os seguintes gatilhos **nunca emitem eventos**, por isso nenhuma automacao configurada com eles funciona:
- `user_registered` (adicionado ao Auth.tsx mas nunca chega ao servidor -- precisa investigar)
- `post_created`
- `comment_created`
- `group_joined`
- `quiz_completed`

### Causa raiz
O sistema de gamificacao (`useGameActions`) registra acoes na tabela `user_actions`, mas **nao chama `trackEvent()`** para notificar o webhook-receiver. Os dois sistemas sao independentes e nao conversam entre si.

Para o `user_registered`, o `trackEvent` foi adicionado mas nao ha sessao ativa no momento do cadastro (o usuario ainda nao confirmou o email), entao a requisicao pode estar falhando silenciosamente.

### Solucao
Adicionar chamadas `trackEvent()` nos pontos do codigo onde cada acao ja acontece com sucesso:

| Gatilho | Arquivo | Local no codigo |
|---------|---------|-----------------|
| `post_created` | `src/hooks/usePosts.ts` | Apos `actions.createPost()` (linha ~234) |
| `comment_created` | `src/hooks/usePostInteractions.ts` | Apos `actions.commentPost()` (linha ~196) |
| `group_joined` | `src/pages/Groups.tsx` | Apos insert bem-sucedido em `group_members` (linha ~127) |
| `quiz_completed` | `src/hooks/useQuizProgress.ts` | Apos `completeQuizDB()` retornar com sucesso (linha ~47) |
| `user_registered` | `src/pages/Auth.tsx` | Ja existe, mas precisa de ajuste para funcionar sem sessao |

### Detalhes tecnicos

**1. `src/hooks/usePosts.ts`**
- Importar `trackEvent`
- Adicionar apos linha 234: `trackEvent('post_created', { post_id: data.id, content_type: postData.content.type, group_id: postData.groupId })`

**2. `src/hooks/usePostInteractions.ts`**
- Importar `trackEvent`
- Adicionar apos linha 196: `trackEvent('comment_created', { post_id: postId, comment_id: data.id })`

**3. `src/pages/Groups.tsx`**
- Importar `trackEvent`
- Adicionar apos linha 135 (apos toast.success): `trackEvent('group_joined', { group_id: groupId })`

**4. `src/hooks/useQuizProgress.ts`**
- Importar `trackEvent`
- Adicionar dentro do bloco `if (completion)` (apos linha 47): `trackEvent('quiz_completed', { quiz_id: result.quizId, score: result.score })`

**5. `src/pages/Auth.tsx` (correcao)**
- O `trackEvent` ja esta no codigo, mas pode falhar silenciosamente quando nao ha sessao
- Ajustar `adminEventTracker.ts` para usar `supabase.functions.invoke()` ao inves de `fetch` manual, ou garantir que a chamada funcione sem token de autorizacao enviando o `apikey` como header `Authorization` quando nao ha sessao

**6. `src/utils/adminEventTracker.ts` (correcao)**
- Garantir que o header `Authorization` tenha pelo menos o `apikey` como fallback quando nao ha sessao ativa, para que chamadas sem usuario autenticado (como no cadastro) cheguem ao webhook-receiver

### Impacto
- Nenhuma alteracao de interface
- Nenhuma alteracao em funcionalidades existentes
- Apenas adicao de chamadas `trackEvent` fire-and-forget nos pontos onde as acoes ja ocorrem com sucesso
- A Edge Function `webhook-receiver` ja possui toda a logica para processar esses eventos e executar automacoes
