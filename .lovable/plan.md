

# Preservar quebras de linha ao colar texto no editor de email

## Problema

Ao copiar texto de um documento (Google Docs, Word, etc.) no mobile e colar no campo "Corpo do email" do editor de automações, o navegador cola o texto sem preservar as quebras de linha originais — tudo fica junto em um bloco.

Isso acontece porque o conteúdo copiado de documentos vem como HTML rico (com `<p>`, `<br>`, `<div>` etc.), mas o `<textarea>` recebe apenas texto puro. O navegador mobile frequentemente descarta as quebras ao converter HTML → texto.

## Solução

Adicionar um handler `onPaste` no `<Textarea>` do campo "body" do email que:

1. Intercepta o evento de paste
2. Tenta ler o conteúdo como `text/html` (clipboard)
3. Converte tags de bloco (`<p>`, `<br>`, `<div>`) em `\n`
4. Remove demais tags HTML
5. Insere o texto limpo com quebras preservadas na posição do cursor

Se não houver HTML no clipboard, deixa o comportamento padrão do paste.

## Arquivo modificado

| Arquivo | Mudança |
|---------|---------|
| `src/components/admin-hub/AdminHubAutomationModal.tsx` | Adicionar função `handlePaste` e `onPaste` no Textarea do body |

## Detalhe técnico

A função `handlePaste` será adicionada dentro do componente:

```typescript
const handlePaste = (e: React.ClipboardEvent, index: number) => {
  const html = e.clipboardData.getData('text/html');
  if (!html) return; // deixa o paste padrão (text/plain)
  
  e.preventDefault();
  // Converte blocos HTML em \n
  let text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')    // remove tags restantes
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n') // limita quebras consecutivas
    .trim();
  
  // Insere na posição do cursor
  const currentBody = actions[index]?.config?.body || "";
  const textarea = textareaRefs.current[index];
  const pos = textarea?.selectionStart ?? currentBody.length;
  const end = textarea?.selectionEnd ?? pos;
  const newBody = currentBody.substring(0, pos) + text + currentBody.substring(end);
  updateActionConfig(index, "body", newBody);
};
```

O `<Textarea>` do body receberá `onPaste={(e) => handlePaste(e, index)}`.

### O que NÃO muda
- Nenhuma outra interface ou funcionalidade
- O envio de email continua convertendo `\n` em `<br>` normalmente

