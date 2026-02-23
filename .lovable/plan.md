
## Fase 2 -- Sistema de Webhooks + Tracking de Eventos

### Contexto

A Fase 1 esta concluida: o dashboard SPA (`/admin-hub`) existe com sidebar, metricas e drawer de usuarios. As tabelas `admin_events_log`, `admin_sessions`, `admin_webhook_endpoints` e `admin_webhook_logs` ja estao criadas no banco. O botao "Painel Avancado" esta no dropdown do avatar (visivel apenas para admins).

**Sobre o botao nao visivel:** O botao "Painel Avancado" ja existe dentro do menu dropdown do avatar (canto superior direito). Ele so aparece para usuarios com role `admin` na tabela `user_roles`. Se voce nao esta vendo, provavelmente o usuario logado nao e um dos 3 admins cadastrados. Isso nao sera alterado -- e o comportamento correto conforme o plano.

---

### O que sera construido na Fase 2

#### 1. Edge Function `webhook-receiver`

Endpoint Supabase que recebe eventos do frontend e:
- Salva na tabela `admin_events_log`
- Dispara para endpoints cadastrados em `admin_webhook_endpoints`
- Registra logs em `admin_webhook_logs`
- Implementa retries automaticos (ate 3 tentativas)

**Arquivo:** `supabase/functions/webhook-receiver/index.ts`

#### 2. Utilitario de Tracking (desacoplado)

Funcao utilitaria que dispara eventos para o webhook-receiver sem alterar componentes existentes.

**Arquivo:** `src/utils/adminEventTracker.ts`

Funcoes:
- `trackEvent(eventType, data)` -- funcao generica
- Tipos suportados: `user_registered`, `user_login`, `user_logout`, `page_view`, `video_watched`, `button_clicked`, `session_ping`

#### 3. Hook de Session Tracking

Hook que gerencia heartbeat automatico e calculo de sessao.

**Arquivo:** `src/hooks/useSessionTracking.ts`

- Dispara `user_login` ao iniciar sessao
- Envia `session_ping` a cada 30 segundos (configuravel)
- Dispara `user_logout` ao encerrar
- Calcula duracao: ultimo_evento - login

#### 4. Integracao no AuthContext

Adicionar chamadas de tracking no `AuthContext.tsx` para:
- `user_login` quando `onAuthStateChange` detecta `SIGNED_IN`
- `user_logout` quando `onAuthStateChange` detecta `SIGNED_OUT`
- Ativar session tracking (heartbeat)

**Importante:** Apenas adicionar chamadas ao tracker, sem alterar a logica de autenticacao existente.

#### 5. Aba "Webhooks" no Admin Hub

Habilitar a aba "Webhooks" (atualmente desabilitada) no `AdminHubLayout.tsx` com:

**Componente:** `src/components/admin-hub/AdminHubWebhooks.tsx`

Sub-abas internas:
- **Endpoints:** CRUD de endpoints de webhook (nome, URL, eventos, timeout, retries, headers)
- **Logs:** Listagem paginada com status HTTP, timestamp, payload, botao de reenvio
- **Eventos:** Timeline dos eventos recebidos com filtros por tipo

**Componente:** `src/components/admin-hub/AdminHubWebhookEndpointModal.tsx`
- Modal para criar/editar endpoint (nome, URL, eventos subscritos, timeout, max retries, headers customizados)

**Componente:** `src/components/admin-hub/AdminHubWebhookLogs.tsx`
- Tabela paginada de logs com filtros por status, evento, endpoint
- Botao "Reenviar" em cada log com status de erro

#### 6. Hook de Webhooks

**Arquivo:** `src/hooks/useAdminWebhooks.ts`

- CRUD de endpoints
- Listagem de logs com paginacao
- Funcao de reenvio manual

---

### Detalhes Tecnicos

#### Formato JSON dos eventos (padrao)

```text
{
  "event": "user_registered",
  "timestamp": "2026-02-23T16:00:00Z",
  "user": {
    "id": "uuid",
    "name": "Nome",
    "email": "email@example.com"
  },
  "data": {}
}
```

#### Fluxo de disparo de webhook

```text
Frontend (trackEvent)
    |
    v
Edge Function (webhook-receiver)
    |
    +---> Salva em admin_events_log
    |
    +---> Para cada endpoint ativo subscrito ao evento:
            |
            +---> POST para URL do endpoint
            +---> Salva resultado em admin_webhook_logs
            +---> Se falhou e attempt < max_retries: agenda retry
```

#### Arquivos a serem criados (6 novos)

| Arquivo | Descricao |
|---------|-----------|
| `supabase/functions/webhook-receiver/index.ts` | Edge function receptora de eventos |
| `src/utils/adminEventTracker.ts` | Utilitario de disparo de eventos |
| `src/hooks/useSessionTracking.ts` | Hook de heartbeat e sessao |
| `src/hooks/useAdminWebhooks.ts` | Hook para CRUD de webhooks |
| `src/components/admin-hub/AdminHubWebhooks.tsx` | Aba principal de webhooks |
| `src/components/admin-hub/AdminHubWebhookEndpointModal.tsx` | Modal de criar/editar endpoint |

#### Arquivos a serem modificados (2 existentes, alteracoes minimas)

| Arquivo | Alteracao |
|---------|-----------|
| `src/components/admin-hub/AdminHubLayout.tsx` | Habilitar aba "Webhooks" (remover `disabled: true`), importar e renderizar `AdminHubWebhooks` |
| `src/contexts/AuthContext.tsx` | Adicionar chamadas ao tracker em `onAuthStateChange` (3 linhas adicionais, sem alterar logica existente) |

#### Nenhuma alteracao na comunidade

Nenhum componente visual da comunidade sera modificado. O tracker e passivo -- apenas envia dados para o webhook-receiver sem interferir em nenhuma funcionalidade.
