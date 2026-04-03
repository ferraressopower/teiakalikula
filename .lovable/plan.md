
Objetivo: corrigir a colagem do corpo do e-mail para preservar parágrafos e espaçamentos ao copiar do Google Docs tanto no desktop quanto no mobile, sem alterar UI, fluxo ou outras funcionalidades.

Plano
1. Reforçar a normalização da colagem em `src/components/admin-hub/AdminHubAutomationModal.tsx`
- Substituir o `handlePaste` atual por uma rotina mais robusta.
- Ler `text/html` e `text/plain`, escolhendo a melhor fonte disponível.
- Não depender só de `text/html`, porque isso falha em alguns navegadores e dispositivos.

2. Tratar corretamente quebras para desktop e mobile
- Converter elementos de bloco do HTML em quebras reais: `<br>`, `<p>`, `<div>`, `<li>`, headings, etc.
- Preservar quebras vindas como texto puro: `\r\n`, `\r`, `\n`, `\u2028`, `\u2029`.
- Normalizar espaços especiais (`&nbsp;`, non-breaking spaces) sem destruir o espaçamento útil.
- Evitar `trim()` agressivo que possa apagar linhas vazias importantes no início/fim da seleção colada.

3. Adicionar fallback de colagem para casos em que o paste do navegador seja inconsistente
- Complementar o `onPaste` com um fallback específico para colagem no mesmo campo, pensado para cenários onde o clipboard chega incompleto.
- Manter a inserção exatamente na posição do cursor/seleção atual.

4. Isolar a correção ao campo “Corpo do email”
- Não mexer em outros inputs, modais, automações, envio, analytics ou layout.
- Preservar inserção de imagem, link, variáveis dinâmicas e salvamento da automação como já funcionam hoje.

5. Validar o resultado nos dois ambientes
- Testar colando conteúdo do Google Docs no desktop.
- Testar colando o mesmo conteúdo no mobile.
- Confirmar que parágrafos, linhas em branco e espaçamentos entre blocos aparecem no editor como no original.

Arquivos envolvidos
- `src/components/admin-hub/AdminHubAutomationModal.tsx`

Detalhes técnicos
- Criar helpers internos, por exemplo:
  - `normalizePastedHtml`
  - `normalizePastedPlainText`
  - `insertTextAtSelection`
- Estratégia:
  - Preferir HTML quando ele trouxer estrutura útil
  - Cair para texto puro quando o HTML vier vazio, ruim ou ausente
  - Padronizar todas as quebras para `\n`
  - Inserir no `config.body` sem mudar o restante do pipeline
- Não alterar `send-automation-email`; o envio continua convertendo `\n` para `<br>` como já faz hoje.

Resultado esperado
- Texto colado do Google Docs manterá os parágrafos no desktop e no mobile.
- O editor continuará igual visualmente.
- Nenhuma outra interface, funcionalidade ou workflow será alterado.
