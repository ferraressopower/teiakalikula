

## Por que muitos usuarios tem 0 pings

### Causa raiz

O sistema de `session_ping` (heartbeat a cada 30s) so comecou a registrar dados em **23 de fevereiro de 2026**. Dos 47 usuarios cadastrados, muitos se registraram **meses antes** (desde julho de 2025). Esses usuarios simplesmente nao tinham o tracking ativo quando usaram a plataforma — o codigo ainda nao existia.

Dos 47 usuarios totais, apenas 17 tem pelo menos 1 ping registrado. Os outros 30 se cadastraram e usaram a plataforma antes do tracking existir, ou nunca mais voltaram depois que ele foi implementado.

Voce tem razao que ao se cadastrar o usuario fica logado por alguns segundos/minutos, mas o heartbeat so comecou a funcionar recentemente. Nao ha como recuperar dados retroativos.

### O que pode ser feito

Nao ha correcao possivel para dados passados — o tracking nao existia. Mas podemos melhorar a visualizacao:

1. **Separar visualmente** usuarios "sem dados" dos que tem tempo registrado, com uma nota explicativa tipo "Sem dados de sessao (cadastro anterior ao rastreamento)" em vez de "0s"
2. **Mostrar a data de cadastro** ao lado de cada usuario com 0 pings, para deixar claro que sao contas antigas
3. **Adicionar um aviso/banner** no topo da aba explicando: "O rastreamento de sessao esta ativo desde 23/02/2026. Usuarios cadastrados antes dessa data podem nao ter dados registrados."

### Mudancas

**`src/components/admin-hub/AdminHubSessionsTab.tsx`**
- Adicionar banner informativo no topo sobre a data de inicio do tracking
- Exibir "Sem dados" em vez de "0s" para usuarios sem pings, com a data de cadastro visivel

**`src/hooks/useUserSessionTimes.ts`**
- Incluir campo `registered_at` no retorno (ja disponivel via edge function ou profiles `created_at`) para exibir quando o usuario se cadastrou

