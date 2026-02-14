

## Correcao: Barra de rolagem do card do curso mais discreta

### Problema
A barra de rolagem que aparece no verso do card do curso (ao passar o mouse) usa o estilo padrao do navegador, que destoa do visual escuro e discreto da plataforma.

### Solucao
Adicionar classes de scrollbar customizada ao paragrafo de descricao no verso do card (`CourseCard.tsx`), reutilizando os estilos de scrollbar ja existentes na plataforma (`index.css`) que usam `bg-white/20` com hover `white/30`.

### Alteracao

**Arquivo: `src/components/member-area/CourseCard.tsx`**

No verso do card (backContent), adicionar as classes de scrollbar customizada ao paragrafo da descricao (linha 142):

De:
```text
className="text-sm text-muted-foreground flex-1 overflow-y-auto mb-4 whitespace-pre-line"
```

Para:
```text
className="text-sm text-muted-foreground flex-1 overflow-y-auto mb-4 whitespace-pre-line scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/15 hover:scrollbar-thumb-white/30 scrollbar-thumb-rounded-full"
```

Isso aplica a mesma barra de rolagem fina e escura usada em outras partes da plataforma, mantendo a consistencia visual.

Nenhum outro arquivo sera alterado.

