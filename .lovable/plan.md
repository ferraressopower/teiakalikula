

## Projeto: Sistema Administrativo + Automacoes + Webhooks + Email Engine

### Visao Geral

Este e um projeto muito grande -- equivale a construir uma plataforma completa de automacao de marketing (similar ao ActiveCampaign ou Mailchimp). Para garantir qualidade e nao quebrar nada da comunidade existente, vamos dividir em **4 fases independentes**, cada uma entregando valor funcional.

A comunidade existente (React + Supabase) permanecera **100% intacta**. Todo o novo sistema sera modular e desacoplado.

---

### FASE 1 -- Infraestrutura Base + Dashboard SPA (Primeira entrega)

**O que sera construido:**

1. **Nova rota `/admin-hub`** -- Dashboard SPA completamente novo e separado do painel admin atual (`/admin`)
2. **Novo ponto de acesso** -- Item "Painel Avancado" no dropdown do avatar do usuario (visivel apenas para admins), sem alterar o icone de configuracoes existente no Header
3. **Tabelas novas no Supabase** (totalmente separadas das existentes):
   - `admin_external_users` -- espelho de dados de usuarios recebidos via webhooks
   - `admin_events_log` -- log de todos os eventos recebidos
   - `admin_sessions` -- dados de sessao (login, heartbeat, logout)
   - `admin_webhook_endpoints` -- endpoints de webhook configurados
   - `admin_webhook_logs` -- logs de disparos de webhook
4. **Dashboard com metricas**:
   - Cards: novos usuarios hoje, novos 7 dias, assinaturas ativas, tempo medio de sessao
   - Lista dos ultimos 10 usuarios com nome, email, data de cadastro
   - Botao "Ver Todos" abrindo drawer lateral com busca, filtros e exportacao
5. **Gestao Admin** via modais:
   - Criar/remover admin
   - Visualizar permissoes

**Interface:** Tudo em uma unica tela SPA, com abas laterais (sidebar interna), modais e drawers. Zero navegacao entre paginas.

---

### FASE 2 -- Sistema de Webhooks + Tracking de Eventos

**O que sera construido:**

1. **Edge Function `webhook-receiver`** -- endpoint que recebe eventos da comunidade
2. **Disparo de eventos** no frontend (desacoplado via funcao utilitaria):
   - `user_registered`, `user_login`, `user_logout`
   - `page_view`, `video_watched`, `button_clicked`
   - `session_ping` (heartbeat)
3. **Painel de Webhooks** (aba no dashboard SPA):
   - Cadastro de multiplos endpoints de destino
   - Logs com status HTTP, timestamp, payload
   - Botao de reenvio
   - Retries automaticos (ate 3 tentativas)
   - Timeout configuravel
4. **Calculo de sessao**:
   - Baseado em login + heartbeat + logout
   - Heartbeat configuravel (default: 30s)

---

### FASE 3 -- Engine de Automacoes (Inspirado no AutomatorWP)

**O que sera construido:**

1. **Tabelas**:
   - `admin_automations` -- definicao das automacoes (trigger, conditions, actions)
   - `admin_automation_runs` -- execucoes e logs
   - `admin_tags` -- sistema de tags para usuarios
   - `admin_user_tags` -- relacao usuario-tag
2. **Builder visual** (aba no dashboard SPA):
   - Interface TRIGGER -> CONDITION -> ACTION
   - Triggers: cadastro, login, compra, visita pagina, assistiu video, clicou botao, tempo apos evento, tag aplicada
   - Conditions: possui/nao possui assinatura, possui/nao possui tag, intervalo, data
   - Actions: enviar email, adicionar/remover tag, adicionar a funil, atribuir assinatura
3. **Edge Function `automation-engine`** -- processa triggers e executa actions
4. **Logs de execucao** com status e detalhes

---

### FASE 4 -- Email Engine + Funis + Campanhas

**O que sera construido:**

1. **Tabelas**:
   - `admin_email_config` -- configuracao SMTP (host, porta, usuario, senha, limites)
   - `admin_email_templates` -- templates de email
   - `admin_email_queue` -- fila de envio
   - `admin_email_campaigns` -- campanhas em massa
   - `admin_email_funnels` -- funis com delays
   - `admin_segments` -- segmentos de usuarios
2. **Painel de Configuracao SMTP** (aba no dashboard):
   - Campos: email remetente, nome, host, porta, criptografia, usuario, senha
   - Limites por hora/minuto
   - Teste de envio e validacao de conexao
3. **Edge Function `smtp-sender`** -- envia emails via SMTP proprio do usuario
4. **Funis de email** com delays configuraveis e fila
5. **Disparo em massa** com filtros (todos, lista, assinatura, tag, data cadastro, atividade)
6. **Segmentacao** com salvamento de segmentos reutilizaveis

---

### Detalhes Tecnicos

**Arquitetura:**

```text
Comunidade (frontend existente)
       |
       | eventos HTTP (desacoplados)
       v
Edge Function "webhook-receiver"
       |
       v
Tabelas admin_* (Supabase)
       |
       v
Edge Function "automation-engine"
       |
       v
Edge Function "smtp-sender"
```

**Acesso ao dashboard:**
- Novo item "Painel Avancado" no `UserAvatarDropdown.tsx` (visivel so para admins)
- Nova rota `/admin-hub` no `App.tsx`
- Componente `AdminHub.tsx` como SPA com sidebar interna e abas

**Seguranca:**
- Criacao de tabela `user_roles` separada conforme requisito de seguranca (a role atualmente esta na tabela profiles, mas para o novo sistema usaremos validacao via `has_role()`)
- RLS em todas as tabelas novas
- Edge functions com validacao de autenticacao

**Performance:**
- Processamento assincrono via edge functions
- Paginacao em todas as listagens
- Cache de metricas no dashboard

---

### Proximos Passos

Ao aprovar este plano, comecaremos pela **Fase 1** -- criando as tabelas base, o dashboard SPA e o novo ponto de acesso para admins. Cada fase subsequente sera implementada em mensagens separadas para manter qualidade e controle.

