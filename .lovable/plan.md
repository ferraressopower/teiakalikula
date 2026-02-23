

## Fase 2 -- Webhooks + Tracking

### Passo 1: Atualizar config.toml
Adicionar configuracao da edge function `webhook-receiver` com `verify_jwt = false`.

### Passo 2: Criar Edge Function webhook-receiver
**Novo arquivo:** `supabase/functions/webhook-receiver/index.ts`
- Recebe eventos via POST, valida JWT, salva em `admin_events_log`
- Busca endpoints ativos, dispara POST para cada um
- Registra resultado em `admin_webhook_logs` com retries

### Passo 3: Criar utilitario de tracking
**Novo arquivo:** `src/utils/adminEventTracker.ts`
- Funcao `trackEvent(eventType, data)` fire-and-forget
- Usa token do usuario autenticado

### Passo 4: Criar hook de session tracking
**Novo arquivo:** `src/hooks/useSessionTracking.ts`
- Heartbeat a cada 30s via `session_ping`
- Dispara `user_login` ao montar, `user_logout` ao desmontar

### Passo 5: Integrar tracking no AuthContext
**Modificar:** `src/contexts/AuthContext.tsx`
- Adicionar `trackEvent('user_login')` no SIGNED_IN
- Adicionar `trackEvent('user_logout')` no SIGNED_OUT
- Adicionar `useSessionTracking` quando usuario logado

### Passo 6: Criar hook de webhooks
**Novo arquivo:** `src/hooks/useAdminWebhooks.ts`
- CRUD de endpoints, listagem de logs, funcao de reenvio

### Passo 7: Criar componentes do Admin Hub
**Novo arquivo:** `src/components/admin-hub/AdminHubWebhooks.tsx`
- 3 sub-abas: Endpoints, Logs, Eventos

**Novo arquivo:** `src/components/admin-hub/AdminHubWebhookEndpointModal.tsx`
- Modal para criar/editar endpoint

### Passo 8: Habilitar aba no layout
**Modificar:** `src/components/admin-hub/AdminHubLayout.tsx`
- Remover `disabled: true` da aba Webhooks
- Renderizar `AdminHubWebhooks`

### Resumo de arquivos

**6 novos:** webhook-receiver, adminEventTracker, useSessionTracking, useAdminWebhooks, AdminHubWebhooks, AdminHubWebhookEndpointModal

**3 modificados:** config.toml, AuthContext.tsx, AdminHubLayout.tsx

Nenhuma alteracao na comunidade existente.
