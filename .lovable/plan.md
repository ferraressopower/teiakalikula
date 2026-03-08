

# Fase 4 — Responsividade, Empty States e Date Range Picker

## 1. Sidebar mobile no AdminHubLayout

**Arquivo:** `src/components/admin-hub/AdminHubLayout.tsx`

- Adicionar um botão hamburger (`Menu` icon) visível apenas em `md:hidden` no topo
- Envolver a sidebar em um `Sheet` (já disponível via Radix) no mobile, mantendo a sidebar fixa no desktop
- A sidebar desktop fica `hidden md:flex`, o Sheet aparece apenas no mobile
- Ao clicar num item do menu no Sheet, fecha automaticamente

## 2. Empty States com ilustrações

**Arquivo:** `src/components/admin-hub/AdminHubEmailAnalytics.tsx`

- **Overview (0 enviados):** Substituir os cards vazios por um empty state central com ícone `Mail` grande + texto "Nenhum e-mail enviado ainda" + botão "Ir para Automações" que muda a aba ativa do layout para `automations`
- **Por Automação (sem automações):** Mensagem "Nenhuma automação cadastrada. Crie sua primeira automação para começar a rastrear e-mails."
- **Por Automação (selecionada mas sem dados):** Mensagem "Nenhum e-mail enviado por esta automação no período selecionado"
- **Busca de usuários sem resultados:** Já existe (linha 430-436), manter como está

## 3. Date Range Picker com modo personalizado

**Arquivo:** `src/components/admin-hub/AdminHubEmailAnalytics.tsx`

- Manter botões 7d / 30d / 90d
- Adicionar botão "Personalizado" que abre um `Popover` com dois `Calendar` (ou um com `mode="range"`) para selecionar intervalo customizado
- Usar `pointer-events-auto` no Calendar conforme instruções do shadcn

**Arquivo:** `src/hooks/useEmailAnalytics.ts`

- Alterar o tipo `DateRange` para: `"7d" | "30d" | "90d" | "custom"`
- O hook passa a aceitar um segundo parâmetro opcional `customRange?: { from: Date; to: Date }`
- Quando `dateRange === "custom"`, usar `customRange.from/to` em vez de calcular via `subDays`
- Ajustar `dailyMetrics` para gerar dias entre `from` e `to` quando custom

## 4. Ajustes responsivos no EmailAnalytics

**Arquivo:** `src/components/admin-hub/AdminHubEmailAnalytics.tsx`

- Cards de métricas: grid `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7` (já está ok)
- Gráfico: altura `h-[200px] sm:h-[300px]` para mobile
- Tabelas: já têm `overflow-x-auto`, manter
- TabsList: já mostra ícones-only no mobile, manter

## Arquivos modificados

| Arquivo | Mudança |
|---------|---------|
| `src/components/admin-hub/AdminHubLayout.tsx` | Sidebar mobile com Sheet + botão hamburger |
| `src/components/admin-hub/AdminHubEmailAnalytics.tsx` | Empty states, date range picker personalizado, altura responsiva do gráfico |
| `src/hooks/useEmailAnalytics.ts` | Suporte a `custom` date range com `from/to` |

## O que NÃO muda

- Nenhuma funcionalidade existente
- Nenhum componente UI existente fora dos 3 arquivos listados
- Nenhuma dependência nova (usa Sheet, Popover, Calendar já disponíveis)

