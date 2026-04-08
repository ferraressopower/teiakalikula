

# Corrigir colagem de texto do Google Docs no editor de emails

## Problema
O Google Docs gera HTML onde cada paragrafo e um `<p>...</p>`. A funcao `normalizePastedHtml` converte `</p>` em apenas `\n` (uma quebra), fazendo paragrafos distintos colarem como texto corrido sem separacao visivel.

## Causa raiz
Na linha 201, `</p>` e `</div>` geram apenas `\n`. Paragrafos precisam de `\n\n` (linha em branco entre eles) para manter o espacamento original.

## Solucao
Alterar `normalizePastedHtml` em `src/components/admin-hub/AdminHubAutomationModal.tsx`:

1. Converter `</p>` e `</div>` em `\n\n` (quebra de paragrafo real)
2. Manter `<br>` como `\n` (quebra simples dentro de paragrafo)
3. Manter `</li>`, `</h1-6>`, `</blockquote>`, `</tr>` como `\n`
4. Ajustar o colapso final para nao destruir as duplas quebras intencionais (manter `\n{3,}` -> `\n\n`)

## Arquivo
- `src/components/admin-hub/AdminHubAutomationModal.tsx` (apenas a funcao `normalizePastedHtml`, linhas 197-221)

## Detalhe tecnico
```
// Antes (linha 201):
text = text.replace(/<\/(p|div|li|h[1-6]|blockquote|tr)>/gi, '\n');

// Depois:
text = text.replace(/<\/(p|div)>/gi, '\n\n');
text = text.replace(/<\/(li|h[1-6]|blockquote|tr)>/gi, '\n');
```

Nada mais muda: UI, fluxo de automacoes, envio de email, analytics, imagens e links permanecem intactos.

