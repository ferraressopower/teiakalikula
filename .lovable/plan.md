
Objetivo: eliminar o disparo duplicado de `user_login` (e portanto 2 emails imediatos), sem alterar UI, fluxos existentes ou comportamento de ações agendadas.

1) Diagnóstico confirmado
- O frontend hoje tem apenas 1 emissor de `user_login` (`AuthContext`).
- Mesmo assim, o banco mostra eventos duplicados com o mesmo `user_id` em poucos segundos (ex.: `23:43:53` e `23:44:02`).
- Isso indica duplicação entre contextos de execução (ex.: múltiplas abas/instâncias), algo que deduplicação só no cliente não consegue garantir.
- A automação está correta (1 imediata + agendadas). O problema é o evento `user_login` entrar 2 vezes no `webhook-receiver`.

2) Abordagem (correção definitiva)
Implementar deduplicação server-side no `webhook-receiver` para `user_login`, mantendo todo o resto intacto.

Arquivo:
- `supabase/functions/webhook-receiver/index.ts`

Mudanças planejadas:
- Adicionar constante de janela de dedupe no servidor (ex.: `LOGIN_EVENT_DEDUP_WINDOW_MS = 120000`).
- Normalizar identificador do usuário no receiver:
  - prioridade: JWT (`userId` já validado)
  - fallback: `payload.user_id` (quando existir)
- Antes de salvar/executar automações para `user_login`:
  - consultar `admin_events_log` por evento `user_login` do mesmo usuário nos últimos 120s (`received_at >= now - janela`).
  - se existir, retornar `200` com `deduped: true` e **não** executar webhook/automação novamente.
- Se não for duplicado:
  - seguir fluxo atual (salvar evento, disparar endpoints, executar automações) sem mudanças de comportamento.

3) Escopo protegido (sem impacto colateral)
- Não alterar páginas, componentes, UX, autenticação visual ou fluxo de login.
- Não alterar regra de automações “imediato + agendados”.
- Não limpar fila antiga (conforme sua decisão).
- Mudança focada em 1 arquivo backend (receiver), apenas na prevenção de duplicata de `user_login`.

4) Validação após implementação
- Fazer login 1 vez e verificar:
  - `admin_events_log`: apenas 1 novo `user_login` efetivo no período da janela.
  - logs da function: segunda chegada deve aparecer como deduplicada.
  - `admin_automation_logs`: apenas 1 ação imediata “success” por login, mantendo as agendadas esperadas.
- Teste end-to-end recomendado:
  - repetir com preview + outra aba aberta para confirmar que ainda assim sai só 1 email imediato.

Se quiser, no passo seguinte eu implemento exatamente esse patch server-side minimalista.
  
Seção técnica
- Motivo de robustez: dedupe no cliente (módulo/session/local storage) não cobre múltiplos runtimes simultâneos.
- Dedupe no receiver garante idempotência no ponto único de entrada do evento.
- Janela sugerida: 120s (cobre duplicatas observadas sem bloquear logins reais com intervalo normal; ajustável).
