

# Otimizar Consumo do Supabase — Reduzir Bandwidth

## Resumo do problema

Seu plano Free do Supabase tem limite de ~5 GB de bandwidth/mês. Com poucos usuários, o consumo já ultrapassou esse limite. Os principais vilões são:

1. **Session Ping (30s)** — cada usuário logado faz 1 chamada HTTP à Edge Function `webhook-receiver` a cada 30 segundos = ~2.880 chamadas/dia por usuário. Isso gera enorme volume de Edge Function invocations + inserts no banco + bandwidth.

2. **Realtime excessivo** — 18+ canais Realtime abertos simultaneamente. Cada mensagem Realtime conta como bandwidth.

3. **`useTopActiveMembers`** — 3 canais Realtime (`posts`, `comments`, `likes`) que disparam 4 queries pesadas a cada evento. Um único like recalcula todo o ranking.

4. **`useTrendingPosts`** — canal Realtime na tabela `posts` que recarrega todos os posts a cada mudança.

5. **`useActivities`** — canal Realtime com 3 listeners (INSERT, UPDATE, DELETE) que fazem refetch completo.

## Plano de ação

### 1. Remover completamente a aba Sessões e o session ping

Como você sugeriu, vamos remover:

- **`src/hooks/useSessionTracking.ts`** — deletar o arquivo
- **`src/contexts/AuthContext.tsx`** — remover import e chamada do `useSessionTracking`
- **`src/components/admin-hub/AdminHubSessionsTab.tsx`** — deletar
- **`src/components/admin-hub/UserSessionDetailModal.tsx`** — deletar
- **`src/hooks/useUserSessionTimes.ts`** — deletar
- **`src/components/admin-hub/AdminHubLayout.tsx`** — remover a aba "Sessões" do array `tabs` e o render condicional

Isso elimina de imediato **~2.880 Edge Function calls/dia por usuário** (o maior vilão).

### 2. Remover Realtime do `useTopActiveMembers`

Substituir os 3 canais Realtime por um fetch único (sem listener). O ranking já é acessado apenas na página Activity, não precisa de atualização instantânea.

- Remover os 3 `supabase.channel()` (posts, comments, likes)
- Manter apenas o `fetchTopActiveMembers()` inicial

### 3. Remover Realtime do `useTrendingPosts`

- Remover o canal `trending_posts_changes`
- Manter apenas o fetch inicial (a página Trending pode ter um botão "atualizar" manual)

### 4. Simplificar Realtime do `useActivities`

- Manter apenas o listener de `INSERT` (remover UPDATE e DELETE que raramente acontecem)
- Em vez de refetch completo, adicionar a nova atividade diretamente ao state

### Impacto estimado

| Mudança | Redução |
|---------|---------|
| Remover session ping | ~90% das Edge Function calls |
| Remover 3 canais top-members | -3 canais Realtime + queries cascata |
| Remover canal trending | -1 canal + queries pesadas |
| Simplificar activities | -2 listeners desnecessários |

**Total: de ~18+ canais Realtime para ~12, e eliminação completa dos session pings.**

### Arquivos modificados

| Arquivo | Ação |
|---------|------|
| `src/hooks/useSessionTracking.ts` | Deletar |
| `src/hooks/useUserSessionTimes.ts` | Deletar |
| `src/components/admin-hub/AdminHubSessionsTab.tsx` | Deletar |
| `src/components/admin-hub/UserSessionDetailModal.tsx` | Deletar |
| `src/contexts/AuthContext.tsx` | Remover import/chamada useSessionTracking |
| `src/components/admin-hub/AdminHubLayout.tsx` | Remover aba Sessões |
| `src/hooks/useTopActiveMembers.ts` | Remover 3 canais Realtime |
| `src/hooks/useTrendingPosts.ts` | Remover canal Realtime |
| `src/hooks/useActivities.ts` | Simplificar para INSERT only |

### O que NÃO muda

- Nenhuma tabela do banco é alterada
- Edge functions permanecem iguais
- Funcionalidade de notificações, posts, online users — tudo continua igual
- Dados históricos de sessão permanecem no banco (só não são mais coletados/exibidos)

