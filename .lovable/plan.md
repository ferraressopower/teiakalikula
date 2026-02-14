

## Correcao: Pagina recarrega ao criar aula no modal de conteudo

### Problema
Ao criar uma aula dentro do modal "Gerenciar Conteudo do Curso", a aula e salva com sucesso, mas a pagina inteira recarrega (`window.location.reload()`), fechando o modal e impedindo o usuario de criar mais aulas em sequencia.

### Causa raiz
No arquivo `CourseDetail.tsx`, o callback `handleContentUpdated` chama `window.location.reload()`. Esse callback e passado para o `ManageCourseContentModal`, que o executa apos cada criacao, edicao ou exclusao de modulo/aula.

### Solucao
Substituir `window.location.reload()` por uma chamada ao `fetchModulesAndLessons` (e `fetchCourse` se necessario) do hook `useCourseDetail`, para atualizar os dados em segundo plano sem recarregar a pagina.

### Alteracao

**Arquivo: `src/hooks/useCourseDetail.ts`**
- Expor a funcao `refetchModules` (que chama `fetchModulesAndLessons`) no retorno do hook, para que o componente possa solicitar uma atualizacao dos dados sem reload.

**Arquivo: `src/pages/CourseDetail.tsx`**
- Importar `refetchModules` do hook `useCourseDetail`
- Trocar `handleContentUpdated` de:

```text
const handleContentUpdated = async () => {
  window.location.reload();
};
```

Para:

```text
const handleContentUpdated = async () => {
  await refetchModules();
};
```

Isso permite que os dados do curso sejam atualizados silenciosamente enquanto o modal permanece aberto, permitindo que o usuario continue criando aulas sem interrupcao.

Nenhum outro arquivo sera alterado.

