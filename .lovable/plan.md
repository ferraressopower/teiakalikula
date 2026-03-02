

## Problema Identificado: 5 E-mails Duplicados

### Causa Raiz

O evento `user_login` esta sendo disparado **duas vezes** a cada login:

1. **`AuthContext.tsx` (linha 42)**: dispara `trackEvent('user_login')` no evento `SIGNED_IN`
2. **`useSessionTracking.ts` (linha 13)**: dispara `trackEvent('user_login')` novamente quando o `userId` muda

Cada disparo aciona a automacao "teste" que tem **2 acoes de email** (1 imediata + 1 agendada com 5min de delay). Resultado: 2 disparos x 2 acoes = 4 emails imediatos/agendados, mais 1 da fila de agendamento pendente = **5 emails**.

### Correcao

**1. Remover o `trackEvent('user_login')` duplicado de `useSessionTracking.ts`**

O `useSessionTracking` ja recebe o `userId` do `AuthContext`, que ja dispara o evento. Manter apenas o disparo no `AuthContext.tsx` (que e o local correto, pois responde ao evento real de login do Supabase).

**Arquivo:** `src/hooks/useSessionTracking.ts`
- Remover a linha `trackEvent("user_login", { user_id: userId });` (linha 13)
- Manter apenas o heartbeat (`session_ping`) e o cleanup (`user_logout`)

Nenhum outro arquivo sera alterado. A automacao, o broadcast, o SMTP e a UI permanecem intactos.

### Resultado Esperado

Cada login dispara **1 unico** evento `user_login`, que executa a automacao uma vez com suas acoes configuradas (1 email imediato + 1 agendado).

