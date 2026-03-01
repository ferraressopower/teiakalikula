

## Plano: Suporte Multi-Provedor de Email (Resend + SMTP) com Toggle no Admin Hub

### Resumo
Adicionar suporte a servidor SMTP próprio via `nodemailer` (compatível com Deno Edge Functions) como alternativa ao Resend, com seletor no Admin Hub e fallback automático.

### Arquitetura

```text
AdminHubEmailSettings (UI)
  └─ platform_settings.automation_email
       ├─ provider: "resend" | "smtp"
       ├─ from_email, from_name
       └─ smtp_host, smtp_port, smtp_user, smtp_pass, smtp_secure

send-automation-email (Edge Function)
  ├─ Lê provider de platform_settings
  ├─ provider="resend" → Resend API (lógica atual)
  ├─ provider="smtp"  → nodemailer via SMTP
  └─ Fallback: se primário falhar → tenta o outro
```

### Etapas de Implementação

**1. Atualizar `platform_settings` (sem migração SQL)**
Expandir o valor JSON do registro `automation_email` para incluir os novos campos. Feito via `updateSetting()` existente — sem necessidade de alterar schema.

Novo formato do valor:
```json
{
  "provider": "resend",
  "from_email": "contato@teiakalikula.com",
  "from_name": "Teia Kali Kula",
  "smtp_host": "",
  "smtp_port": 587,
  "smtp_user": "",
  "smtp_pass": "",
  "smtp_secure": false
}
```

**2. Atualizar `send-automation-email/index.ts`**
- Importar `nodemailer` via `npm:nodemailer@6`
- Ler campo `provider` de `platform_settings`
- Se `provider === "smtp"`: criar transporter com credenciais do DB e enviar via `transporter.sendMail()`
- Se `provider === "resend"`: manter lógica atual intacta
- Implementar fallback: se provedor primário falhar, tentar o alternativo
- Retornar `{ success, provider_used, fallback }` na resposta

**3. Atualizar `AdminHubEmailSettings.tsx`**
- Adicionar seletor de provedor (toggle/select: Resend vs SMTP)
- Campos condicionais de SMTP (host, porta, usuário, senha, TLS) visíveis apenas quando `provider === "smtp"`
- Badge dinâmico mostrando provedor ativo
- Botão "Testar Conexão SMTP" para validação

**4. Sem alterações em:**
- `process-scheduled-actions` (já delega para `send-automation-email`)
- `broadcast-automation-email` (já delega para `send-automation-email`)
- `webhook-receiver`
- Nenhuma outra UI ou fluxo da plataforma

### Detalhes Técnicos

Envio SMTP em Deno Edge Function:
```typescript
import nodemailer from "npm:nodemailer@6";

const transporter = nodemailer.createTransport({
  host: config.smtp_host,
  port: config.smtp_port || 587,
  secure: config.smtp_secure || false,
  auth: { user: config.smtp_user, pass: config.smtp_pass },
});

const info = await transporter.sendMail({
  from: `${fromName} <${fromEmail}>`,
  to,
  subject,
  html: htmlBody,
});
// info.messageId como identificador
```

Lógica de fallback:
```text
1. Ler provider de platform_settings
2. Tentar enviar pelo provider configurado
3. Se falhar → tentar pelo provider alternativo
4. Retornar { success, provider_used, fallback: true/false }
```

Nota sobre credenciais SMTP: as credenciais ficam armazenadas no campo JSON de `platform_settings`, acessíveis apenas pela Edge Function via `SUPABASE_SERVICE_ROLE_KEY`. Não são expostas ao frontend (a senha é mascarada no UI).

### Arquivos Modificados

| Arquivo | Tipo de Alteração |
|---------|-------------------|
| `supabase/functions/send-automation-email/index.ts` | Adicionar provedor SMTP + fallback |
| `src/components/admin-hub/AdminHubEmailSettings.tsx` | Toggle de provedor + campos SMTP |

