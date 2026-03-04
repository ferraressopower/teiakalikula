

## Problema: Automacao `user_login` dispara multiplos emails duplicados

### Causa raiz

A automacao "teste" (id: `ebb4c3c3`) esta configurada com gatilho `user_login`. O problema e que **cada evento de login dispara todas as acoes da automacao novamente**, sem nenhuma verificacao se a automacao ja foi executada para aquele usuario.

Dados concretos:
- Entre 02/03 23:03 e 03/03 12:08, houve **19 eventos de `user_login`** para o usuario `ferraressopower@gmail.com`
- A deduplicacao atual no `webhook-receiver` e de apenas **120 segundos**, mas os logins estavam espacados por ~7-10 minutos
- Cada login que passou pela janela de dedup executou a automacao completa, criando acoes agendadas duplicadas
- Se a automacao tem 2 acoes com delay (5min e 1 dia), cada login criou 2 scheduled actions = ~38 acoes agendadas no total
- Quando as de 1 dia venceram, o `process-scheduled-actions` executou todas de uma vez, resultando nos ~15 emails duplicados

### Dois problemas a corrigir

**1. Falta de deduplicacao por automacao/usuario**
No `webhook-receiver/index.ts`, funcao `executeAutomations` (linha 202+): antes de executar/agendar acoes, nao verifica se aquela automacao ja foi disparada para aquele usuario. Cada login cria novas entradas duplicadas.

**2. Janela de dedup do evento `user_login` muito curta**
A dedup de 120s nao impede multiplos logins ao longo do dia. Para automacoes, precisamos de uma janela muito maior ou uma verificacao por automacao.

### Correcao proposta

**`supabase/functions/webhook-receiver/index.ts`** - Adicionar deduplicacao na funcao `executeAutomations`:

Antes de executar cada automacao para um usuario, verificar se ja existe uma entrada em `admin_scheduled_actions` ou `admin_automation_logs` para aquela combinacao `automation_id + user_id` dentro de uma janela configuravel (24h por padrao). Se ja existir, pular a execucao.

```text
executeAutomations()
  para cada automacao encontrada:
    NOVO -> verificar em admin_automation_logs se existe
            registro com automation_id + user_id nas ultimas 24h
            (status = success, pending, ou completed)
    SE existir -> skip, log "deduplicado"
    SE NAO -> executar normalmente
```

Isso resolve o problema na raiz: mesmo que o evento `user_login` seja disparado 19 vezes, a automacao so executa 1 vez por usuario a cada 24h.

### Arquivos a alterar

- **`supabase/functions/webhook-receiver/index.ts`**: Adicionar check de dedup por `automation_id + user_id` antes de executar/agendar acoes (dentro de `executeAutomations`, antes do loop de actions)

### Detalhes tecnicos

Na funcao `executeAutomations` (linha 219), antes do loop de actions:

```typescript
// Check if this automation was already triggered for this user recently
if (userId) {
  const dedupWindow = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: existing } = await adminClient
    .from("admin_automation_logs")
    .select("id")
    .eq("automation_id", automation.id)
    .eq("user_id", userId)
    .gte("created_at", dedupWindow)
    .limit(1);
  
  if (existing && existing.length > 0) {
    console.log(`Automation ${automation.name} already triggered for user ${userId} within 24h, skipping`);
    continue;
  }
}
```

Nenhuma mudanca de UI necessaria. Apenas redeploy da edge function.

