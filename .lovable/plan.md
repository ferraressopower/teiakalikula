

# Fase 3 — Sistema de Atribuição de Conversões

O plano do outro projeto está alinhado. Adaptações para este projeto: sem `community_id`, sem `UpgradeUrlListener` (não existe aqui), sem `Setup.tsx`. O ponto de integração para checkout success é o hook `useSubscription.ts` (linha 196).

---

## 1. Nova Edge Function: `track-email-conversion`

**Arquivo:** `supabase/functions/track-email-conversion/index.ts`

- Aceita POST com `{ user_id, conversion_type, conversion_value, metadata }`
- Valida autenticação via `getClaims()` no header Authorization
- Busca o `EMAIL_CLICKED` mais recente do usuário nos últimos 7 dias em `admin_email_events`
- Se encontrar, insere em `admin_email_conversions` com `automation_id`, `action_id` e `email_id` atribuídos
- Se não encontrar clique recente, registra conversão sem atribuição
- Usa service role key para insert

## 2. Atualizar `supabase/config.toml`

Adicionar:
```toml
[functions.track-email-conversion]
verify_jwt = false
```

## 3. Novo hook: `src/hooks/useConversionTracking.ts`

- Expõe função `trackConversion(type, value?, metadata?)`
- Obtém `user.id` do `useAuth()`
- Chama `supabase.functions.invoke('track-email-conversion', { body: {...} })`
- Fire-and-forget (não bloqueia)

## 4. Integração no fluxo de checkout success

**Arquivo:** `src/hooks/useSubscription.ts`

No `useEffect` que detecta `checkout=success` (linha 196), adicionar chamada `trackConversion('purchase')` antes de limpar os params. Import do hook `useConversionTracking`.

**Arquivo:** `src/components/modals/UpgradeModal.tsx`

No `handleUpgrade`, antes de abrir a aba do Stripe, salvar em `localStorage` um flag `email_conversion_pending` com `{ user_id, timestamp }` para garantir atribuição caso o retorno seja em outra página.

**Arquivo:** `src/components/settings/SubscriptionManagement.tsx`

No `handleSubscribe`, mesma lógica de `localStorage` que o UpgradeModal.

## 5. Tipos de conversão suportados

| Tipo | Gatilho |
|------|---------|
| `purchase` | Retorno do checkout Stripe com sucesso |
| `upgrade` | Upgrade de plano (futuro) |
| `signup` | Cadastro via link de automação (futuro) |
| `custom` | Extensível |

## O que NÃO muda

- Fluxo de pagamento existente intacto
- `track-email-event` não é alterado
- Dashboard de analytics já lê de `admin_email_conversions` (funciona automaticamente)
- Nenhuma tabela nova (tabelas já existem da Fase 1)
- Nenhuma UI existente modificada visualmente

