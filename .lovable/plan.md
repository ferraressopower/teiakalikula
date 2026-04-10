

# Comparação: Auditoria do outro projeto vs. este projeto

## Problemas que BATEM 100%

| # | Problema | Outro projeto | Este projeto | Status |
|---|----------|--------------|-------------|--------|
| 1 | **Realtime `event: '*'` no usePosts → full refetch** | `usePosts` linha 284, `event: '*'` | `usePosts.ts` linha 284, `event: '*'` → `fetchPosts()` com `select('*')` sem limit | **IDÊNTICO** |
| 2 | **usePostInteractions: 2 canais Realtime POR POST** | 30 canais com 15 posts visíveis | `usePostInteractions.ts` linhas 258-289: mesmos 2 canais por post, mesmo problema | **IDÊNTICO** |
| 3 | **select('*') em todas as queries** | 285 ocorrências | `usePosts` linha 107, `useTrendingPosts` linha 99, `useEvents` linha 41, `useNotifications` linha 36, `useActivities` linha 34 | **IDÊNTICO** |
| 4 | **Zero paginação no usePosts** | Sem `.limit()` | `usePosts.ts` linha 105-108: sem `.limit()`, traz TODOS os posts | **IDÊNTICO** |
| 5 | **useRealRanking busca TUDO no client** | 3 queries sem filtro | `useRealRanking.ts` linhas 51-71: busca todos profiles + achievements + quiz_xp_bonuses | **IDÊNTICO** |
| 6 | **useTopActiveMembers: 3 queries separadas sem limit** | 4 queries full table | `useTopActiveMembers.ts` linhas 28-58: 3 queries sem `.limit()` nos últimos 7 dias | **IDÊNTICO** |
| 7 | **useTrendingPosts sem limit** | select('*') sem limit | `useTrendingPosts.ts` linha 99: `select('*')` sem `.limit()` | **IDÊNTICO** |
| 8 | **useSubscription refetch no focus** | A cada tab focus | `useSubscription.ts` linhas 183-204: throttle de 60s (já melhor que o outro projeto, mas ainda agressivo) | **SIMILAR** |

## Diferenças

| Problema | Outro projeto | Este projeto |
|----------|--------------|-------------|
| **Session heartbeat 30s** | `useSessionTracking` com ping a cada 30s — ~10% do egress | **NAO EXISTE** — `useSessionTracking` não foi encontrado neste projeto. Isso é bom. |
| **useTopActiveMembers com Realtime** | 3 canais Realtime em posts/comments/likes | **SEM Realtime** — apenas fetch on mount. Já foi otimizado conforme a memória do projeto. |
| **useActivities Realtime** | INSERT/UPDATE/DELETE | `useActivities.ts` linha 121: escuta apenas INSERT. Já parcialmente otimizado. |
| **useTrendingPosts com Realtime** | Canal Realtime ativo | **SEM Realtime** — apenas fetch on mount/period change. Já otimizado. |
| **Subscription throttle** | Sem throttle | Já tem throttle de 60s (poderia ser 5min) |

## Resumo

Este projeto tem **6 dos 8 problemas críticos** idênticos ao outro projeto. As 2 diferenças positivas são:
1. Nao tem session heartbeat (economiza ~10%)
2. Alguns hooks já tiveram Realtime removido (useTopActiveMembers, useTrendingPosts)

## Plano de correção (Fase 1 — impacto imediato)

Mesmas correções que funcionaram no outro projeto:

1. **`usePosts.ts`**: Mudar `event: '*'` para `event: 'INSERT'`; adicionar `.limit(30)`; substituir `select('*')` por colunas específicas
2. **`usePostInteractions.ts`**: Remover os 2 canais Realtime por post (já tem atualizações otimistas)
3. **`useRealRanking.ts`**: Adicionar `.limit(50)` nos profiles
4. **`useTopActiveMembers.ts`**: Adicionar `.limit(100)` nas 3 queries
5. **`useTrendingPosts.ts`**: Adicionar `.limit(20)`, substituir `select('*')`
6. **`useActivities.ts`**: No callback INSERT, buscar só o novo registro
7. **`useSubscription.ts`**: Aumentar throttle de 60s para 5min
8. **`useNotifications.ts`**, **`useEvents.ts`**: substituir `select('*')` por colunas específicas

Redução estimada: **~70-80%** do egress PostgREST (um pouco menos que os 80-90% do outro projeto porque os Realtime de trending/top members já foram removidos aqui).

Nenhuma mudança de UI, tabelas, edge functions ou RLS.

