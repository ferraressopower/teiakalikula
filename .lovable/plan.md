

## Correcao: Modal de Conteudo do Curso fecha ao trocar de aba

### Problema
Quando o modal "Gerenciar Conteudo do Curso" esta aberto na pagina do curso e o usuario troca de aba do navegador, ao voltar a pagina recarrega e o modal desaparece. Isso acontece porque o hook `useCourseDetail` seta `loading = true` toda vez que o `useEffect` e re-executado (por mudanca de `user` ao voltar do foco), o que renderiza os skeletons e destroi o modal.

### Solucao
Modificar o `useEffect` em `useCourseDetail.ts` para apenas setar `loading = true` quando nao ha dados carregados (primeiro carregamento). Se ja existem dados (`course` e `modules`), o refetch acontece silenciosamente sem mostrar skeletons.

### Alteracao

**Arquivo: `src/hooks/useCourseDetail.ts`**

No `useEffect` (linhas 319-330), trocar:

De:
```text
setLoading(true);
await fetchCourse();
await fetchModulesAndLessons();
setLoading(false);
```

Para:
```text
const isInitialLoad = !course && modules.length === 0;
if (isInitialLoad) {
  setLoading(true);
}
await fetchCourse();
await fetchModulesAndLessons();
setLoading(false);
```

Isso garante que o loading so mostra skeletons na primeira vez. Nas vezes seguintes (como ao voltar de outra aba), os dados sao atualizados em segundo plano sem destruir o conteudo e o modal aberto.

Nenhum outro arquivo sera alterado.

