

## Correção: Adicionar `send_email` ao constraint do banco de dados

### Problema
A tabela `admin_automation_actions` possui uma restrição (CHECK constraint) que limita os valores permitidos na coluna `action_type` a apenas: `webhook`, `notification`, `add_to_group`. O tipo `send_email` nao foi incluido quando a tabela foi criada originalmente.

### Solucao
Executar uma migração SQL para:
1. Remover o constraint antigo
2. Criar um novo constraint que inclua `send_email`

```sql
ALTER TABLE public.admin_automation_actions
  DROP CONSTRAINT admin_automation_actions_action_type_check;

ALTER TABLE public.admin_automation_actions
  ADD CONSTRAINT admin_automation_actions_action_type_check
  CHECK (action_type = ANY (ARRAY['webhook','notification','add_to_group','send_email']));
```

### Impacto
- Nenhuma alteracao de interface ou codigo frontend
- Nenhuma alteracao em funcionalidades existentes
- Apenas o banco de dados sera atualizado para aceitar o novo tipo de acao

