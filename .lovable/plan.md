

## Duplicar automação

Adicionar um botão "Duplicar" na tabela de automações, ao lado dos botões de editar e excluir. Ao clicar, cria uma cópia da automação com o nome "(Cópia) Nome Original", incluindo todas as ações configuradas, começando desativada.

### Alterações

**1. `src/components/admin-hub/AdminHubAutomations.tsx`**
- Adicionar botão com ícone `Copy` ao lado do botão de editar na coluna "Opções"
- Ao clicar, chama `createMutation.mutate` passando os dados da automação existente com nome prefixado "(Cópia)" e `is_active: false`

**2. `src/hooks/useAdminAutomations.ts`**
- Nenhuma alteração necessária. O hook `useCreateAutomation` já aceita nome, trigger, is_active e actions — tudo que é preciso para duplicar.

### Comportamento
- A cópia será criada **desativada** por segurança
- Nome: `(Cópia) Nome Original`
- Todas as ações (emails, webhooks, delays) serão copiadas
- Após criação, a lista atualiza automaticamente e o admin pode editar a cópia

### O que não muda
- Nenhuma funcionalidade existente
- Nenhum outro componente ou hook

