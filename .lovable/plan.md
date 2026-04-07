

# Mostrar historico de cliques ao clicar no card "Clicados"

## Problema
O admin ve "5 cliques" no card mas nao sabe quem clicou. Precisa de uma forma de ver os usuarios que clicaram e em qual link/email.

## Solucao
Tornar o card "Clicados" clicavel. Ao clicar, abrir um modal (Dialog) mostrando a lista de todos os eventos de clique no periodo, com nome do usuario, data/hora, URL clicada e nome da automacao.

## Arquivos envolvidos

### 1. `src/hooks/useEmailAnalytics.ts`
- Adicionar uma funcao/hook `useClickDetails` que, dado os eventos ja carregados, filtra apenas `EMAIL_CLICKED`, extrai os `user_id`s unicos, busca os `display_name` de `profiles`, e retorna a lista formatada com: nome do usuario, data, URL clicada, automation_id.
- Para obter o email real do usuario (que esta em `auth.users`), criar uma chamada GET a `broadcast-automation-email` (que ja tem a logica de buscar emails via service role) ou, mais simples, adicionar um endpoint dedicado na mesma edge function.

### 2. `supabase/functions/broadcast-automation-email/index.ts`
- Adicionar um novo handler GET com query param `?action=resolve-emails` que recebe uma lista de `user_id`s e retorna os emails correspondentes de `auth.users`. Restrito a admins (ja tem a verificacao).

### 3. `src/components/admin-hub/AdminHubEmailAnalytics.tsx`
- Tornar o card "Clicados" clicavel (cursor pointer, hover state).
- Adicionar um Dialog que abre ao clicar, mostrando uma tabela com:
  - Nome do usuario (display_name)
  - Email (resolvido via edge function)
  - Data/hora do clique
  - URL clicada
  - Nome da automacao
- Ordenar por data decrescente.

## Detalhes tecnicos

**Resolucao de emails**: Os eventos de clique ja tem `user_id`. O `profiles` tem `display_name` mas nao email. Vou usar a edge function `broadcast-automation-email` (que ja usa service role) para resolver user_ids em emails, adicionando um action type `resolve-emails` no GET handler.

**Dados ja disponiveis**: Os `events` ja sao carregados pelo hook `useEmailAnalytics` com paginacao. Basta filtrar por `event_type === 'EMAIL_CLICKED'` e enriquecer com profiles + emails.

**Fluxo**:
1. Admin clica no card "Clicados"
2. Modal abre
3. Filtra eventos de clique do periodo atual
4. Busca display_names de profiles + emails via edge function
5. Exibe tabela com todas as informacoes

## O que nao muda
- Nenhuma outra interface, card, tab ou funcionalidade
- O fluxo de automacoes, envio de email, tracking continua igual
- As demais metricas e graficos permanecem intactos

