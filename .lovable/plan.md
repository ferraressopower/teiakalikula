

## Sessao "Tempo Online" no Painel Avancado

### Dados disponiveis

Os `session_ping` (a cada 30s) ja estao sendo salvos em `admin_events_log`. Cada ping = 30s de atividade. Calculando: total de pings por usuario x 30s = tempo online total. Para sessoes individuais, agrupamos pings consecutivos (gap > 60s = nova sessao).

### Arquivos a criar

1. **`src/hooks/useUserSessionTimes.ts`** — Hook que consulta `admin_events_log` (event_type = `session_ping`) agrupando por `user_id`, conta pings e calcula tempo total. Tambem busca pings detalhados por usuario para o modal. Usa a edge function `broadcast-automation-email` (GET) para obter emails.

2. **`src/components/admin-hub/AdminHubSessionsTab.tsx`** — Componente da aba com:
   - Lista de usuarios ordenados por tempo online (maior primeiro)
   - Avatar, nome, email, tempo total formatado (ex: "2h 35min")
   - Filtro por periodo (hoje, 7 dias, 30 dias, total)
   - Busca por nome
   - Ao clicar no usuario, abre modal de detalhes

3. **`src/components/admin-hub/UserSessionDetailModal.tsx`** — Modal com:
   - Info do usuario (nome, email, avatar)
   - Tempo total online
   - Lista de sessoes individuais (inicio, fim, duracao) calculadas agrupando pings consecutivos
   - Grafico simples de barras por dia (usando recharts, ja instalado)

### Arquivos a modificar

4. **`src/components/admin-hub/AdminHubLayout.tsx`** — Adicionar tab "Sessoes" com icone `Clock`, importar e renderizar `AdminHubSessionsTab`.

### Calculo de sessoes (logica no hook)

```text
Pings ordenados por timestamp para um user:
  10:00:00, 10:00:30, 10:01:00, 10:01:30  ← sessao 1 (2min)
  [gap > 60s]
  14:00:00, 14:00:30, 14:01:00             ← sessao 2 (1.5min)

Tempo total = soma das sessoes
```

Cada ping conta como 30s. Sessao = sequencia de pings onde o gap entre consecutivos e <= 60s.

### Secao tecnica

- RLS de `admin_events_log` ja permite SELECT para admins (`has_role(auth.uid(), 'admin')`)
- Emails vem via GET em `broadcast-automation-email` (service role, ja existente)
- Sem mudancas no banco — usa dados ja existentes
- Nenhuma alteracao em UI/funcionalidades existentes

