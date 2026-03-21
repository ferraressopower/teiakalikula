

# Corrigir: Emails adicionados após trigger não são enviados

## Problema

O `webhook-receiver` pré-agenda **todas** as ações futuras no momento do trigger. Se o admin adiciona mais emails à automação depois, os usuários que já estavam na fila nunca recebem os novos emails.

## Solução: Agendamento em cadeia (chain scheduling)

Em vez de pré-agendar todos os 33 emails de uma vez, agendar apenas o **próximo** email. Quando o `process-scheduled-actions` processa um email, ele verifica se há um próximo na sequência e agenda esse.

### Alteração 1: `supabase/functions/webhook-receiver/index.ts`

No loop de ações com delay, em vez de agendar **todas** as ações futuras, agendar apenas a **primeira** ação com delay. Incluir no payload o `execution_order` atual para que o processor saiba qual é o próximo.

**Antes:** Loop que insere N scheduled_actions de uma vez
**Depois:** Insere apenas 1 scheduled_action (a próxima), com `_next_execution_order` no payload

### Alteração 2: `supabase/functions/process-scheduled-actions/index.ts`

Após processar uma ação com sucesso:
1. Ler o `_next_execution_order` do payload
2. Buscar a próxima ação da automação (execution_order > current) na tabela `admin_automation_actions`
3. Se existir, agendar uma nova `admin_scheduled_actions` com o delay da próxima ação
4. Se não existir, o fluxo terminou naturalmente

### Alteração 3: Script de reparo (one-time)

Para os usuários que já estão "parados" (como a ferreirafabiane), criar as scheduled_actions faltantes. Isso pode ser feito via SQL ou via edge function administrativa.

### Benefícios

- Emails adicionados depois do trigger são automaticamente incluídos no fluxo
- Emails removidos não são mais enviados (pois busca da tabela real no momento)
- Menos registros na fila (1 por vez em vez de 33)
- Mudanças na automação refletem imediatamente para todos os usuários em progresso

### Arquivos modificados

| Arquivo | Mudança |
|---------|---------|
| `supabase/functions/webhook-receiver/index.ts` | Agendar apenas o próximo email, não todos |
| `supabase/functions/process-scheduled-actions/index.ts` | Após enviar, agendar o próximo da cadeia |
| Migration SQL | Script de reparo para re-agendar emails faltantes para usuários existentes |

### O que NÃO muda

- Ações imediatas (delay 0) continuam sendo executadas no momento
- Tabelas de banco, RLS, edge functions de tracking
- Dashboard de analytics
- Fluxo de envio de email (`send-automation-email`)

