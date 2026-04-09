

# Corrigir métricas zeradas na tabela "Por Email do Fluxo"

## Problema
A tabela "Métricas por Email do Fluxo" mostra tudo zerado mesmo com 166 envios, 44 aberturas e 4 cliques registrados no funil acima.

## Causa raiz
Quando a automação "DISPARO" foi editada (ações deletadas e recriadas), os IDs das ações mudaram. Os eventos em `admin_email_events` ainda referenciam os IDs antigos (ex: `d6bbc17f...`, `3891a008...`), mas a tabela `admin_automation_actions` agora tem IDs novos (ex: `589a95f0...`). O código de `getActionMetrics` filtra apenas por IDs válidos da tabela de ações atual, descartando todos os eventos históricos → tudo zerado.

Os eventos antigos contêm o `subject` no campo `metadata`, então é possível recuperar a informação mesmo sem match de ID.

## Solução
Alterar `getActionMetrics` em `useEmailAnalytics.ts` para incluir eventos com `action_id` que não existem na tabela de ações atual (IDs órfãos). Para esses eventos, extrair o subject do `metadata` do evento e criar entradas na tabela de métricas.

## Arquivo alterado
`src/hooks/useEmailAnalytics.ts` — função `getActionMetrics` (linhas 280-338)

## Lógica da correção
1. Manter o fluxo atual para ações válidas (match com `admin_automation_actions`)
2. Adicionar um segundo passo: processar eventos da mesma automação cujo `action_id` NÃO está no set de ações válidas
3. Agrupar esses eventos órfãos por `action_id`, extraindo o subject de `metadata.subject`
4. Adicionar esses grupos ao final da lista de métricas (após as ações válidas)
5. Aplicar a mesma lógica para conversões órfãs

Resultado: a tabela mostrará tanto as ações atuais (com dados futuros) quanto as ações históricas órfãs (com os 166 envios, 44 aberturas, 4 cliques reais).

