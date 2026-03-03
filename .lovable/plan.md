

## Problemas identificados

### 1. Dados inconsistentes (bug confirmado)
O resumo usa `pings * 30s` = 387 pings * 30 = **193min (3h 13min)**. Mas o grafico diario usa calculo por sessoes que **adiciona +30s por cada bloco de sessao**. Com 179 sessoes, isso adiciona ~89min extras. Por isso o dia 01/03 mostra 255min no grafico enquanto o total geral mostra so 3h 13min. Os dois calculos usam metodos diferentes — esse e o bug.

Dados reais do banco para jacianammeira:
- 01/03: 341 pings = 170min (nao 255min)
- 02/03: 5 pings = 2.5min
- 03/03: 41 pings = 20.5min

### 2. Sessoes fragmentadas demais
O gap de 60s cria micro-sessoes (30s, 1min) que nao fazem sentido. Precisa aumentar o gap e agrupar melhor.

### 3. Paginas visitadas nao sao rastreadas
O payload do `session_ping` so envia `{ user_id }` — nao inclui a pagina atual. Precisa adicionar `window.location.pathname` ao payload.

## Plano de correção

### Arquivo 1: `src/hooks/useSessionTracking.ts`
- Adicionar `window.location.pathname` ao payload do ping para rastrear paginas visitadas.

### Arquivo 2: `src/hooks/useUserSessionTimes.ts`
- **Unificar calculo**: tanto o resumo quanto o detalhe usarao `pings * 30s` (metodo correto e simples).
- **Aumentar gap de sessao** de 60s para 120s para agrupar melhor sessoes consecutivas.
- **Adicionar campo `pages`** no detalhe: buscar paginas distintas visitadas por sessao a partir do payload.
- **Corrigir calculo diario**: usar contagem de pings por dia * 30s em vez de somar durações de sessões com bonus.

### Arquivo 3: `src/components/admin-hub/UserSessionDetailModal.tsx`
- **Sessoes**: mostrar blocos maiores e mais significativos (com gap de 120s).
- **Paginas visitadas**: adicionar seção mostrando as paginas acessadas em cada sessao (quando disponivel no payload).
- **Tooltip do grafico**: mostrar horas e minutos em vez de so minutos.

### Secao tecnica
- O calculo correto e sempre `count(pings) * 30`. O metodo de sessao com +30s por bloco infla artificialmente os numeros.
- Paginas so aparecerao para pings futuros (apos deploy do tracking atualizado). Pings antigos nao tem essa informacao.
- Gap de 120s reduz drasticamente o numero de sessoes fragmentadas (ex: 179 → ~20-30 sessoes reais).

