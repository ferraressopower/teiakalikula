

## Corrigir overlays do YouTube e qualidade do video no player de cursos

### Problemas identificados

1. **Logo do canal e titulo do video** ("K" + "O que é a Teia?") aparecendo no topo do player -- isso e um overlay nativo do YouTube que aparece quando o video esta pausado
2. **Logo "YouTube"** aparecendo no canto inferior direito -- watermark nativo do YouTube
3. **Qualidade do video** possivelmente abaixo do esperado (pixelado)

### O que sera feito

Apenas ajustes no arquivo `src/components/course/CustomVideoPlayer.tsx`, sem alterar nenhuma logica existente:

**1. Esconder overlays nativos do YouTube via CSS**

Adicionar estilos CSS no container do iframe do YouTube para ocultar a barra superior (logo do canal + titulo) e o watermark "YouTube" no canto inferior direito. Isso sera feito com CSS que cobre essas areas nativas do iframe.

**2. Forcar qualidade HD**

No evento `onReady` do player, chamar `setPlaybackQuality('hd1080')` para solicitar ao YouTube que inicie o video na maior qualidade disponivel, reduzindo a pixelizacao.

### Detalhe tecnico

No arquivo `CustomVideoPlayer.tsx`:

- Adicionar `showinfo: 0` nos `playerVars` (embora depreciado, ainda tem efeito parcial em alguns navegadores)
- No `onReady`, chamar `e.target.setPlaybackQuality('hd1080')` para forcar HD
- Adicionar um pseudo-elemento CSS (via classe Tailwind + estilo inline) no container do iframe para cobrir a area superior (~60px) onde aparece o logo/titulo do canal, visivel apenas quando pausado
- Adicionar estilo para cobrir o canto inferior direito onde aparece o watermark "YouTube" (~40px)
- Esses "covers" serao divs posicionadas absolutamente com `pointer-events: none` para nao interferir nos cliques

### O que NAO sera alterado

- Nenhuma logica de play/pause/seek/fullscreen
- Nenhum outro componente ou arquivo
- Nenhuma funcionalidade existente

