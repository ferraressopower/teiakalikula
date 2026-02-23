
## Duas melhorias: Quebra de linha nos e-mails + Disparo em massa para lista de usuarios

### 1. Correcao: Quebra de linha no corpo do e-mail

**Problema**: O texto digitado no editor de automacoes (Textarea) contem quebras de linha (`\n`), mas o e-mail e enviado como HTML. Em HTML, `\n` e ignorado -- tudo aparece como texto corrido (como na imagem enviada).

**Solucao**: Na Edge Function `send-automation-email`, converter as quebras de linha (`\n`) em tags `<br>` antes de enviar, para que o corpo do e-mail respeite a formatacao inserida pelo admin.

**Arquivo**: `supabase/functions/send-automation-email/index.ts`
- Apos a substituicao das variaveis dinamicas (linha 38), adicionar:
```
htmlBody = htmlBody.replace(/\n/g, "<br>");
```

---

### 2. Nova funcionalidade: Disparo em massa (Broadcast)

**O que faz**: Permite ao admin selecionar uma automacao existente (tipo `send_email`) e dispara-la para todos os usuarios cadastrados (ou um subconjunto selecionado), usando os e-mails da base de dados.

**Arquivos afetados**:

#### A. Nova aba "Disparos" no componente `AdminHubAutomations.tsx`
- Adicionar uma terceira aba "Disparos" ao lado de "Automacoes" e "Logs"
- Conteudo da aba:
  - Select para escolher uma automacao (filtrando somente as que tem acao `send_email`)
  - Tabela com todos usuarios da base (display_name + email), com checkboxes para selecao
  - Botao "Selecionar Todos" / "Desmarcar Todos"
  - Botao "Disparar agora" que envia o e-mail da automacao selecionada para todos os usuarios marcados
  - Indicador de progresso durante o envio

#### B. Nova Edge Function `broadcast-automation-email`
- Recebe: `automation_id`, lista de `user_ids` (ou `emails`)
- Busca a automacao e sua acao de e-mail no banco
- Para cada usuario: busca perfil + email via `auth.admin.getUserById()`, chama `send-automation-email` com rate limiting (maximo 2 por segundo para respeitar o limite do Resend)
- Registra logs de sucesso/falha em `admin_automation_logs`
- Retorna resumo: total enviado, total com falha

#### C. Hook `useAdminBroadcast.ts`
- `useBroadcastUsers()`: busca todos profiles + emails (via RPC ou query)
- `useBroadcastSend()`: mutation que chama a edge function de broadcast

#### D. Novo componente `AdminHubBroadcastTab.tsx`
- Interface com:
  - Dropdown para selecionar automacao
  - Lista de usuarios com checkboxes
  - Campo de busca para filtrar usuarios
  - Botao de disparo com confirmacao
  - Barra de progresso

### Detalhes tecnicos

**Rate limiting no broadcast**: O Resend permite no maximo 2 requests/segundo. A edge function processara os envios sequencialmente com um delay de 600ms entre cada um para evitar erro 429.

**Estrutura da edge function `broadcast-automation-email`**:
```
supabase/functions/broadcast-automation-email/index.ts
```
- Autentica o usuario chamador (deve ser admin)
- Busca a automacao pelo ID
- Busca a acao do tipo `send_email`
- Loop pelos user_ids:
  - Busca perfil e email
  - Chama `send-automation-email` internamente
  - Aguarda 600ms
  - Registra log
- Retorna `{ sent: X, failed: Y, total: Z }`

**Seguranca**: Somente admins podem executar broadcasts (validacao via `user_roles`).

### Resumo de arquivos

| Arquivo | Acao |
|---------|------|
| `supabase/functions/send-automation-email/index.ts` | Adicionar `\n` para `<br>` |
| `supabase/functions/broadcast-automation-email/index.ts` | **Novo** - Edge function de broadcast |
| `src/hooks/useAdminBroadcast.ts` | **Novo** - Hook para buscar usuarios e disparar |
| `src/components/admin-hub/AdminHubBroadcastTab.tsx` | **Novo** - Componente da aba de disparos |
| `src/components/admin-hub/AdminHubAutomations.tsx` | Adicionar aba "Disparos" |

### O que nao sera alterado
- Nenhum gatilho existente
- Nenhuma automacao existente
- Nenhuma interface existente (apenas adicao da nova aba)
- Edge function `webhook-receiver` permanece intacta
