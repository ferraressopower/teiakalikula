# Pausar todas as automações de e-mail e cancelar fila

## Diagnóstico (já verificado no banco)

**Automações com ação `send_email`:**

| Nome | Status atual | Ação |
|---|---|---|
| Boas Vindas Teia - NOVO | ativa | será pausada |
| Boas Vindas Teia | inativa | nenhuma |
| DISPARO | inativa | nenhuma |
| Boas Vindas Teia - Jaciana | inativa | nenhuma |
| teste | inativa | nenhuma |

Apenas **1 automação ativa** disparando e-mails atualmente: `Boas Vindas Teia - NOVO`.

**Fila `admin_scheduled_actions`:**

| Status | Quantidade | Ação |
|---|---|---|
| pending | 3 | serão canceladas |
| failed | 522 | nenhuma (já não disparam) |
| completed | 2882 | nenhuma (já enviadas) |

## O que será executado

Dois UPDATEs em uma migração:

```sql
-- 1) Pausa a única automação de e-mail ativa
UPDATE public.admin_automations
SET is_active = false, updated_at = now()
WHERE is_active = true
  AND id IN (
    SELECT DISTINCT automation_id
    FROM public.admin_automation_actions
    WHERE action_type = 'send_email'
  );

-- 2) Cancela todas as ações pendentes na fila (incluindo e-mails e qualquer outra ação que esteja aguardando processamento)
UPDATE public.admin_scheduled_actions
SET status = 'cancelled',
    error_message = 'Cancelled by admin - bulk pause',
    processed_at = now()
WHERE status = 'pending';
```

## Resultado esperado

- Nenhum novo e-mail será disparado por automações existentes (gatilhos serão ignorados pois nenhuma automação `send_email` está mais ativa).
- Nenhuma ação que estava na fila aguardando para disparar será executada — todas marcadas como `cancelled`.
- Logs históricos (`admin_automation_logs`, `admin_email_events`, etc.) ficam intactos.

## O que NÃO muda

- Código, UI, edge functions, RLS, schema — nada é tocado.
- Automações pausadas continuam existindo e podem ser reativadas a qualquer momento.
- Configurações de SMTP / `platform_settings` permanecem.

## Observação importante

Se um **novo usuário se cadastrar**, ele NÃO receberá e-mail (porque a automação `Boas Vindas Teia - NOVO` ficará inativa). Quando você quiser voltar a disparar, basta reativar essa automação no Admin Hub (toggle `is_active`).
