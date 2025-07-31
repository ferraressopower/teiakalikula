/**
 * Utilitários para manipulação de imagens
 */

/**
 * Redimensiona e faz crop de uma imagem para criar uma miniatura
 * @param file - Arquivo de imagem original
 * @param targetWidth - Largura alvo (padrão: 400)
 * @param targetHeight - Altura alvo (padrão: 200)
 * @param quality - Qualidade da imagem (0-1, padrão: 0.8)
 * @returns Promise<string> - Data URL da miniatura gerada
 */
export const generateThumbnail = async (
  file: File,
  targetWidth: number = 400,
  targetHeight: number = 200,
  quality: number = 0.8
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Não foi possível obter o contexto do canvas'));
      return;
    }

    img.onload = () => {
      // Definir as dimensões do canvas
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      // Calcular as dimensões e posição para manter o aspect ratio
      const { sx, sy, sWidth, sHeight } = calculateCropDimensions(
        img.width,
        img.height,
        targetWidth,
        targetHeight
      );

      // Desenhar a imagem redimensionada e cortada no canvas
      ctx.drawImage(
        img,
        sx, sy, sWidth, sHeight, // Área de origem (crop)
        0, 0, targetWidth, targetHeight // Área de destino
      );

      // Converter para data URL
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      resolve(dataUrl);
    };

    img.onerror = () => {
      reject(new Error('Erro ao carregar a imagem'));
    };

    // Criar URL para a imagem
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Calcula as dimensões de crop para manter o aspect ratio centralizado
 * @param originalWidth - Largura original da imagem
 * @param originalHeight - Altura original da imagem
 * @param targetWidth - Largura alvo
 * @param targetHeight - Altura alvo
 * @returns Dimensões de crop
 */
const calculateCropDimensions = (
  originalWidth: number,
  originalHeight: number,
  targetWidth: number,
  targetHeight: number
) => {
  const targetRatio = targetWidth / targetHeight;
  const originalRatio = originalWidth / originalHeight;

  let sx = 0;
  let sy = 0;
  let sWidth = originalWidth;
  let sHeight = originalHeight;

  if (originalRatio > targetRatio) {
    // Imagem é mais larga que o target ratio
    // Cortar nas laterais (crop horizontal)
    sWidth = originalHeight * targetRatio;
    sx = (originalWidth - sWidth) / 2;
  } else {
    // Imagem é mais alta que o target ratio
    // Cortar em cima e embaixo (crop vertical)
    sHeight = originalWidth / targetRatio;
    sy = (originalHeight - sHeight) / 2;
  }

  return { sx, sy, sWidth, sHeight };
};

/**
 * Gera uma imagem de fallback padrão para grupos
 * @param groupName - Nome do grupo
 * @param category - Categoria do grupo
 * @param targetWidth - Largura alvo (padrão: 400)
 * @param targetHeight - Altura alvo (padrão: 200)
 * @returns string - Data URL da imagem de fallback
 */
export const generateFallbackThumbnail = (
  groupName: string,
  category: string,
  targetWidth: number = 400,
  targetHeight: number = 200
): string => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Não foi possível obter o contexto do canvas');
  }

  canvas.width = targetWidth;
  canvas.height = targetHeight;

  // Cores baseadas na categoria
  const categoryColors: Record<string, { bg: string; accent: string }> = {
    'Tecnologia': { bg: '#1a1f3a', accent: '#00d4ff' },
    'Gaming': { bg: '#2a1810', accent: '#ff6b35' },
    'Design': { bg: '#1a2f1a', accent: '#39ff14' },
    'Startups': { bg: '#2f1a2f', accent: '#da70d6' },
    'default': { bg: '#1a1a1a', accent: '#6366f1' }
  };

  const colors = categoryColors[category] || categoryColors.default;

  // Fundo gradiente
  const gradient = ctx.createLinearGradient(0, 0, targetWidth, targetHeight);
  gradient.addColorStop(0, colors.bg);
  gradient.addColorStop(1, colors.bg + '80');
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, targetWidth, targetHeight);

  // Desenhar padrão de fundo sutil
  ctx.strokeStyle = colors.accent + '20';
  ctx.lineWidth = 1;
  for (let i = 0; i < targetWidth + targetHeight; i += 40) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(0, i);
    ctx.stroke();
  }

  // Texto do nome do grupo
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Quebrar o texto se for muito longo
  const maxWidth = targetWidth - 40;
  const words = groupName.split(' ');
  let line = '';
  const lines: string[] = [];
  
  for (const word of words) {
    const testLine = line + word + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line !== '') {
      lines.push(line.trim());
      line = word + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line.trim());

  // Desenhar as linhas de texto
  const lineHeight = 30;
  const startY = targetHeight / 2 - ((lines.length - 1) * lineHeight) / 2;
  
  lines.forEach((line, index) => {
    ctx.fillText(line, targetWidth / 2, startY + index * lineHeight);
  });

  // Categoria
  ctx.font = '14px Inter, sans-serif';
  ctx.fillStyle = colors.accent;
  ctx.fillText(category, targetWidth / 2, targetHeight - 20);

  return canvas.toDataURL('image/jpeg', 0.8);
};

/**
 * Converte um File em data URL
 * @param file - Arquivo a ser convertido
 * @returns Promise<string> - Data URL do arquivo
 */
export const fileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === 'string') {
        resolve(e.target.result);
      } else {
        reject(new Error('Erro ao ler o arquivo'));
      }
    };
    reader.onerror = () => reject(new Error('Erro ao ler o arquivo'));
    reader.readAsDataURL(file);
  });
};