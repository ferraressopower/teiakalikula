

## Plano: Delays relativos (acumulados) + opções de dias completas

### Problema 1: Delays absolutos vs relativos

Atualmente, cada ação usa `delay_minutes` como offset absoluto desde o gatilho. Exemplo com 3 ações configuradas como "Imediato", "1 dia", "2 dias":
- Email 1: agora (0 min)
- Email 2: +1440 min = 1 dia depois do gatilho
- Email 3: +2880 min = 2 dias depois do gatilho (NÃO 2 dias depois do email 2)

O comportamento desejado é que cada delay seja **relativo à ação anterior** (acumulado):
- Email 1: agora
- Email 2: +1 dia = 1 dia depois do email 1
- Email 3: +2 dias = 3 dias depois do gatilho (1 dia do email 1 + 2 dias do email 2)

### Problema 2: Opções de dias incompletas

O `DELAY_OPTIONS` pula de "3 dias" direto para "7 dias". Faltam os dias 4, 5 e 6.

### Correções

**1. `src/hooks/useAdminAutomations.ts`** - Adicionar dias 4, 5 e 6 ao `DELAY_OPTIONS`:
```
{ value: 5760, label: "4 dias" },
{ value: 7200, label: "5 dias" },
{ value: 8640, label: "6 dias" },
```

**2. `supabase/functions/webhook-receiver/index.ts`** - Na função `executeAutomations`, calcular o delay de cada ação de forma acumulada:
```
let cumulativeDelay = 0;
for (const action of actions) {
  const delayMinutes = action.config.delay_minutes || 0;
  cumulativeDelay += delayMinutes;
  // Usar cumulativeDelay em vez de delayMinutes para scheduledFor
}
```

**3. `supabase/functions/broadcast-automation-email/index.ts`** - Mesma lógica de delay acumulado para broadcasts:
```
let cumulativeDelay = 0;
for (const action of subsequentActions) {
  cumulativeDelay += actionConfig.delay_minutes || 5;
  const scheduledFor = new Date(Date.now() + cumulativeDelay * 60 * 1000);
}
```

**4. Reagendar ações pendentes** - Após o deploy, será necessário verificar e reagendar manualmente as ações pendentes do funil "Boas Vindas Teia" para o usuário `ferraressopower@gmail.com` com os novos horários corretos.

### Resumo do impacto

- Nenhuma mudança de UI além de adicionar opções de dias
- Duas edge functions atualizadas com lógica de delay acumulado
- Redeploy de `webhook-receiver` e `broadcast-automation-email`

