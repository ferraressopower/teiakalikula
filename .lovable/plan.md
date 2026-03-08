

# Adicionar opção de 12 horas nos atrasos de automação

Adicionar a opção "12 horas" (720 minutos) na lista `DELAY_OPTIONS` em `src/hooks/useAdminAutomations.ts`, posicionada entre "8 horas" e "1 dia".

### Alteração

**`src/hooks/useAdminAutomations.ts`** — inserir `{ value: 720, label: "12 horas" }` após a entrada de 480 (8 horas).

