

## Correção: Disparar evento `user_registered` no fluxo de cadastro

### Problema
A automação com gatilho "Novo cadastro" (`user_registered`) nunca é executada porque **nenhum lugar no código emite esse evento**. Apenas `user_login` e `user_logout` são rastreados hoje (em `AuthContext.tsx`).

### Causa raiz
No arquivo `src/pages/Auth.tsx`, quando o cadastro é bem-sucedido (linha 135), o sistema exibe um toast e rastreia convites, mas **não chama `trackEvent('user_registered', ...)`**.

### Solução
Adicionar uma chamada `trackEvent('user_registered', ...)` no `Auth.tsx`, logo após o cadastro ser realizado com sucesso (dentro do bloco `else if (!isLogin)` na linha 135).

### Arquivo modificado
- `src/pages/Auth.tsx` — importar `trackEvent` e chamá-lo após signup bem-sucedido, enviando o e-mail do usuário no payload

### Detalhe técnico
No bloco de sucesso do cadastro (após a linha 139), será adicionado:

```ts
import { trackEvent } from '@/utils/adminEventTracker';

// Dentro do bloco de sucesso do signup:
trackEvent('user_registered', { email });
```

Isso fará com que o evento chegue ao `webhook-receiver`, que já possui toda a lógica para encontrar automações ativas com `trigger_event = 'user_registered'` e executar as ações configuradas (incluindo envio de e-mail).

### Observação importante
No Supabase, o cadastro com confirmação por e-mail **não cria sessão imediatamente**. O `userId` no evento pode ser `null` até que o usuário confirme o e-mail. Se a automação precisa enviar e-mail para o novo usuário, a ação de `send_email` deve usar o e-mail do payload (`config.recipient = "custom"` com o e-mail recebido) ou tratar o caso onde `userId` é nulo, buscando o e-mail diretamente do payload.

Para cobrir esse cenário, será feito um pequeno ajuste na lógica de `send_email` dentro do `webhook-receiver` para, quando `userId` for nulo, utilizar o e-mail que veio no payload do evento.

### Arquivos modificados
1. `src/pages/Auth.tsx` — adicionar `trackEvent('user_registered', { email })`
2. `supabase/functions/webhook-receiver/index.ts` — na ação `send_email`, quando `userId` for nulo e `config.recipient` não for `custom`, usar `payload.email` como destinatário

### Impacto
- Nenhuma alteração de interface
- Nenhuma alteração em funcionalidades existentes
- Apenas o disparo do evento e a lógica de fallback de e-mail serão adicionados

