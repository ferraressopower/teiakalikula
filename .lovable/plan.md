

# Adicionar template HTML estilizado aos emails de automação

## O problema

Atualmente, a edge function `send-automation-email` envia o corpo do email como HTML cru — apenas substitui variáveis e converte `\n` em `<br>`. Não há nenhum wrapper/template HTML ao redor. O resultado é um email sem estilo, com fonte padrão pequena e sem estrutura visual.

O outro projeto (screenshot) usa um template HTML completo: fundo cinza (`#f4f4f5`), card branco centralizado com cantos arredondados, fonte maior e mais legível (tipo sans-serif 16px), padding generoso.

## Solução

Envolver o `htmlBody` em um template HTML estilizado dentro da edge function, **sem alterar nada no editor do admin** — o admin continua escrevendo o corpo normalmente, e o wrapper é aplicado automaticamente no momento do envio.

## Alteração

### `supabase/functions/send-automation-email/index.ts`

Adicionar uma função `wrapInTemplate(bodyHtml, fromName)` que retorna um HTML completo com:

- `<!DOCTYPE html>` + `<html>` + `<head>` com meta charset e viewport
- `<body>` com fundo cinza claro (`#f4f4f5`)
- Container centralizado (`max-width: 600px`, `margin: 40px auto`)
- Card branco com `border-radius: 12px`, `padding: 40px`, sombra sutil
- Título com o nome da plataforma (`fromName`) em bold
- Fonte `'Helvetica Neue', Arial, sans-serif` em `16px`, `line-height: 1.6`, cor `#1a1a1a`
- Links herdando o estilo azul já usado

Chamar `wrapInTemplate()` após o tracking injection e antes do envio, substituindo o `htmlBody` final.

### Deploy

Redeployar a edge function `send-automation-email`.

## O que NÃO muda

- Editor de automações no admin (textarea, botões inserir imagem/link)
- Variáveis dinâmicas e tracking (pixel + link rewriting)
- Lógica de provedor (Resend/SMTP) e fallback
- Nenhum arquivo frontend é alterado

