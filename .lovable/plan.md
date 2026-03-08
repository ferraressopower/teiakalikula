

# Link `?upgrade=true` para abrir modal de upgrade via email

## Objetivo

Criar suporte ao parâmetro `?upgrade=true` na URL para que links em emails de automação abram automaticamente o modal de upgrade/planos. URL: `https://teiakalikula.lovable.app?upgrade=true`

## Alterações

### `src/pages/Index.tsx`

- Importar `UpgradeModal`
- Adicionar estado `upgradeModalOpen`
- No `useEffect` existente (ou novo), detectar `searchParams.get('upgrade') === 'true'` e abrir o modal
- Renderizar `<UpgradeModal>` no JSX

### Nenhum outro arquivo muda

O `UpgradeModal` já existe e funciona. Basta reagir ao query param na página principal.

## Fluxo

1. Admin insere link `https://teiakalikula.lovable.app?upgrade=true` no corpo do email via "Inserir Link"
2. Usuário clica no link do email → abre a página principal → modal de upgrade abre automaticamente

