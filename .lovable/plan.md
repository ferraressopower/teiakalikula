## Inserir imagens no corpo do email de automacoes

### Contexto

Atualmente, o editor de automacoes usa um `Textarea` simples para o corpo do email. O admin digita texto puro, que e convertido para HTML (com `\n` -> `<br>`). Nao ha como inserir imagens inline no corpo do email.

O usuario quer poder inserir prints/imagens ao longo do texto do email -- como um email de marketing com depoimentos intercalados.

### Abordagem

Adicionar um botao "Inserir Imagem" abaixo do textarea que permite ao admin fazer upload de uma imagem, que sera armazenada no bucket `member_content` do Supabase Storage e inserida como uma tag `<img>` na posicao do cursor dentro do textarea. A imagem sera exibida com largura padrao de email (100%, max 600px) para garantir responsividade.

### Alteracoes

#### 1. `src/components/admin-hub/AdminHubAutomationModal.tsx`

- Adicionar um botao "Inserir Imagem" (icone `ImagePlus`) abaixo do textarea do corpo do email
- Ao clicar, abre um input file hidden que aceita imagens
- Ao selecionar a imagem:
  1. Faz upload para `member_content/automation-emails/` no Supabase Storage
  2. Obtem a URL publica
  3. Insere uma tag `<img>` na posicao atual do cursor no textarea, com estilo inline padrao de email:
     ```html
     <img src="URL" alt="Imagem" style="max-width:600px;width:100%;height:auto;border-radius:8px;margin:16px 0;" />
     ```
- Mostrar loading enquanto faz upload
- O textarea continua sendo texto puro/HTML -- a tag `<img>` aparece como texto, mas sera renderizada como imagem no email final

#### 2. `supabase/functions/send-automation-email/index.ts`

- **Nenhuma alteracao necessaria**. O corpo do email ja e enviado como `html`, entao as tags `<img>` inseridas serao renderizadas normalmente pelo cliente de email.

### Detalhes tecnicos

- As imagens serao armazenadas em `member_content/automation-emails/` (mesmo bucket ja existente)
- Dimensoes: a imagem sera enviada sem redimensionamento forçado (mantendo a original), mas a tag `<img>` usa `max-width: 600px` e `width: 100%` para adaptar ao layout do email
- O textarea mostrara o HTML raw da tag `<img>`, o que e esperado ja que o placeholder ja diz "HTML suportado"

### Resumo de arquivos

| Arquivo | Acao |
|---------|------|
| `src/components/admin-hub/AdminHubAutomationModal.tsx` | Adicionar botao de upload de imagem no campo do corpo do email |

### O que nao sera alterado

- Nenhuma funcionalidade existente de automacoes, gatilhos ou disparos
- Edge function `send-automation-email` permanece intacta
- Edge function `broadcast-automation-email` permanece intacta
- Fluxo de emails ja existente continua identico

## Delays relativos (acumulados) - IMPLEMENTADO

A lógica de agendamento de ações foi alterada de delays absolutos para acumulados (relativos à ação anterior). Opções de dias 4, 5 e 6 foram adicionadas ao DELAY_OPTIONS.

**IMPORTANTE**: Agora ao configurar um funil, cada delay é relativo à ação anterior. Para enviar emails a cada 24h, configure todos como "1 dia".
