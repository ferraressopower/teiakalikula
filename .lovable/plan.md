

## Correcao: Input de Fases e Persistencia do Modal

### Problema 1: Nao consegue digitar mais de uma letra no titulo da fase

**Causa raiz:** O input de edicao do titulo da fase chama `updatePhase()` a cada tecla digitada. Essa funcao salva no banco e depois chama `fetchAll()`, que recarrega todos os dados e causa re-render completo do modal, perdendo o foco do input.

**Solucao:** Gerenciar os titulos das fases em estado local dentro do `ManageCoursesModal`. As alteracoes serao salvas no banco apenas quando o usuario sair do campo (evento `onBlur`), nao a cada tecla.

### Problema 2: Modal fecha ao trocar de aba

**Causa raiz:** O hook `useMemberArea` seta `loading = true` no inicio do `fetchAll()`. Quando os dados recarregam (por qualquer motivo), a pagina renderiza skeletons no lugar do conteudo, e o modal perde seu contexto. Alem disso, o `updatePhase` dentro do hook chama `fetchAll()` automaticamente, o que dispara o ciclo de loading.

**Solucao:** Nao setar `loading = true` quando ja temos dados carregados (usar loading apenas no carregamento inicial). Isso evita que o conteudo desapareca e o modal feche.

### Alteracoes

**Arquivo 1: `src/components/modals/ManageCoursesModal.tsx`**
- Adicionar estado local `editingPhaseTitles` para armazenar os titulos enquanto o usuario digita
- Trocar o `onChange` do input de fases para atualizar apenas o estado local
- Adicionar `onBlur` no input para salvar no banco quando o usuario sair do campo
- Mesmo padrao para o input de titulo dos cursos existentes e descricao (que tem o mesmo problema)

**Arquivo 2: `src/hooks/useMemberArea.ts`**
- No `fetchAll()`, usar `loading` apenas quando nao ha dados pre-existentes (primeiro carregamento)
- Remover o `await fetchAll()` de dentro do `updatePhase` para evitar recarregar tudo automaticamente ao editar

### Detalhes Tecnicos

No `ManageCoursesModal.tsx`:
```text
// Estado local para titulos editaveis
const [editingPhaseTitles, setEditingPhaseTitles] = useState<Record<string, string>>({});

// Sincronizar quando phases mudam
useEffect(() => {
  const titles: Record<string, string> = {};
  phases.forEach(p => { titles[p.id] = p.title; });
  setEditingPhaseTitles(titles);
}, [phases]);

// Input usa estado local, salva no blur
<Input
  value={editingPhaseTitles[phase.id] ?? phase.title}
  onChange={(e) => setEditingPhaseTitles(prev => ({...prev, [phase.id]: e.target.value}))}
  onBlur={() => {
    const newTitle = editingPhaseTitles[phase.id];
    if (newTitle && newTitle !== phase.title) {
      updatePhase(phase.id, { title: newTitle });
    }
  }}
/>
```

No `useMemberArea.ts`:
```text
// Apenas mostrar loading no primeiro carregamento
const fetchAll = async () => {
  if (phasesWithCourses.length === 0 && banners.length === 0) {
    setLoading(true);
  }
  // ... fetch data ...
  setLoading(false);
};

// updatePhase sem fetchAll automatico
const updatePhase = async (id: string, updates) => {
  const { error } = await supabase.from('course_phases').update(updates).eq('id', id);
  if (error) { ... }
  return true;
};
```

Mesmo padrao sera aplicado aos inputs de titulo/descricao dos cursos existentes para evitar o mesmo problema.

