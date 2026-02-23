

## Fase 3 -- Sistema de Automacoes (Implementacao)

### Passo 1: Migration SQL
Criar tabelas `admin_automations`, `admin_automation_actions` e `admin_automation_logs` com RLS restrito a admins.

### Passo 2: Hook useAdminAutomations.ts
Novo arquivo com funcoes:
- `useAutomations()` - lista automacoes com acoes
- `useCreateAutomation()` - cria automacao + acoes em sequencia
- `useUpdateAutomation()` - atualiza automacao e substitui acoes
- `useDeleteAutomation()` - remove automacao (cascade nas acoes)
- `useToggleAutomation()` - ativa/desativa
- `useAutomationLogs()` - lista logs paginados com filtros

### Passo 3: AdminHubAutomationModal.tsx
Modal com:
- Campo nome da automacao
- Dropdown de gatilho (user_login, user_logout, user_registered, etc)
- Lista de acoes com botao "Adicionar Acao"
- Para cada acao: tipo (webhook/notification/add_to_group), configuracao especifica, setas de ordenacao
- Configuracao de webhook: URL + headers JSON
- Configuracao de notificacao: titulo, mensagem, destinatario (usuario do evento ou todos admins)
- Configuracao de grupo: ID do grupo

### Passo 4: AdminHubAutomations.tsx
Componente principal com 2 sub-abas:
- **Automacoes**: tabela com nome, gatilho, quantidade de acoes, toggle ativo/inativo, botoes editar/excluir
- **Logs de Execucao**: tabela paginada com automacao, evento, status, erro, data

### Passo 5: Atualizar AdminHubLayout.tsx
- Remover `disabled: true` da aba "Automacoes"
- Importar e renderizar `AdminHubAutomations`
- Atualizar badge "Fase 3+" para "Fase 4+" na aba Email

### Passo 6: Atualizar webhook-receiver edge function
Adicionar apos o disparo de webhooks:
- Buscar automacoes ativas com `trigger_event` correspondente
- Para cada automacao, executar acoes na ordem:
  - `webhook`: POST para URL configurada
  - `notification`: INSERT na tabela `notifications`
  - `add_to_group`: INSERT na tabela `group_members`
- Registrar resultado em `admin_automation_logs`

### Resumo de arquivos

**4 novos:**
- `supabase/migrations/20260223_admin_automations.sql`
- `src/hooks/useAdminAutomations.ts`
- `src/components/admin-hub/AdminHubAutomationModal.tsx`
- `src/components/admin-hub/AdminHubAutomations.tsx`

**2 modificados:**
- `src/components/admin-hub/AdminHubLayout.tsx` (habilitar aba)
- `supabase/functions/webhook-receiver/index.ts` (executar automacoes)

Nenhuma alteracao na comunidade.
