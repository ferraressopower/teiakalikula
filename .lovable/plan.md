
Objetivo: corrigir o dashboard de Email Analytics para voltar a mostrar os disparos após 27/03, sem mexer em outras partes da estrutura.

Diagnóstico
- O problema é real e não é visual apenas.
- O banco continua recebendo eventos novos depois de 27/03.
- O travamento acontece no frontend porque o hook `useEmailAnalytics` busca `admin_email_events` e `admin_email_conversions` com `select("*")` sem paginação.
- No Supabase, essa consulta acaba limitada na prática aos primeiros 1000 registros retornados.
- A sua tela confirma isso: os cards somam exatamente 1000 eventos (`756 enviados + 240 abertos + 3 clicados + 1 bounced`), então o dashboard ficou “congelado” quando atingiu esse teto.

Arquivos envolvidos
- `src/hooks/useEmailAnalytics.ts`
- Opcionalmente, um ajuste mínimo em `src/components/admin-hub/AdminHubEmailAnalytics.tsx` apenas se quisermos mostrar estado de erro/carregamento mais claro

Plano de correção
1. Corrigir a leitura de eventos no hook
- Substituir a consulta simples por uma estratégia que carregue todos os registros do período sem ficar presa ao limite padrão.
- Fazer isso para:
  - `admin_email_events`
  - `admin_email_conversions`

2. Manter a lógica atual de métricas
- Não mudar os cálculos de overview, gráfico, funil, ranking e histórico.
- Apenas garantir que `events` e `conversions` venham completos.

3. Implementação sugerida
- Criar uma função interna no hook para buscar em lotes, por exemplo:
  - ordenar por `created_at`
  - usar `.range(from, to)` em páginas de 500 ou 1000 registros
  - acumular até retornar menos que o tamanho do lote
- Reaproveitar essa função nas duas queries principais.

4. Preservar comportamento existente
- Não alterar UI, tabs, filtros, workflow de automações, envio de email ou tracking.
- Não mexer em edge functions nem em tabelas.
- A mudança fica isolada no consumo dos dados analíticos.

5. Pequena blindagem adicional
- Adicionar tratamento de erro no hook/query para evitar tela “silenciosamente errada” se a consulta falhar.
- Se necessário, mostrar estado de erro discreto no componente de analytics, sem alterar layout fora dessa área.

Resultado esperado
- Os cards “Enviados”, “Entregues”, “Abertos” etc. voltarão a subir normalmente.
- O gráfico deixará de parar no dia 27 e passará a mostrar os dias 28, 29, 30, 31, 01, 02, 03...
- A correção não interfere na estrutura que já está funcionando.

Detalhe técnico
- Hoje o hook depende de:
  - `.from("admin_email_events").select("*").gte(...).lte(...).order(...)`
  - `.from("admin_email_conversions").select("*").gte(...).lte(...).order(...)`
- A correção é trocar essas consultas por paginação explícita com `.range(...)`, acumulando todos os registros do intervalo antes de calcular:
  - `overview`
  - `dailyMetrics`
  - `automationMetrics`
  - `getActionMetrics`
  - `getFunnelData`

Validação após implementação
- Conferir se os totais deixam de ficar presos em 756/755.
- Conferir se o gráfico exibe dados após 27/03.
- Conferir se as abas “Visão Geral”, “Por Automação” e “Histórico” continuam funcionando.
- Testar em desktop e mobile para garantir que nada mudou fora da área afetada.
