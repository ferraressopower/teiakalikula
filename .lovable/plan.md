

## Diagnostico: 2 eventos `user_login` com 11 segundos de diferenca

### Evidencia dos Logs

```text
23:21:48  Event user_login: saved, dispatched to 1 endpoints
23:21:59  Event user_login: saved, dispatched to 1 endpoints
```

### Causa Raiz

O guard com `sessionStorage` funciona para disparos sincronos (StrictMode), mas falha contra um segundo `SIGNED_IN` emitido pelo Supabase ~11 segundos depois (token refresh automatico apos login). O `sessionStorage.getItem('login_tracked')` esta setado, porem o Supabase pode emitir o evento `SIGNED_IN` mais de uma vez durante o fluxo de restauracao de sessao — e em alguns cenarios o `sessionStorage` pode ser limpo/resetado por race conditions entre os dois listeners (`AuthContext` e `Auth.tsx`).

### Correcao: Deduplicacao por timestamp no modulo

**Arquivo:** `src/contexts/AuthContext.tsx`

Substituir o guard de `sessionStorage` por uma **variavel de modulo** (fora do React) com **timestamp de deduplicacao**. Se um `user_login` ja foi disparado nos ultimos 60 segundos, ignorar.

```typescript
// Variavel de modulo — sobrevive a StrictMode, remounts e navegacao
let lastLoginTrackTimestamp = 0;
const LOGIN_DEDUP_WINDOW_MS = 60_000; // 60 segundos
```

Dentro do `onAuthStateChange`:
```typescript
if (event === 'SIGNED_IN' && session?.user) {
  const now = Date.now();
  if (now - lastLoginTrackTimestamp > LOGIN_DEDUP_WINDOW_MS) {
    lastLoginTrackTimestamp = now;
    trackEvent('user_login', { ... });
  }
} else if (event === 'SIGNED_OUT') {
  lastLoginTrackTimestamp = 0; // reset para permitir novo login
}
```

Remover as referencias a `sessionStorage.getItem/setItem('login_tracked')`.

### Por que isso resolve

- Variavel de modulo nao e resetada por StrictMode, remounts ou navegacao
- Janela de 60s garante que qualquer `SIGNED_IN` duplicado (refresh, restore) seja ignorado
- Reset no `SIGNED_OUT` permite tracking correto no proximo login

### Resultado Esperado

1 login = 1 evento `user_login` = 1 email imediato + 1 email agendado (2 emails conforme configurado).

