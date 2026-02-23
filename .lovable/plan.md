
## Correcao: Lista de usuarios vazia na aba Disparos

### Diagnostico

A tabela `admin_external_users` tem **0 registros**, enquanto `auth.users` tem **38 usuarios** com e-mails. O hook `useBroadcastUsers` faz um JOIN entre `profiles` e `admin_external_users` para obter os e-mails, mas como essa tabela esta vazia, nenhum usuario aparece.

O problema e que o frontend (client-side com `anon key`) **nao tem acesso** a tabela `auth.users` -- por isso o hook original dependia de `admin_external_users`. Mas essa tabela nunca foi populada.

### Solucao

Modificar a Edge Function `broadcast-automation-email` para tambem responder a requisicoes **GET**, retornando a lista de usuarios com e-mails buscados diretamente de `auth.users` (usando a service role key). O hook do frontend passara a chamar essa edge function em vez de consultar `admin_external_users`.

### Alteracoes

#### 1. `supabase/functions/broadcast-automation-email/index.ts`
- Adicionar tratamento para **GET requests**
- No GET: verificar que o chamador e admin, depois usar `supabase.auth.admin.listUsers()` para buscar todos os usuarios
- Cruzar com `profiles` para obter `display_name`
- Retornar array de `{ user_id, email, display_name }`
- O POST continua funcionando exatamente como esta (sem alteracoes)

#### 2. `src/hooks/useAdminBroadcast.ts`
- Alterar `useBroadcastUsers` para chamar `GET /broadcast-automation-email` via `supabase.functions.invoke`
- Remover a dependencia de `admin_external_users`

### O que nao sera alterado
- Nenhuma outra funcionalidade existente
- O fluxo de POST/broadcast continua identico
- A interface do `AdminHubBroadcastTab` permanece igual
