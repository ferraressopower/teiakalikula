

# Preservar redirecionamento para upgrade após login

## Problema
Quando o usuário clica no link `?upgrade=true` do email sem estar logado:
1. `ProtectedRoute` redireciona para `/auth` **sem salvar** a URL original
2. Após login, `Auth.tsx` sempre redireciona para `/member-area`, ignorando o `?upgrade=true`

## Solução
Passar a URL original como parâmetro ao redirecionar para `/auth`, e após o login, redirecionar para essa URL em vez de `/member-area`.

## Arquivos

### 1. `src/components/ProtectedRoute.tsx`
- Usar `useLocation` para capturar o path + search params atuais
- Passar como state ou query param no redirect: `<Navigate to="/auth" state={{ from: location }} replace />`

### 2. `src/pages/Auth.tsx`
- Usar `useLocation` para ler o `state.from`
- No `onAuthStateChange` e no `getSession`, redirecionar para `state.from` (se existir) em vez de hardcoded `/member-area`
- No `handleSignUp`, usar a mesma lógica para o `emailRedirectTo`

## Fluxo corrigido
1. Usuário clica `teiakalikula.lovable.app/?upgrade=true`
2. `ProtectedRoute` detecta que não está logado → redireciona para `/auth` com `state.from = "/?upgrade=true"`
3. Usuário faz login
4. `Auth.tsx` lê `state.from` → navega para `/?upgrade=true`
5. `Index.tsx` detecta `?upgrade=true` → abre o modal de upgrade

## O que não muda
- Nenhuma outra interface, funcionalidade ou workflow
- Login sem link de email continua redirecionando para `/member-area`

