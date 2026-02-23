
O próximo passo é configurar formalmente o remetente no sistema para que os e-mails saiam com a sua identidade visual e nome. Como você já verificou o domínio no Resend, agora só precisamos "avisar" ao sistema quais dados usar.

Vou implementar uma interface visual no seu Painel Avançado (Admin Hub) para que você mesmo possa gerenciar esses dados no futuro, além de configurar os valores iniciais agora.

### **Objetivos Técnicos:**

1.  **Configuração de Identidade:** Definir `contato@teiakalukula.com` e `Teia Kali Kula` como remetentes padrão.
2.  **Interface de Gestão:** Habilitar a aba de "Email" no Painel Avançado para que você possa alterar o remetente visualmente.
3.  **Flexibilidade do Sistema:** Atualizar a Função de Borda (Edge Function) para priorizar as configurações salvas no banco de dados, mantendo os Secrets como backup.

### **Passos da Implementação:**

#### **1. Banco de Dados e Configurações**
*   Adicionar uma nova entrada na tabela `platform_settings` chamada `automation_email` para armazenar o remetente e o nome de forma persistente e editável via UI.
*   Definir os valores iniciais solicitados:
    *   **E-mail:** `contato@teiakalukula.com`
    *   **Nome:** `Teia Kali Kula`

#### **2. Interface Administrativa (Frontend)**
*   **Habilitar Aba:** Ativar a aba "Email" no arquivo `AdminHubLayout.tsx` (que atualmente está desabilitada como "Fase 4").
*   **Novo Componente:** Criar o `AdminHubEmailSettings.tsx` com campos para:
    *   E-mail do Remetente.
    *   Nome do Remetente.
    *   Botão de Salvar.
    *   Status de conexão (indicando que o sistema está usando Resend).

#### **3. Inteligência de Envio (Backend)**
*   Atualizar a Edge Function `send-automation-email` para:
    1.  Consultar a tabela `platform_settings` primeiro.
    2.  Se não encontrar nada lá, usar os Secrets do Supabase.
    3.  Se não houver Secrets, usar o padrão do Resend (`onboarding@resend.dev`).
*   Isso garante que, ao trocar o e-mail na interface do admin, a mudança seja instantânea sem precisar mexer em código.

#### **4. Instruções de Teste**
*   Vou fornecer um guia rápido na interface (ou via chat) de como criar uma automação de teste (ex: disparar e-mail ao fazer login) e como verificar se ela foi agendada/executada na aba de **Logs de Execução**.

---

### **Como testar os gatilhos?**
Após eu concluir, você poderá testar assim:
1.  Vá em **Painel Avançado > Automações**.
2.  Crie uma nova automação:
    *   **Nome:** "Teste de Boas-vindas"
    *   **Gatilho:** "Login de usuário" (ou "Novo cadastro").
    *   **Ação:** "Send Email" (Enviar E-mail).
    *   **Configuração da Ação:**
        *   **Para:** `{{user_email}}`
        *   **Assunto:** "Teste de Automação"
        *   **Corpo:** "Olá {{user_name}}, este é um teste oficial da Teia Kali Kula."
        *   **Atraso:** 0 (Imediato).
3.  Salve a automação e certifique-se de que ela está **Ativa**.
4.  Faça logout e entre novamente na plataforma.
5.  Verifique a aba **Logs de Execução** para ver o status do disparo.

**Posso prosseguir com a ativação do painel de configuração e ajuste dos e-mails?**
