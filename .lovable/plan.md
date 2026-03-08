

# Captura de Receita Real no Rastreamento de Conversões

## Situação atual

A maior parte do sistema ja esta implementada:
- Tabelas `admin_email_events` e `admin_email_conversions` existem
- Edge functions `track-email-event` e `track-email-conversion` funcionam
- Hook `useConversionTracking` existe
- `useSubscription` ja chama `trackConversion('purchase')` no checkout success
- `create-checkout` ja inclui `session_id={CHECKOUT_SESSION_ID}` na URL de sucesso

**O que falta:** capturar o valor real da transacao Stripe e passa-lo para o tracking de conversao. Hoje `trackConversion('purchase')` e chamado com valor 0.

## Alteracoes

### 1. `supabase/functions/check-subscription/index.ts`

- Aceitar `sessionId` opcional no body da request
- Se `sessionId` fornecido, fazer `stripe.checkout.sessions.retrieve(sessionId)` e incluir `amount_total` (convertido de centavos para reais) na resposta

### 2. `src/hooks/useSubscription.ts`

- No `useEffect` de checkout success (linha 195-210), extrair `session_id` dos params
- Passar `sessionId` no body ao invocar `check-subscription`
- Usar o `amount_total` retornado para chamar `trackConversion('purchase', amount_total)`

### O que NAO muda

- Tabelas, RLS, edge functions `track-email-event` e `track-email-conversion`
- Hook `useConversionTracking`
- `create-checkout` (ja inclui session_id)
- Toda UI existente
- `UpgradeModal` e `SubscriptionManagement` (localStorage ja implementado)

