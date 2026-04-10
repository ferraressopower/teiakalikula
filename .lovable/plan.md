
Objetivo: corrigir a tabela “Métricas por Email do Fluxo” para que os números apareçam nas linhas dos emails atuais da automação DISPARO, sem alterar o fluxo de envio nem a estrutura dos emails.

Diagnóstico confirmado:
- A automação DISPARO atual é `4881b14e-a878-4588-a33f-57de0a282728`.
- As ações atuais têm IDs novos, mas 100% dos 293 eventos dessa automação ainda apontam para IDs antigos.
- Ou seja: o problema não foi “o nome” da automação, e sim a recriação das ações.
- O código atual já tenta incluir ações órfãs, mas faz isso criando linhas separadas por `action_id` antigo.
- Isso não resolve sua tela, porque a tabela principal continua mostrando as ações atuais zeradas.
- Além disso, aberturas e cliques antigos quase nunca têm `metadata.subject`, então não dá para atribuí-los corretamente olhando evento por evento.
- O último clique real dessa automação existe no banco: `2026-04-09 18:52:37+00`, ligado ao action_id antigo `3891a008-...`, que corresponde ao email “Talvez você não esteja começando do zero”.

Correção proposta:
1. Ajustar `src/hooks/useEmailAnalytics.ts`, na função `getActionMetrics`.
2. Criar um mapa de reconciliação entre IDs antigos e ações atuais:
   - primeiro, montar as ações atuais por `subject`;
   - depois, percorrer os eventos antigos `EMAIL_SENT` e descobrir qual `action_id` órfão corresponde a qual subject;
   - com isso, criar um mapa `orphanActionId -> currentActionId`.
3. Ao somar métricas:
   - se o evento usar um `action_id` atual, soma normal;
   - se usar um `action_id` antigo já reconciliado, somar dentro da linha da ação atual correspondente;
   - se usar um `action_id` antigo sem correspondência por subject, aí sim manter como linha legada separada.
4. Aplicar a mesma reconciliação para:
   - `EMAIL_SENT`
   - `EMAIL_OPENED`
   - `EMAIL_CLICKED`
   - conversões em `admin_email_conversions`
5. Manter a ordem visual atual da tabela e não mudar nenhum componente da UI, só a lógica de agregação.

Resultado esperado para a DISPARO:
- As linhas atuais deixarão de ficar zeradas.
- Os primeiros emails passarão a mostrar os dados reais agregados dos IDs antigos:
  - “Talvez você já tenha sentido isso” → 56 envios, 19 aberturas, 3 cliques
  - “Quando o chamado vem… e depois se perde” → 55 envios, 15 aberturas, 1 clique
  - “Talvez você não esteja começando do zero” → 55 envios, 14 aberturas, 1 clique
  - “Como isso começa a tomar forma” → 55 envios, 19 aberturas, 0 cliques
- O último clique ficará corretamente refletido na linha do email correspondente, em vez de ficar “perdido” num ID antigo.

Arquivo a alterar:
- `src/hooks/useEmailAnalytics.ts`

Detalhe técnico:
```text
Hoje:
action_id antigo -> vira linha órfã separada
ação atual -> continua zerada

Depois da correção:
action_id antigo -> reconciliado por subject -> soma na ação atual correta
somente órfãos sem match real -> continuam como linha legada
```

Validação após implementar:
- Conferir na automação DISPARO se a soma das linhas bate com o funil do topo.
- Confirmar que a linha “Talvez você não esteja começando do zero” passa a mostrar 1 clique.
- Confirmar que não houve mudança no envio, só na leitura/agrupamento das métricas.
