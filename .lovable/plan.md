

## Diagnostico: Por que ainda chegam 2 emails

### Evidencia nos dados

Eventos `user_login` registrados no banco para o ultimo teste:

```text
23:28:25  user_login  ← logo antes do logout (race condition)
23:28:39  user_login  ← login real (primeira acao imediata)
23:29:55  user_login  ← segundo SIGNED_IN do Supabase (76 segundos depois)
```

Cada `user_login` dispara a automacao "teste" que tem 3 acoes (1 imediata + 1 agendada 5min + 1 agendada 1dia). O segundo evento gera mais 1 email imediato, resultando nos 2 emails que voce recebe.

### Duas causas combinadas

1. **Reset no logout**: O codigo faz `lastLoginTrackTimestamp = 0` no `SIGNED_OUT`, permitindo que o proximo `SIGNED_IN` passe direto pela deduplicacao mesmo se acontecer segundos depois.

2. **Janela de 60s curta demais**: O Supabase emite um segundo evento `SIGNED_IN` ~76 segundos apos o primeiro (restauracao/refresh de sessao). Como 76 > 60, o evento passa pela janela de deduplicacao e dispara a automacao novamente.

### Correcao (1 arquivo)

**Arquivo:** `src/contexts/AuthContext.tsx`

Duas mudancas simples:

1. **Aumentar a janela de deduplicacao** de 60 segundos para **5 minutos** (300.000ms). Nenhum usuario real faz login duas vezes em 5 minutos, e isso bloqueia qualquer `SIGNED_IN` duplicado do Supabase.

2. **Remover o reset** `lastLoginTrackTimestamp = 0` do handler de `SIGNED_OUT`. Sem o reset, mesmo que o usuario faca logout e re-login rapido, a janela de 5 minutos protege contra duplicatas.

```typescript
// ANTES
const LOGIN_DEDUP_WINDOW_MS = 60_000;

// DEPOIS
const LOGIN_DEDUP_WINDOW_MS = 300_000; // 5 minutos
```

```typescript
// ANTES (remover o reset)
} else if (event === 'SIGNED_OUT') {
  lastLoginTrackTimestamp = 0;  // ← REMOVER esta linha
  trackEvent('user_logout', {});
}

// DEPOIS
} else if (event === 'SIGNED_OUT') {
  trackEvent('user_logout', {});
}
```

### Resultado esperado

1 login = exatamente 1 `user_login` no banco = 1 email imediato + emails agendados conforme configurado. O segundo `SIGNED_IN` do Supabase (que chega 76s depois) sera bloqueado pela janela de 5 minutos.

