

## Fase 2 -- Implementacao do Sistema de Webhooks + Tracking

### Resumo

Implementar o sistema completo de webhooks e tracking de eventos, incluindo edge function receptora, utilitario de tracking no frontend, session tracking com heartbeat, e a interface de gerenciamento de webhooks no Admin Hub.

---

### Passo 1: Configurar Edge Function no config.toml

Adicionar configuracao `verify_jwt = false` para a nova edge function `webhook-receiver`.

**Arquivo modificado:** `supabase/config.toml`

---

### Passo 2: Criar Edge Function `webhook-receiver`

**Novo arquivo:** `supabase/functions/webhook-receiver/index.ts`

Responsabilidades:
- Receber eventos via POST com CORS headers
- Validar JWT do usuario autenticado via `getClaims()`
- Salvar evento na tabela `admin_events_log` usando service role client
- Buscar endpoints ativos subscritos ao tipo de evento
- Disparar POST para cada endpoint com timeout configuravel
- Registrar resultado em `admin_webhook_logs`
- Implementar retries (ate max_retries do endpoint) em caso de falha

---

### Passo 3: Criar utilitario de tracking

**Novo arquivo:** `src/utils/adminEventTracker.ts`

Funcao `trackEvent(eventType, data)` que:
- Constroi a URL da edge function usando `VITE_SUPABASE_PROJECT_ID`
- Envia POST com token de autenticacao do usuario atual
- Funciona de forma fire-and-forget (sem bloquear a UI)
- Silencia erros para nao interferir na experiencia do usuario

---

### Passo 4: Criar hook de session tracking

**Novo arquivo:** `src/hooks/useSessionTracking.ts`

- Aceita `userId` como parametro
- Dispara `user_login` ao montar
- Envia `session_ping` a cada 30 segundos via `setInterval`
- Dispara `user_logout` ao desmontar (cleanup)
- Limpa intervalo ao desmontar

---

### Passo 5: Integrar tracking no AuthContext

**Arquivo modificado:** `src/contexts/AuthContext.tsx`

Alteracoes minimas (sem modificar logica de autenticacao):
- Importar `trackEvent` do utilitario
- No callback `onAuthStateChange`:
  - Quando `event === 'SIGNED_IN'`: chamar `trackEvent('user_login', ...)`
  - Quando `event === 'SIGNED_OUT'`: chamar `trackEvent('user_logout', ...)`
- Adicionar `useSessionTracking` hook para heartbeat automatico quando usuario esta logado

---

### Passo 6: Criar hook de webhooks

**Novo arquivo:** `src/hooks/useAdminWebhooks.ts`

Funcoes:
- `useWebhookEndpoints()`: lista endpoints com React Query
- `createEndpoint(data)`: cria novo endpoint
- `updateEndpoint(id, data)`: atualiza endpoint
- `deleteEndpoint(id)`: remove endpoint
- `useWebhookLogs(filters)`: lista logs paginados
- `useEventLogs(filters)`: lista eventos paginados
- `resendWebhook(logId)`: reenvia webhook com erro

---

### Passo 7: Criar componentes do Admin Hub

**Novo arquivo:** `src/components/admin-hub/AdminHubWebhooks.tsx`

Componente principal com 3 sub-abas (usando Radix Tabs):
- **Endpoints**: Lista de endpoints cadastrados com botoes criar/editar/excluir e toggle ativo/inativo
- **Logs**: Tabela paginada com colunas (evento, endpoint, status HTTP, timestamp, botao reenviar)
- **Eventos**: Timeline dos eventos recebidos com filtro por tipo

**Novo arquivo:** `src/components/admin-hub/AdminHubWebhookEndpointModal.tsx`

Modal (Dialog) para criar/editar endpoint com campos:
- Nome, URL, eventos subscritos (multi-select com checkboxes)
- Timeout (ms), max retries, headers customizados (JSON)

---

### Passo 8: Habilitar aba Webhooks no layout

**Arquivo modificado:** `src/components/admin-hub/AdminHubLayout.tsx`

- Remover `disabled: true` da aba "Webhooks"
- Importar e renderizar `AdminHubWebhooks` quando `activeTab === "webhooks"`
- Atualizar badge de "Fase 2+" para "Fase 3+" nas abas restantes

---

### Arquivos criados (6)

| Arquivo | Descricao |
|---------|-----------|
| `supabase/functions/webhook-receiver/index.ts` | Edge function receptora |
| `src/utils/adminEventTracker.ts` | Utilitario de tracking |
| `src/hooks/useSessionTracking.ts` | Hook de heartbeat |
| `src/hooks/useAdminWebhooks.ts` | Hook CRUD de webhooks |
| `src/components/admin-hub/AdminHubWebhooks.tsx` | Interface de webhooks |
| `src/components/admin-hub/AdminHubWebhookEndpointModal.tsx` | Modal de endpoint |

### Arquivos modificados (3)

| Arquivo | Alteracao |
|---------|-----------|
| `supabase/config.toml` | Adicionar config da edge function |
| `src/contexts/AuthContext.tsx` | Adicionar chamadas ao tracker (sem alterar logica existente) |
| `src/components/admin-hub/AdminHubLayout.tsx` | Habilitar aba Webhooks, renderizar componente |

### Nenhuma alteracao na comunidade

Nenhum componente visual ou funcionalidade da comunidade sera modificado.

