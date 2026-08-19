# Ajustes: redirecionamento, textos de planos e menus configuráveis

## 1. Redirecionamento pós-login/cadastro
- Login e criação de conta passam a redirecionar sempre para a Área de Membros (`/member-area`), ignorando qualquer destino salvo.

## 2. Popup de preços (UpgradeModal)
- Título: "Valores especiais de abertura" (remove "da Teia até 30 de março").
- Remover as linhas promocionais dos três planos ("Valor de lançamento / portal de entrada / abertura até 30 de março").
- Plano Anual: "Acesso completo e contínuo" (remove "à Teia").
- Nada mais na modal muda (preços, ícones, botões, layout).

## 3. Menus do sidebar com chave de visibilidade (admin)
Cada item do menu lateral ganha uma chave própria em `platform_settings`, no mesmo modelo já usado no "Mapa de Trocas":
- Área de Membros, Espaços, Trending, Atividade, Aprendizado, Minha Horta, Ranking, Salvos.
- Admin (ex.: powermembros@gmail.com) vê todos os itens com um switch discreto ao lado para ligar/desligar.
- Usuário comum só vê os itens habilitados; nada é removido do código nem das rotas.
- Padrão inicial: todos habilitados, exceto **Trending**, que já vem desativado.
- "Início" continua sempre visível (sem chave) e passa a se chamar **"Comunidade"**.

## 4. Detalhes técnicos
- Migração inserindo em `platform_settings` as chaves `feature_menu_member_area`, `feature_menu_groups`, `feature_menu_trending` (enabled=false), `feature_menu_activity`, `feature_menu_learning`, `feature_menu_garden`, `feature_menu_ranking`, `feature_menu_saved` — mesmo formato `{"enabled": true}` da chave existente.
- `src/components/Sidebar.tsx`: adicionar `settingKey` a cada item de `navigationItems`, generalizar o filtro atual (admin sempre vê; usuário só se habilitado) e o switch admin para funcionar por `settingKey`. Restrições de assinatura existentes permanecem intactas.
- `src/pages/Auth.tsx`: fixar redirect em `/member-area`.
- `src/components/modals/UpgradeModal.tsx`: apenas ajustes de texto.
