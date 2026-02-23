

## Fase 3 -- Sistema de Automacoes (Implementacao)

### Passo 1: Migration SQL
Criar tabelas `admin_automations`, `admin_automation_actions` e `admin_automation_logs` com RLS restrito a admins e FK com CASCADE.

### Passo 2: Hook useAdminAutomations.ts
Novo hook com:
- `useAutomations()` - lista automacoes com acoes associadas
- `useCreateAutomation()` - cria automacao + acoes em sequencia
- `useUpdateAutomation()` - atualiza automacao e substitui acoes
- `useDeleteAutomation()` - remove automacao (cascade nas acoes)
- `useToggleAutomation()` - ativa/desativa
- `useAutomationLogs()` - lista logs paginados com filtros
- Constante `TRIGGER_EVENTS` com eventos disponiveis

### Passo 3: AdminHubAutomationModal.tsx
Modal de criacao/edicao com:
- Campo nome da automacao
- Dropdown de gatilho (user_login, user_logout, user_registered, post_created, comment_created, group_joined, quiz_completed, session_ping)
- Toggle ativo/inativo
- Lista de acoes com botao "Adicionar Acao"
- Para cada acao: tipo (webhook/notification/add_to_group), configuracao especifica, setas de ordenacao, botao remover
- Webhook: URL + headers JSON
- Notificacao: titulo, mensagem, destinatario (usuario do evento ou todos admins)
- Grupo: ID do grupo

### Passo 4: AdminHubAutomations.tsx
Componente principal com 2 sub-abas:
- **Automacoes**: tabela com nome, gatilho, quantidade de acoes, toggle ativo/inativo, botoes editar/excluir, dialogo de confirmacao de exclusao
- **Logs de Execucao**: tabela paginada com status (icone colorido), evento, erro, data. Filtro por status.

### Passo 5: Atualizar AdminHubLayout.tsx
- Remover `disabled: true` da aba "Automacoes"
- Importar e renderizar `AdminHubAutomations` quando `activeTab === "automations"`
- Atualizar badge "Fase 3+" para "Fase 4+" somente na aba Email

### Passo 6: Atualizar webhook-receiver edge function
Adicionar apos o disparo de webhooks (etapa 4 no fluxo):
- Buscar automacoes ativas com `trigger_event` correspondente ao evento recebido
- Para cada automacao, buscar acoes ordenadas por `execution_order`
- Executar cada acao:
  - `webhook`: POST para URL configurada com headers customizados
  - `notification`: INSERT na tabela `notifications` (para usuario do evento ou admins)
  - `add_to_group`: INSERT na tabela `group_members`
- Registrar resultado (success/failed) em `admin_automation_logs`

### Resumo de arquivos

**4 novos:**
- `supabase/migrations/20260223_admin_automations.sql`
- `src/hooks/useAdminAutomations.ts`
- `src/components/admin-hub/AdminHubAutomationModal.tsx`
- `src/components/admin-hub/AdminHubAutomations.tsx`

**2 modificados:**
- `src/components/admin-hub/AdminHubLayout.tsx` (habilitar aba, renderizar componente)
- `supabase/functions/webhook-receiver/index.ts` (executar automacoes apos webhooks)

Nenhuma alteracao na comunidade.

