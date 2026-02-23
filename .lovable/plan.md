

## Correção: Fallback para `onboarding@resend.dev` quando domínio não verificado

### Problema
O Resend rejeita e-mails enviados de `contato@teiakalukula.com` porque o domínio `teiakalukula.com` **nao esta verificado** na plataforma Resend. Isso causa erro 403 em todas as automacoes de e-mail.

### Causa raiz
O sistema esta configurado para enviar de `contato@teiakalukula.com`, mas o Resend exige que o dominio do remetente esteja verificado antes de permitir envios.

### Solucao
Atualizar a Edge Function `send-automation-email` para:
1. Tentar enviar com o remetente configurado (`contato@teiakalukula.com`)
2. Se falhar com erro 403 (dominio nao verificado), **retentar automaticamente** usando `onboarding@resend.dev` como remetente (modo sandbox do Resend)
3. Registrar um aviso no log quando o fallback for usado

Isso permite que os testes funcionem imediatamente, enquanto o dominio e verificado no Resend para uso em producao.

### Sobre o e-mail `contato@teiakalukula.com`
- Voce **nao precisa criar** esse e-mail em nenhuma plataforma (Gmail, Outlook, etc.)
- O Resend so precisa que o **dominio** (`teiakalukula.com`) esteja verificado na plataforma deles
- Para verificar: acesse [resend.com/domains](https://resend.com/domains), adicione o dominio e configure os registros DNS solicitados
- Apos verificacao, qualquer endereco `@teiakalukula.com` funcionara como remetente

### Limitacao do modo sandbox
- No modo sandbox (sem dominio verificado), e-mails so serao entregues para o e-mail cadastrado na sua conta Resend
- Para enviar para qualquer destinatario, e necessario verificar o dominio

### Arquivo modificado
- `supabase/functions/send-automation-email/index.ts` — adicionar logica de retry com fallback

### Impacto
- Nenhuma alteracao de interface
- Nenhuma alteracao em funcionalidades existentes
- Apenas a Edge Function de envio de e-mail sera atualizada
