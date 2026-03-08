

# Corrigir métricas "Email 1 / Email 2" fantasmas no analytics

## O problema

A tabela "Métricas por Email do Fluxo" mostra um "Email 2" fantasma com dados incorretos. Isso acontece porque:

1. Agendamentos antigos (criados antes da adição de `_action_id` ao payload) usam o ID da fila (`admin_scheduled_actions.id`) como `action_id` no tracking.
2. O hook `getActionMetrics` no `useEmailAnalytics.ts` agrupa eventos por `action_id` sem verificar se o ID corresponde a uma ação real da tabela `admin_automation_actions`.
3. O resultado são linhas fantasmas — IDs de scheduled_actions aparecendo como "emails" separados.

## Solução

Filtrar os action metrics para incluir apenas `action_id`s que existam na tabela `admin_automation_actions`. Isso será feito no hook `useEmailAnalytics.ts`, dentro da função `getActionMetrics`.

### Alteração em `src/hooks/useEmailAnalytics.ts`

Na função `getActionMetrics(automationId)`:

1. Buscar a lista de `action_id`s válidos para aquela automação a partir dos dados já disponíveis (podemos fazer um query adicional ou, melhor, buscar os actions junto com automations).
2. Adicionar um novo query para buscar `admin_automation_actions` (id, automation_id, execution_order, config->subject).
3. Na função `getActionMetrics`, usar apenas os action_ids que existem nessa lista, e preencher `executionOrder` corretamente.
4. Na UI (`AdminHubEmailAnalytics.tsx`), mostrar o subject do email ao invés de "Email 1", "Email 2" genérico — ou ao menos garantir a ordenação por `execution_order`.

### Detalhes técnicos

**`useEmailAnalytics.ts`** — adicionar query para `admin_automation_actions`:
```ts
const { data: automationActions = [] } = useQuery({
  queryKey: ["automation-actions-list"],
  queryFn: async () => {
    const { data } = await supabase
      .from("admin_automation_actions")
      .select("id, automation_id, execution_order, config")
      .eq("action_type", "send_email")
      .order("execution_order");
    return data || [];
  },
  staleTime: 5 * 60_000,
});
```

**`getActionMetrics`** — filtrar por IDs válidos:
```ts
const validActionIds = new Set(
  automationActions
    .filter(a => a.automation_id === automationId)
    .map(a => a.id)
);
// Apenas processar eventos cujo action_id está em validActionIds
```

E preencher `executionOrder` e nome do email a partir dos actions reais.

**`AdminHubEmailAnalytics.tsx`** — substituir "Email {i+1}" pelo subject real do email (truncado) ou pelo execution_order real, e ordenar pelo `executionOrder`.

### O que NÃO muda

- Nenhuma tabela do banco é alterada
- Edge functions permanecem iguais
- Funil da automação (overview) continua igual — ele já soma por automation_id
- Métricas globais (cards de visão geral) não são afetadas

