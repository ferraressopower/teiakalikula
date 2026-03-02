

## Diagnostico: 3 emails disparados (deveria ser 1 imediato)

### Causa Raiz

O problema tem duas origens combinadas:

1. **React StrictMode** (`src/main.tsx`): Em modo de desenvolvimento/preview, o React monta, desmonta e remonta os componentes. Isso reseta o `useRef(false)` que protegia contra duplicatas, permitindo que o `SIGNED_IN` dispare `user_login` novamente apos o remount.

2. **`useSessionTracking` cleanup**: Quando o StrictMode desmonta o componente, o cleanup dispara `trackEvent("user_logout")`, o que pode causar efeitos colaterais e confusao no tracking.

Fluxo atual com StrictMode:
```text
Mount 1:  SIGNED_IN → ref=true → trackEvent('user_login')  [1o]
Unmount:  cleanup → trackEvent('user_logout') → ref reseta para false
Mount 2:  SIGNED_IN → ref=false → trackEvent('user_login')  [2o]
getSession: SIGNED_IN novamente → ref=false → trackEvent('user_login') [3o]
```

### Correcao (2 arquivos)

**1. `src/contexts/AuthContext.tsx`**
- Substituir `useRef(false)` por `sessionStorage` para persistir o flag de tracking entre remounts do React
- Usar `sessionStorage.getItem('login_tracked')` para verificar se ja foi disparado
- Setar `sessionStorage.setItem('login_tracked', 'true')` apos disparar
- Remover no `SIGNED_OUT` com `sessionStorage.removeItem('login_tracked')`

**2. `src/hooks/useSessionTracking.ts`**
- Remover `trackEvent("user_logout")` do cleanup do useEffect (causa falsos logouts durante remounts do StrictMode)
- O logout real ja e tratado pelo `AuthContext` no evento `SIGNED_OUT`

### Resultado

Cada login dispara exatamente **1 evento `user_login`**, independente de StrictMode ou remounts. A automacao executa 1 email imediato + 1 agendado = 2 emails totais (conforme configurado).

