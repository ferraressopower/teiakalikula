

# Sistema de Email Analytics & Conversion Tracking

O plano do outro projeto está alinhado com o que foi proposto aqui. A única diferença relevante é que o outro projeto usa `community_id` (multi-tenant), que **não se aplica** a este projeto pois é single-tenant. Fora isso, a arquitetura é idêntica.

Vou apresentar o plano final consolidado, usando o layout da imagem como referência visual (cards de métricas + gráfico de linha + tabelas).

---

## Fase 1 — Banco de dados + Edge Function de tracking + Injeção no email

### 1.1 Migration: Novas tabelas

```sql
CREATE TABLE public.admin_email_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  automation_id uuid,
  action_id uuid,
  email_message_id text,
  event_type text NOT NULL, -- EMAIL_SENT, EMAIL_DELIVERED, EMAIL_OPENED, EMAIL_CLICKED, EMAIL_BOUNCED, EMAIL_UNSUBSCRIBED
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE public.admin_email_conversions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  automation_id uuid,
  action_id uuid,
  email_id varchar,
  conversion_type varchar NOT NULL,
  conversion_value numeric DEFAULT 0,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);
```

Indices e RLS para admins (SELECT) + service role (INSERT).

### 1.2 Nova Edge Function: `track-email-event`

- `verify_jwt = false` (acessado por clientes de email)
- **GET `?t=open`**: retorna GIF 1x1 transparente, registra `EMAIL_OPENED`
- **GET `?t=click&url=X`**: registra `EMAIL_CLICKED`, redireciona 302 para URL original
- Parâmetros: `eid` (event_id), `aid` (automation_id), `actid` (action_id), `uid` (user_id)

### 1.3 Alteração em `send-automation-email`

Recebe novos parâmetros opcionais: `automation_id`, `action_id`, `user_id`. Após montar o HTML:
1. Gera `event_id` (uuid)
2. Insere `EMAIL_SENT` em `admin_email_events`
3. Injeta pixel de rastreamento antes do fim do body
4. Reescreve todos `<a href>` para passar pelo tracker redirect
5. Envia o email normalmente (fluxo existente intacto)

### 1.4 Alteração em `webhook-receiver` e `process-scheduled-actions`

Passar `automation_id` e `action.id` (ou `execution_order`) ao chamar `send-automation-email`, para vincular o tracking.

---

## Fase 2 — Dashboard "Email Analytics" (layout conforme imagem)

### 2.1 Nova aba no `AdminHubLayout`

Adicionar "Email Analytics" (ícone `BarChart3`) abaixo de "Automações" no menu lateral.

### 2.2 Componente `AdminHubEmailAnalytics.tsx`

3 sub-abas usando o layout da imagem fornecida:

**Visão Geral:**
- Cards: Enviados, Entregues, Abertos (%), Clicados (%), Bounced, Conversões, Receita
- Gráfico de linha (recharts) com toggle 7d/30d: séries Enviados, Abertos, Clicados
- Ranking de automações por performance

**Por Automação:**
- Dropdown para selecionar automação
- Funil visual: Enviados → Entregues → Abertos → Clicados → Convertidos (barras decrescentes)
- Tabela por email/ação: enviados, abertos, taxa abertura, cliques, taxa clique, conversões, receita

**Histórico de Usuários:**
- Busca por nome/email
- Timeline de interações: emails recebidos, abertos, clicados, conversões

### 2.3 Hook `useEmailAnalytics.ts`

Queries agregadas em `admin_email_events` e `admin_email_conversions` com filtros por período/automação/usuário.

---

## Fase 3 — Sistema de conversões

- Ao ocorrer eventos como `purchase`, `plan_upgrade`, busca o último `EMAIL_CLICKED` do usuário (janela de 7 dias) e registra conversão atribuída
- O link de pagamento Stripe é lido dinamicamente — não será hardcoded
- Tipos: `purchase`, `upgrade`, `signup`, `custom`

## Fase 4 — Responsividade e polish

- Cards empilhados em mobile, tabelas com scroll horizontal
- Empty states com ilustrações
- Date range picker

---

## Resumo de arquivos

| Arquivo | Ação |
|---------|------|
| Migration SQL | Criar tabelas `admin_email_events` e `admin_email_conversions` |
| `supabase/functions/track-email-event/index.ts` | **Novo** — pixel + redirect tracker |
| `supabase/functions/send-automation-email/index.ts` | Adicionar injeção de pixel e rewrite de links |
| `supabase/functions/webhook-receiver/index.ts` | Passar `automation_id` e `action_id` ao enviar email |
| `supabase/functions/process-scheduled-actions/index.ts` | Idem acima |
| `supabase/config.toml` | Adicionar `track-email-event` com `verify_jwt = false` |
| `src/components/admin-hub/AdminHubLayout.tsx` | Adicionar aba "Email Analytics" |
| `src/components/admin-hub/AdminHubEmailAnalytics.tsx` | **Novo** — dashboard com 3 sub-abas |
| `src/hooks/useEmailAnalytics.ts` | **Novo** — queries agregadas |

## O que NÃO muda

- Nenhuma tabela existente alterada
- Nenhum componente de UI existente modificado
- Nenhuma edge function existente com comportamento alterado (apenas parâmetros adicionais opcionais)
- Nenhuma dependência nova (usa recharts já instalado)
- Nenhum uso de Lovable Cloud
- Fluxo de envio de emails continua idêntico

## Proposta de execução

Implementar **Fase 1 + Fase 2** primeiro (banco + tracking + dashboard), depois **Fase 3 + 4** na sequência.

