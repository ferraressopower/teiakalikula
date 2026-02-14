
## Plano: Fases de Cursos na Area de Membros

### Objetivo
Permitir que o administrador crie multiplas "fases" de cursos, cada uma com seu proprio titulo e carrossel independente, empilhadas verticalmente na pagina da Area de Membros.

### Como Vai Funcionar

Atualmente existe apenas uma secao fixa "Cursos Disponiveis" com todos os cursos. Com essa mudanca, o admin podera:

1. Criar fases com titulos personalizados (ex: "Fase 01: Fios Iniciaticos", "Fase 02: Aprofundamento")
2. Associar cursos a cada fase
3. Reordenar as fases
4. Cada fase aparecera como um carrossel independente na pagina

### Alteracoes Necessarias

**1. Nova tabela no banco de dados: `course_phases`**

| Coluna | Tipo | Descricao |
|--------|------|-----------|
| id | uuid | Chave primaria |
| title | text | Titulo da fase (ex: "Cursos Disponiveis") |
| display_order | integer | Ordem de exibicao |
| is_active | boolean | Se esta visivel |
| created_at | timestamptz | Data de criacao |

**2. Nova coluna na tabela `courses`**

- Adicionar `phase_id` (uuid, nullable, referencia `course_phases.id`) para associar cada curso a uma fase

**3. Migracao de dados**

- Criar uma fase padrao "Cursos Disponiveis" e associar todos os cursos existentes a ela

**4. Arquivos a criar/modificar**

| Arquivo | Acao |
|---------|------|
| `src/hooks/useMemberArea.ts` | Adicionar interface `CoursePhase`, funcoes CRUD para fases, e buscar cursos agrupados por fase |
| `src/components/member-area/CourseGrid.tsx` | Renderizar multiplos carrosseis, um por fase |
| `src/components/modals/ManageCoursesModal.tsx` | Adicionar secao para gerenciar fases (criar, renomear, reordenar, excluir) e selecionar fase ao criar/editar curso |
| `src/pages/MemberArea.tsx` | Ajustar para passar dados agrupados por fase |
| `src/integrations/supabase/types.ts` | Sera atualizado automaticamente com o schema |

### Detalhes Tecnicos

**Banco de dados (SQL migration):**
```text
-- Criar tabela de fases
CREATE TABLE course_phases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE course_phases ENABLE ROW LEVEL SECURITY;

-- Politicas de leitura publica e escrita para admins
CREATE POLICY "Anyone can view active phases"
  ON course_phases FOR SELECT USING (true);

-- Adicionar phase_id na tabela courses
ALTER TABLE courses ADD COLUMN phase_id uuid REFERENCES course_phases(id);

-- Criar fase padrao e migrar cursos existentes
INSERT INTO course_phases (id, title, display_order)
  VALUES (gen_random_uuid(), 'Cursos Disponíveis', 1);

UPDATE courses SET phase_id = (SELECT id FROM course_phases LIMIT 1);
```

**Interface do admin (ManageCoursesModal):**
- Nova secao no topo para criar/gerenciar fases
- Dropdown para selecionar a fase ao criar ou editar um curso
- Botoes para reordenar e renomear fases

**Renderizacao (CourseGrid):**
- Recebera as fases com seus cursos agrupados
- Renderizara um carrossel por fase, cada um com seu titulo
- Mantendo exatamente o mesmo visual do carrossel atual

### Resultado Visual

```text
+--------------------------------------------------+
| Fase 01: Cursos Disponiveis        [Gerenciar]   |
| [<] [Card] [Card] [Card] [Card] [>]             |
+--------------------------------------------------+

+--------------------------------------------------+
| Fase 02: Aprofundamento           [Gerenciar]   |
| [<] [Card] [Card] [Card] [>]                    |
+--------------------------------------------------+
```

Cada fase mantem o mesmo layout de carrossel Netflix-style ja existente, apenas replicado para cada fase criada pelo admin.
