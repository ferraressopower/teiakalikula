

## Problema

Quando o disparo e feito pela aba "Disparos" (broadcast), as acoes agendadas (segundo email em diante) sao inseridas na tabela `admin_scheduled_actions` mas **nenhum log "pendente" e criado** em `admin_automation_logs`. Por isso nao aparecem como "Agendado" nos logs.

No `webhook-receiver`, quando uma automacao e disparada por evento (ex: user_login), o codigo JA insere um log com status "pending" e a mensagem "Agendado para..." (linhas 246-256). Mas no `broadcast-automation-email`, o agendamento das acoes subsequentes (linhas 207-231) so insere em `admin_scheduled_actions` sem criar o log correspondente.

## Correcao

**`supabase/functions/broadcast-automation-email/index.ts`** (linhas 216-230)

Apos inserir cada acao agendada em `admin_scheduled_actions`, inserir tambem um log em `admin_automation_logs` com:
- `status: "pending"`
- `error_message: "Agendado para {scheduledFor}"`
- `automation_name: automation.name`
- `trigger_event: "broadcast"`
- `action_type: action.action_type`
- `user_id: u.user_id`

Mesma logica que ja existe no `webhook-receiver` (linhas 246-256). Nenhuma outra mudanca necessaria.

