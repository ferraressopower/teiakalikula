

## Evolucao Fase 3 -- Acao "Enviar Email" + Delay + Fix z-index

### Contexto

A Fase 3 atual tem apenas 3 tipos de acao (webhook, notificacao interna, adicionar ao grupo). O usuario precisa de uma acao real de **disparo de email** com suporte a **delay/agendamento**, permitindo criar funis de email automatizados (ex: login > email de boas-vindas imediato > email de engajamento apos 8h > email de oferta apos 1 dia).

Alem disso, os dropdowns (SelectContent) dentro do modal de automacao estao renderizando por baixo do modal -- problema de z-index.

---

### Passo 1: Fix z-index dos dropdowns no modal

Adicionar `className="z-[10000]"` em todos os `SelectContent` dentro do `AdminHubAutomationModal.tsx`. Sao 3 locais:
- Dropdown do evento gatilho (linha 131)
- Dropdown do tipo de acao (linha 174)
- Dropdown do destinatario da notificacao (linha 232)

Padrao ja documentado no projeto para SelectContent dentro de modais.

---

### Passo 2: Adicionar campo de delay em cada acao

Toda acao (nao apenas email) passa a ter um campo opcional de **atraso antes da execucao**. Isso permite criar sequencias do tipo:
- Acao 1: Enviar email X (imediato, delay = 0)
- Acao 2: Enviar email Y (delay = 1 hora)
- Acao 3: Enviar email Z (delay = 1 dia)

O delay sera salvo na config da acao como `delay_minutes` (numero inteiro).

No modal, cada acao tera um campo extra: "Atraso antes da execucao" com opcoes pre-definidas:
- Imediato (0)
- 5 minutos
- 30 minutos
- 1 hora
- 4 horas
- 8 horas
- 1 dia
- 2 dias
- 3 dias
- 7 dias
- Personalizado (campo numerico em minutos)

---

### Passo 3: Novo tipo de acao "send_email"

Adicionar o tipo `send_email` a lista de acoes disponiveis. Campos de configuracao:
- **Assunto do email** (texto)
- **Corpo do email** (textarea com suporte a HTML basico)
- **Destinatario**: usuario do evento (padrao) ou email especifico
- **Remetente** (nome exibido no "De:")

Variaveis dinamicas disponiveis no corpo do email (substituidas no momento do disparo):
- `{{user_name}}` - nome do usuario
- `{{user_email}}` - email do usuario
- `{{event_type}}` - tipo do evento que disparou

---

### Passo 4: Tabela de fila de emails agendados

Nova migration SQL criando:

**Tabela `admin_scheduled_actions`:**
- `id` (uuid, PK)
- `automation_id` (FK para admin_automations)
- `action_id` (FK para admin_automation_actions)
- `user_id` (uuid, usuario alvo)
- `trigger_event` (text)
- `payload` (jsonb)
- `scheduled_for` (timestamptz) -- NOW() + delay_minutes
- `status` (text: pending, processing, completed, failed)
- `error_message` (text, nullable)
- `created_at`, `processed_at` (timestamptz)

RLS restrito a admins (mesmo padrao das outras tabelas admin_*).

---

### Passo 5: Edge function para envio de emails

Nova edge function `send-automation-email` que:
1. Recebe o payload com assunto, corpo, destinatario
2. Substitui variaveis dinamicas ({{user_name}}, etc)
3. Envia o email via Resend (sera necessario configurar RESEND_API_KEY)
4. Retorna status de sucesso/falha

---

### Passo 6: Edge function para processar fila (cron)

Nova edge function `process-scheduled-actions` que:
1. Busca acoes pendentes onde `scheduled_for <= NOW()`
2. Executa cada acao (email, webhook, notificacao, grupo)
3. Atualiza status para completed/failed
4. Registra em `admin_automation_logs`

Essa funcao precisa ser chamada periodicamente. Opcoes:
- **pg_cron** no Supabase (a cada 1 minuto)
- Ou chamada via cron externo

---

### Passo 7: Atualizar webhook-receiver

Modificar a funcao `executeAutomations` para:
- Se a acao tem `delay_minutes > 0`: inserir na tabela `admin_scheduled_actions` com `scheduled_for = NOW() + delay`
- Se a acao tem `delay_minutes = 0` ou nao tem delay: executar imediatamente (comportamento atual)
- Para acoes do tipo `send_email` sem delay: chamar a edge function `send-automation-email` diretamente

---

### Passo 8: Atualizar o modal (UI)

No `AdminHubAutomationModal.tsx`:
- Adicionar tipo "Enviar Email" na lista de acoes (icone Mail)
- Formulario de email: assunto, corpo (textarea), destinatario
- Campo de delay em TODAS as acoes (dropdown com opcoes pre-definidas)
- Lista de variaveis dinamicas disponiveis como dica visual

No `useAdminAutomations.ts`:
- Adicionar `"send_email"` ao tipo `ActionType`

---

### Resumo de arquivos

**Novos (4):**
- `supabase/migrations/XXXX_admin_scheduled_actions.sql` -- tabela de fila
- `supabase/functions/send-automation-email/index.ts` -- envio de email
- `supabase/functions/process-scheduled-actions/index.ts` -- processador da fila
- pg_cron job (via migration SQL)

**Modificados (3):**
- `src/components/admin-hub/AdminHubAutomationModal.tsx` -- fix z-index + acao email + campo delay
- `src/hooks/useAdminAutomations.ts` -- tipo send_email + TRIGGER_EVENTS
- `supabase/functions/webhook-receiver/index.ts` -- logica de delay/fila

**Nenhuma alteracao na comunidade.**

---

### Importante: Configuracao do Resend

Para enviar emails reais, sera necessario configurar a chave de API do Resend como secret do projeto. Isso sera solicitado antes da implementacao da edge function de email.

### Fluxo completo exemplo

```text
Admin configura:
  Gatilho: "Novo cadastro"
  Acao 1: Enviar email "Bem-vindo!" (imediato)
  Acao 2: Enviar email "Dicas para comecar" (delay: 8 horas)
  Acao 3: Enviar email "Oferta especial" (delay: 2 dias)

Usuario se cadastra:
  1. webhook-receiver recebe evento "user_registered"
  2. Acao 1 (delay=0): email enviado imediatamente
  3. Acao 2 (delay=480min): inserido na fila com scheduled_for = agora + 8h
  4. Acao 3 (delay=2880min): inserido na fila com scheduled_for = agora + 2 dias
  5. process-scheduled-actions (cron a cada 1min) processa quando chegar a hora
```
