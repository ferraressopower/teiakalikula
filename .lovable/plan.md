
## Correcao: Descricao do curso nao respeita quebras de linha

### Problema
A descricao do curso no card (ex: "COMECE POR AQUI") mostra todo o texto em uma unica linha corrida, sem respeitar as quebras de linha inseridas pelo administrador. Isso acontece porque o HTML por padrao colapsa espacos em branco e quebras de linha.

### Solucao
Adicionar a classe CSS `whitespace-pre-line` nos dois locais onde a descricao do curso e exibida no `CourseCard.tsx`:

1. Na versao compacta (linha 125): adicionar `whitespace-pre-line` a classe existente
2. Na versao expandida (linha 142): adicionar `whitespace-pre-line` a classe existente

### Alteracao

**Arquivo: `src/components/member-area/CourseCard.tsx`**

- Linha 125: Trocar de `text-sm text-muted-foreground mt-1.5 line-clamp-2` para `text-sm text-muted-foreground mt-1.5 line-clamp-2 whitespace-pre-line`
- Linha 142: Trocar de `text-sm text-muted-foreground flex-1 overflow-y-auto mb-4` para `text-sm text-muted-foreground flex-1 overflow-y-auto mb-4 whitespace-pre-line`

A propriedade `whitespace-pre-line` preserva as quebras de linha do texto original enquanto ainda permite a quebra automatica de linhas longas.

Nenhum outro arquivo sera alterado.
