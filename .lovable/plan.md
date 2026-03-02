

## Problema: Email 1 disparado 2 vezes

### Causa Raiz

O Supabase `onAuthStateChange` dispara o evento `SIGNED_IN` **duas vezes** durante o login:
1. Quando o listener detecta a mudanca de estado
2. Quando a sessao e restaurada/confirmada internamente

Isso e um comportamento conhecido do Supabase. Como o `trackEvent('user_login')` e chamado a cada `SIGNED_IN`, o webhook-receiver recebe 2 chamadas, executando a automacao 2 vezes (2 emails imediatos + 2 agendados = potencialmente 4, mas com timing pode resultar em 3).

### Correcao

**Arquivo:** `src/contexts/AuthContext.tsx`

Adicionar um `useRef` para rastrear se o evento `user_login` ja foi disparado na sessao atual. Resetar o flag quando o usuario fizer logout.

```typescript
const loginTrackedRef = useRef(false);

// Dentro do onAuthStateChange:
if (event === 'SIGNED_IN' && session?.user && !loginTrackedRef.current) {
  loginTrackedRef.current = true;
  trackEvent('user_login', { ... });
} else if (event === 'SIGNED_OUT') {
  loginTrackedRef.current = false;
  trackEvent('user_logout', {});
}
```

### Resultado

Cada login dispara exatamente **1 evento `user_login`**, resultando em **1 email imediato + 1 email agendado** (2 emails no total, conforme configurado).

