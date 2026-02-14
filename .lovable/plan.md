

## Correcao: Dropdown de Fase nao abre dentro do Modal

### Problema
O dropdown (Select) para escolher a fase do curso nao abre quando esta dentro do modal "Gerenciar Cursos". Isso acontece porque o modal usa `z-index: 9999` e o dropdown do Select usa `z-index: 50` por padrao. Como o dropdown e renderizado via portal, ele fica atras do overlay do modal.

### Solucao
Adicionar a prop `className` com z-index elevado no componente `SelectContent` em todos os Selects dentro do `ManageCoursesModal.tsx`. Isso garante que o dropdown fique acima do modal.

### Alteracao

**Arquivo: `src/components/modals/ManageCoursesModal.tsx`**

Em todos os `<SelectContent>` do arquivo (ha 3 ocorrencias: novo curso, fase do curso existente, e possivelmente outro), adicionar:

```text
<SelectContent className="z-[10000]">
```

Isso coloca o dropdown acima do z-index 9999 do modal, permitindo que a lista de fases apareca corretamente.

Nenhum outro arquivo sera alterado.

