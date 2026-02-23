

## Correção: E-mails de automação só chegam para powermembros@gmail.com

### Diagnóstico

Os logs do Resend mostram **dois erros em sequência** para cada tentativa de envio:

1. **Erro 403**: `"The teiakalukula.com domain is not verified"` -- o Resend rejeita o envio de `contato@teiakalukula.com`
2. **Fallback sandbox**: O sistema tenta reenviar usando `onboarding@resend.dev`, mas o Resend responde: `"You can only send testing emails to your own email address (powermembros@gmail.com)"`

Isso explica por que:
- **powermembros@gmail.com** recebe os e-mails (é o e-mail cadastrado na conta Resend, então o sandbox aceita)
- **Qualquer outro e-mail** falha (sandbox bloqueia)
- **user_registered** falha sempre (o novo usuário nunca é powermembros@gmail.com)

### Causa raiz

Embora você tenha verificado o domínio no painel do Resend, a **API Key** armazenada no Supabase (`RESEND_API_KEY`) pode ser uma chave antiga criada **antes** da verificação do domínio, ou uma chave que não está associada ao domínio `teiakalukula.com`.

### Solução (ação necessária do seu lado)

Não é necessária nenhuma alteração de código. O problema é de configuração:

1. **Acesse [resend.com/domains](https://resend.com/domains)** e confirme que `teiakalukula.com` aparece com status **"Verified"** (verde)
2. **Acesse [resend.com/api-keys](https://resend.com/api-keys)** e verifique:
   - Se a API Key existente está com permissão **"Full Access"** ou pelo menos com acesso ao domínio `teiakalukula.com`
   - Se a chave está associada a **"All domains"** ou especificamente ao `teiakalukula.com`
   - **Se estiver restrita a outro domínio**, crie uma nova API Key com acesso ao domínio verificado
3. **Atualize o secret no Supabase**: Se você precisar trocar a API Key, atualize o secret `RESEND_API_KEY` nas configurações de Edge Functions do Supabase

Após esses passos, os e-mails serão enviados de `contato@teiakalukula.com` para **qualquer destinatário**, sem depender do sandbox.

### O que eu farei (após você confirmar a API Key)

Se após verificar a API Key o problema persistir, eu atualizarei a Edge Function `send-automation-email` para adicionar logs mais detalhados que ajudem a diagnosticar o problema exato. Mas o cenário mais provável é que a troca/atualização da API Key resolva tudo.

### Resumo das ações

| Ação | Quem faz | Onde |
|------|----------|------|
| Verificar status do domínio | Você | [resend.com/domains](https://resend.com/domains) |
| Verificar escopo da API Key | Você | [resend.com/api-keys](https://resend.com/api-keys) |
| Atualizar secret se necessário | Você | Supabase Edge Functions secrets |
| Nenhuma alteração de código | -- | -- |

