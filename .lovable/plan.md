

## Fase 3 -- Sistema de Automacoes

### O que e

A aba "Automacoes" (icone do raio) no Admin Hub, onde voce cria regras do tipo:

- **QUANDO** acontecer X (gatilho/trigger)
- **ENTAO** fazer Y (acao/action)

Exemplo: "Quando um usuario fizer login -> enviar webhook para o Discord"

---

### Estrutura do banco de dados

Precisamos criar 2 tabelas novas:

**`admin_automations`** - Armazena cada automacao criada
| Coluna | Tipo | Descricao |
|--------|------|-----------|
| id | uuid | Identificador unico |
| name | text | Nome da automacao (ex: "Notificar Discord no login") |
| trigger_event | text | Evento gatilho (ex: "user_login", "user_registered") |
| trigger_conditions | jsonb | Condicoes opcionais (filtros futuros) |
| is_active | boolean | Se esta ativa ou pausada |
| created_by | uuid | Admin que criou |
| created_at | timestamp | Data de criacao |
| updated_at | timestamp | Ultima atualizacao |

**`admin_automation_actions`** - Acoes vinculadas a cada automacao
| Coluna | Tipo | Descricao |
|--------|------|-----------|
| id | uuid | Identificador unico |
| automation_id | uuid | FK para admin_automations |
| action_type | text | Tipo da acao ("webhook", "notification", "add_to_group") |
| action_config | jsonb | Configuracao da acao (URL, headers, mensagem, etc) |
| execution_order | integer | Ordem de execucao |
| is_active | boolean | Se esta ativa |
| created_at | timestamp | Data de criacao |

**`admin_automation_logs`** - Historico de execucoes
| Coluna | Tipo | Descricao |
|--------|------|-----------|
| id | uuid | Identificador unico |
| automation_id | uuid | FK para admin_automations |
| action_id | uuid | FK para admin_automation_actions |
| trigger_event | text | Evento que disparou |
| status | text | "success", "failed", "skipped" |
| input_data | jsonb | Dados recebidos |
| output_data | jsonb | Resultado da acao |
| error_message | text | Mensagem de erro (se houver) |
| executed_at | timestamp | Data da execucao |

Todas com RLS restrito a admins (`has_role(auth.uid(), 'admin')`).

---

### Modificacoes na Edge Function webhook-receiver

A edge function `webhook-receiver` ja recebe todos os eventos. Vamos adicionar um passo extra: apos salvar o evento, buscar automacoes ativas cujo `trigger_event` corresponda ao evento recebido e executar suas acoes.

Tipos de acao suportados na Fase 3:
- **webhook**: POST para uma URL externa (reutiliza logica existente)
- **notification**: Criar notificacao interna para um usuario ou admin
- **add_to_group**: Adicionar usuario a um grupo especifico

---

### Interface no Admin Hub

**Tela principal (AdminHubAutomations.tsx):**
- Lista de automacoes criadas com nome, gatilho, status (ativo/inativo), numero de acoes
- Botao "Nova Automacao"
- Toggle ativo/inativo em cada automacao
- Botoes editar/excluir

**Modal de criacao/edicao (AdminHubAutomationModal.tsx):**
- Campo: Nome da automacao
- Selecao do gatilho (dropdown com eventos disponiveis)
- Lista de acoes configuradas com botao "Adicionar Acao"
- Para cada acao:
  - Tipo (webhook, notificacao, adicionar ao grupo)
  - Configuracao especifica do tipo (URL/headers para webhook, mensagem para notificacao, grupo para add_to_group)
  - Ordem de execucao (drag ou setas)

**Aba de logs (dentro da tela de automacoes):**
- Historico de execucoes com status, timestamp, dados de entrada/saida
- Filtros por automacao e status

---

### Arquivos a serem criados (5 novos)

| Arquivo | Descricao |
|---------|-----------|
| `src/components/admin-hub/AdminHubAutomations.tsx` | Tela principal de automacoes com lista e logs |
| `src/components/admin-hub/AdminHubAutomationModal.tsx` | Modal para criar/editar automacao com acoes |
| `src/hooks/useAdminAutomations.ts` | Hook CRUD para automacoes, acoes e logs |
| Migration SQL | Criar tabelas admin_automations, admin_automation_actions, admin_automation_logs |

### Arquivos a serem modificados (2 existentes)

| Arquivo | Alteracao |
|---------|-----------|
| `src/components/admin-hub/AdminHubLayout.tsx` | Habilitar aba "Automacoes", importar e renderizar componente |
| `supabase/functions/webhook-receiver/index.ts` | Adicionar etapa de busca e execucao de automacoes ativas apos salvar evento |

### Nenhuma alteracao na comunidade

Toda a logica fica contida no Admin Hub e na edge function. Nenhum componente da comunidade sera tocado.

---

### Fluxo tecnico

```text
Evento recebido (webhook-receiver)
    |
    +---> Salva em admin_events_log (ja existe)
    |
    +---> Dispara para webhook endpoints (ja existe)
    |
    +---> [NOVO] Busca automacoes ativas com trigger_event == evento
            |
            Para cada automacao encontrada:
              |
              Para cada acao (ordenada por execution_order):
                |
                +---> action_type = "webhook" -> POST para URL configurada
                +---> action_type = "notification" -> INSERT em notifications
                +---> action_type = "add_to_group" -> INSERT em group_members
                |
                +---> Registra resultado em admin_automation_logs
```

