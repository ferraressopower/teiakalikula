

# Broadcast em lotes para evitar timeout

## Problema
A edge function `broadcast-automation-email` recebe todos os usuarios de uma vez e processa sequencialmente com delay de 600ms entre cada um. Com 68 usuarios, o tempo excede o limite de 60s da edge function, e apenas ~30 sao processados antes do timeout.

## Solucao
Dividir o envio em lotes (batches) no frontend. Em vez de enviar todos os usuarios em uma unica chamada, o hook `useBroadcastSend` envia lotes de 10 usuarios por vez, aguarda cada lote terminar, e acumula os resultados. Assim cada chamada processa no maximo 10 usuarios (~6s + overhead), bem dentro do limite de timeout.

A edge function nao precisa de nenhuma alteracao -- o email continua funcionando exatamente como esta.

## Arquivos alterados

### 1. `src/hooks/useAdminBroadcast.ts`
- Alterar `useBroadcastSend` para aceitar um callback de progresso
- No `mutationFn`, dividir o array `users` em chunks de 10
- Enviar cada chunk sequencialmente via `supabase.functions.invoke`
- Acumular `sent`, `failed`, `scheduled`, `errors` de cada resposta
- Retornar o total consolidado

### 2. `src/components/admin-hub/AdminHubBroadcastTab.tsx`
- Adicionar estado `batchProgress` (ex: `{ current: 3, total: 7 }`) para mostrar progresso real
- Atualizar a barra de progresso para mostrar percentual real em vez de indeterminado (ex: "Lote 3 de 7...")
- Passar callback de progresso ao chamar o mutation

## Detalhe tecnico

```text
Frontend                          Edge Function
   |                                    |
   |-- POST (users[0..9]) ------------>|  ~6s
   |<-- { sent:10, failed:0 } --------|
   |                                    |
   |-- POST (users[10..19]) ---------->|  ~6s
   |<-- { sent:10, failed:0 } --------|
   |                                    |
   |-- POST (users[20..29]) ---------->|  ~6s
   |   ...                             |
   |                                    |
   | Progresso: "Lote 3 de 7"          |
```

Tamanho do lote: 10 usuarios (seguro dentro do timeout de 60s).

## O que nao muda
- Edge function `broadcast-automation-email` -- zero alteracoes
- Logica de envio de email, scheduling, logs -- tudo intacto
- Nenhuma outra interface ou funcionalidade

