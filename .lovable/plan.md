# 🌱 Plano: Minha Horta

Ferramenta interativa, gamificada e visual de planejamento de horta (estilo keyhole garden), integrada ao app sem alterar o layout existente. Adicionamos **apenas um item** ao sidebar atual: **"Minha Horta"** (ícone 🌱 Sprout).

---

## 1. Escopo da experiência

- Rota nova: `/minha-horta` (protegida).
- Tela em "modo ferramenta" — full-width interno, sem mudar o resto do app.
- Top bar com 3 abas: **Mapa da Horta** | **Calendário** | **Progresso**.
- Botão flutuante **➕ Adicionar planta**.
- Composteira clicável no centro do mapa.
- Painel admin novo dentro de `/admin` para configurar plantas, combinações e mensagens.

---

## 2. Estrutura de telas

### 2.1 Aba Mapa da Horta (principal)
- Grid dinâmico (começa pequeno, expande ao adicionar plantas).
- Composteira fixa no centro, formato circular, com nível visual (anel %).
- Cada célula:
  - Ilustração da planta, nome, dias restantes.
  - Status colorido: 🟢 saudável, 🟡 atenção, 🔴 pronto para colher (calculado por data plantio + tempo colheita).
  - Click → modal de detalhes (editar/remover/colher).
- Slots vazios mostram "+ Adicionar planta".
- Botão **Expandir horta** quando todas as células estão ocupadas.
- Sugestões inteligentes aparecem como cards/toasts contextuais.

### 2.2 Aba Calendário
- Lista de próximas colheitas e plantios por data.
- Visualização simples mensal/semanal.

### 2.3 Aba Progresso
- Nível do usuário da horta (XP próprio).
- Conquistas: Primeira Planta, Primeira Colheita, 7 Dias Seguidos, Diversidade em Ação, Composteira Ativa.
- Streak de cuidado diário.

### 2.4 Modal Adicionar Planta
- Passo 1: escolher planta (catálogo configurado pelo admin).
- Passo 2: escolher célula livre (ou criar nova ao expandir).
- Passo 3: confirmar — salva data de plantio.

### 2.5 Modal Composteira
- Botão **+ Alimentei hoje** (1x/dia).
- Nível atual (0–100), decai ~3 pontos/dia, sobe +10 ao alimentar.
- Histórico das últimas alimentações.

### 2.6 Painel Admin (`/admin` → nova aba "Minha Horta")
- **Plantas**: CRUD com nome, ícone/imagem, tempo de colheita (dias), descrição.
- **Combinações**: positivas e negativas entre plantas (ex.: tomate ↔ manjericão).
- **Mensagens/Notificações**: por categoria (Diversidade, Primeiro plantio, Composteira, Combinação positiva, Combinação negativa) — texto livre, ativa/inativa.
- **Regras**: limite de plantas iguais antes de disparar sugestão de diversidade.

---

## 3. Lógica de sugestões (sem IA)

Engine simples no front, lendo regras/mensagens do banco:

```text
Eventos disparadores:
  - usuário plantou X     → categoria "combinações positivas/negativas" para X
  - >N plantas iguais     → categoria "diversidade"
  - 0 plantas             → categoria "primeiro plantio"
  - composteira <30%      → categoria "composteira"

Para cada evento, escolher mensagem aleatória da categoria ativa.
```

Exibido como toast/cards no painel lateral da horta. Sem realtime — fetch one-shot ao abrir a aba.

---

## 4. Modelo de dados (Supabase)

Novas tabelas (todas com RLS por `auth.uid()`):

- `garden_plants_catalog` — catálogo global (admin-managed): `name`, `image_url`, `harvest_days`, `description`, `is_active`.
- `garden_plant_combinations` — `plant_a_id`, `plant_b_id`, `type` (`positive` | `negative`).
- `garden_messages` — `category`, `text`, `is_active`.
- `garden_settings` — singleton key/value (ex.: `diversity_threshold = 4`).
- `user_gardens` — `user_id`, `grid_size` (cols/rows), `compost_level`, `compost_last_fed_at`.
- `user_garden_cells` — `garden_id`, `position_x`, `position_y`, `plant_id` (FK catálogo), `planted_at`, `harvested_at`.
- `user_garden_compost_log` — `garden_id`, `fed_at`.
- `user_garden_achievements` — `user_id`, `achievement_key`, `unlocked_at`.

RLS:
- Catálogo, combinações, mensagens, settings: leitura pública autenticada; escrita só admin (`has_role`).
- Tabelas `user_*`: usuário só vê/edita suas linhas.

Função SQL `compute_compost_level(garden_id)` — calcula nível atual considerando decaimento desde último log.

---

## 5. Gamificação

- Usa o sistema de XP existente (não duplicar): cada plantio = +2 XP, colheita = +5 XP, alimentar composteira = +1 XP, diversidade alcançada = +10 XP. Conexão com `useGameActions` já existente.
- Conquistas específicas da horta vivem em `user_garden_achievements` (separadas das conquistas globais para não poluir).

---

## 6. Detalhes técnicos

- **Sidebar**: adicionar 1 item ao array `navigationItems` em `src/components/Sidebar.tsx` — `{ icon: Sprout, label: "Minha Horta", path: "/minha-horta" }`. Nada mais muda.
- **Rota**: adicionar `<Route path="/minha-horta" ...>` em `src/App.tsx`.
- **Páginas/componentes** (novos):
  - `src/pages/MinhaHorta.tsx`
  - `src/components/garden/GardenMap.tsx`
  - `src/components/garden/GardenCell.tsx`
  - `src/components/garden/CompostCenter.tsx`
  - `src/components/garden/GardenCalendar.tsx`
  - `src/components/garden/GardenProgress.tsx`
  - `src/components/garden/SuggestionsPanel.tsx`
  - `src/components/modals/AddPlantModal.tsx`
  - `src/components/modals/PlantDetailsModal.tsx`
  - `src/components/modals/CompostModal.tsx`
  - `src/components/admin/AdminGarden.tsx` (catálogo, combinações, mensagens)
- **Hooks** (novos):
  - `useGarden()` — carrega/salva `user_gardens` + cells.
  - `useGardenCatalog()` — catálogo, combinações, mensagens.
  - `useCompost()` — nível, alimentar.
  - `useGardenSuggestions()` — engine de sugestões.
- **Estilo**: usa tokens semânticos do design system (preto/vermelho/laranja). Tom orgânico/gamificado via gradientes e ilustrações; nada de cores hard-coded.
- **Mobile-first**: grid responsivo, modais full-screen no mobile, botão flutuante touch-friendly.
- **Egress**: queries fetch-once por aba (sem realtime), conforme constraint do projeto.

---

## 7. Entregas em fases

1. **Migração DB** (tabelas + RLS + seeds básicos de plantas).
2. **Sidebar + rota + página base** com 3 abas vazias.
3. **Mapa da Horta + Adicionar planta + Detalhes da planta**.
4. **Composteira interativa**.
5. **Calendário + Progresso/Conquistas**.
6. **Engine de sugestões + painel lateral**.
7. **Painel admin** (catálogo, combinações, mensagens).
8. **Polimento visual + animações leves (framer-motion já existente)**.

---

## 8. Fora de escopo (preparado para futuro)

Schema desenhado para suportar depois: marketplace, missões, ranking de horta na comunidade, histórico de colheitas longo prazo, novos tipos de cultivo. Nenhuma dessas features será implementada agora.

---

## Perguntas antes de implementar

1. **Catálogo inicial** de plantas: quer que eu já popule com ~15 plantas comuns (tomate, alface, manjericão, cenoura, etc.) com ícones gerados, ou prefere começar vazio e cadastrar tudo via admin?
2. **Composteira**: a regra "+10 ao alimentar / −3 ao dia" está ok, ou prefere outros valores?
3. **XP**: integrar com o ranking global existente (planta = +2 XP no ranking) ou manter o XP da horta totalmente isolado?
4. **Acesso**: Minha Horta é para todos os usuários ou só para assinantes (como Espaços/Aprendizado)?