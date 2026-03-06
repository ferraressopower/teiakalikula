

## Diagnóstico e Correção: Erro ao duplicar automação

### Causa raiz

O `useCreateAutomation` chama `supabase.auth.getUser()` antes de inserir. Esse método faz uma **requisição de rede** para verificar o token. Se a sessão estiver expirada ou instável (os auth logs mostram repetidos "session not found" para a sessão `cbf5fb07`), o Supabase detecta a sessão inválida e dispara um `SIGNED_OUT`, redirecionando para `/auth`.

### Correção

**Arquivo: `src/hooks/useAdminAutomations.ts`**

Na função `useCreateAutomation`, trocar `supabase.auth.getUser()` (que faz request de rede) por `supabase.auth.getSession()` (que usa cache local e não invalida a sessão). Isso evita que uma verificação agressiva do token cause logout inesperado.

```ts
// DE:
const { data: { user } } = await supabase.auth.getUser();

// PARA:
const { data: { session } } = await supabase.auth.getSession();
const user = session?.user;
```

Além disso, envolver o `created_by` com fallback para `null` caso não haja user, já que a coluna é nullable.

### O que não muda
- Nenhuma alteração de UI
- Nenhuma outra funcionalidade afetada

