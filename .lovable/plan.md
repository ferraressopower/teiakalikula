

## Problema: Delays cumulativos em vez de absolutos

O bug esta na linha 208-212 do `broadcast-automation-email/index.ts`. O codigo **acumula** os delays de cada acao em vez de tratar cada delay como absoluto.

Sua configuracao:
- #1: Imediato (0 min)
- #2: 1 dia (1440 min)
- #3: 2 dias (2880 min)
- #4: 3 dias (4320 min)
- #5: 5760 min (4 dias)
- #6: 7200 min (5 dias)
- #7: 8640 min (6 dias)

O que o codigo faz (cumulativo):
- #2: 0 + 1440 = 1440 min (1 dia) - correto por coincidencia
- #3: 1440 + 2880 = 4320 min (3 dias) - errado, deveria ser 2 dias
- #4: 4320 + 4320 = 8640 min (6 dias) - errado, deveria ser 3 dias
- E assim por diante, inflando cada vez mais

O delay configurado em cada acao ja e o valor absoluto (quantos minutos apos o disparo), mas o codigo soma todos sequencialmente.

## Correcao

**`supabase/functions/broadcast-automation-email/index.ts`** (linhas 208-214)

Substituir o calculo cumulativo por calculo absoluto:

```typescript
// ANTES (errado - cumulativo):
let cumulativeDelayMinutes = firstConfig.delay_minutes || 0;
for (...) {
  cumulativeDelayMinutes += (actionConfig.delay_minutes || 5);
  const scheduledFor = new Date(Date.now() + cumulativeDelayMinutes * 60 * 1000);

// DEPOIS (correto - absoluto):
for (...) {
  const delayMinutes = actionConfig.delay_minutes || 5;
  const scheduledFor = new Date(Date.now() + delayMinutes * 60 * 1000);
```

Remover a variavel `cumulativeDelayMinutes` e usar diretamente o `delay_minutes` de cada acao. Nenhuma outra mudanca necessaria.

