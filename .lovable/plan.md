

# Inserir Link no corpo do email de automações

## O que será feito

Adicionar um botão "Inserir Link" ao lado do botão "Inserir Imagem" no editor de email das automações. Ao clicar, abre um pequeno popover/dialog pedindo URL e texto do link, e insere uma tag `<a>` na posição do cursor no textarea.

## Alterações

### `src/components/admin-hub/AdminHubAutomationModal.tsx`

- Importar `Link` icon do lucide-react e `Popover`/`PopoverContent`/`PopoverTrigger` do shadcn
- Adicionar estado para controlar o popover de link por ação: `linkPopoverIndex`, `linkUrl`, `linkText`
- Ao lado do botão "Inserir Imagem", adicionar botão "Inserir Link" que abre um `Popover` com:
  - Input para URL (`https://...`)
  - Input para texto do link (ex: "Clique aqui")
  - Botão "Inserir" que gera a tag: `<a href="URL" target="_blank" style="color:#2563eb;text-decoration:underline;">TEXTO</a>` e insere na posição do cursor no textarea
- Se o admin tiver texto selecionado no textarea, preencher automaticamente o campo "Texto do link" com a seleção e, ao inserir, substituir a seleção pelo `<a>` tag
- Fechar o popover após inserção

### Fluxo de uso

1. Admin digita o corpo do email no textarea
2. Opcionalmente seleciona um trecho de texto
3. Clica em "Inserir Link"
4. Preenche URL (e texto, se não havia seleção)
5. Clica "Inserir" — a tag `<a>` é colocada na posição correta

## O que NÃO muda

- Botão "Inserir Imagem" permanece idêntico
- Nenhuma outra funcionalidade do modal
- Edge functions de envio de email (já renderizam HTML, links funcionam nativamente)
- Nenhum outro arquivo é modificado

