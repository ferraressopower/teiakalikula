
## Atualizar o favicon com o logo da Teia Kali Kula

### O que sera feito

Dois passos simples:

1. **Copiar o arquivo** `src/assets/teia-kali-kula-logo.png` para a pasta `public/` como `favicon.png`, tornando-o acessivel via URL publica.

2. **Atualizar o `index.html`** para adicionar a tag `<link rel="icon">` apontando para o novo favicon.

### Alteracao tecnica

**`index.html`** -- adicionar dentro do `<head>`:
```html
<link rel="icon" href="/favicon.png" type="image/png" />
```

### O que NAO sera alterado

- Nenhum componente, pagina ou logica existente
- Apenas o arquivo `index.html` e a copia do logo para `public/`

### Resultado

O icone da aba do navegador e o favicon exibido no www.teiakalikula.com passarao a mostrar o logo da Teia Kali Kula no lugar do icone do Lovable.
