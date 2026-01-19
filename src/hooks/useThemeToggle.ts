import { useState, useEffect } from 'react';

type ThemeColor = 'red' | 'green';

export function useThemeToggle() {
  const [themeColor, setThemeColor] = useState<ThemeColor>('red');

  useEffect(() => {
    // Carregar preferência salva - se não existir, mantém 'red' como padrão
    const savedTheme = localStorage.getItem('theme-color') as ThemeColor;
    if (savedTheme === 'green') {
      // Só aplica verde se explicitamente salvo pelo usuário
      setThemeColor('green');
    } else {
      // Para novos usuários ou qualquer outro caso, sempre vermelho
      setThemeColor('red');
      localStorage.setItem('theme-color', 'red');
    }
  }, []);

  useEffect(() => {
    // Aplicar o tema no CSS
    const root = document.documentElement;
    
    // Limpar TODAS as propriedades customizadas para evitar mistura de temas
    const propertiesToClear = [
      '--primary', '--accent', '--ring', '--border',
      '--neon-green', '--neon-brown', '--neon-red', '--neon-orange', '--neon-lime',
      '--shadow-glow', '--shadow-neon', '--gradient-primary', '--gradient-neon',
      '--gaming-neon-blue', '--gaming-neon-purple', '--gaming-neon-green', '--gaming-neon-gold'
    ];
    
    propertiesToClear.forEach(prop => {
      root.style.removeProperty(prop);
    });

    if (themeColor === 'red') {
      // Tema VERMELHO - Principal (Teia Kali Kula)
      root.style.setProperty('--primary', '0 75% 50%'); // vermelho
      root.style.setProperty('--accent', '25 95% 55%'); // laranja
      root.style.setProperty('--ring', '0 75% 50%'); // vermelho
      root.style.setProperty('--neon-red', '0 100% 60%'); // vermelho neon
      root.style.setProperty('--neon-orange', '25 100% 60%'); // laranja neon
      root.style.setProperty('--gaming-neon-blue', 'hsl(0 100% 60%)'); // vermelho neon para tabs
      root.style.setProperty('--gaming-neon-green', 'hsl(0 75% 50%)'); // vermelho para botões
      root.style.setProperty('--shadow-glow', '0 0 30px hsl(0 75% 50% / 0.3)');
      root.style.setProperty('--shadow-neon', '0 0 20px hsl(0 100% 60% / 0.4)');
      root.style.setProperty('--gradient-primary', 'linear-gradient(135deg, hsl(0 75% 50%), hsl(25 95% 55%))');
      root.style.setProperty('--gradient-neon', 'linear-gradient(90deg, hsl(0 100% 60%), hsl(25 100% 60%))');
    } else {
      // Tema VERDE - Secundário (paleta alternativa)
      root.style.setProperty('--primary', '120 50% 35%'); // verde
      root.style.setProperty('--accent', '30 60% 45%'); // marrom
      root.style.setProperty('--ring', '120 50% 35%'); // verde
      root.style.setProperty('--neon-green', '120 80% 50%'); // verde neon
      root.style.setProperty('--neon-brown', '30 80% 50%'); // marrom neon
      root.style.setProperty('--gaming-neon-blue', 'hsl(120 80% 50%)'); // verde neon para tabs
      root.style.setProperty('--gaming-neon-green', 'hsl(120 50% 35%)'); // verde para botões
      root.style.setProperty('--shadow-glow', '0 0 30px hsl(120 50% 35% / 0.3)');
      root.style.setProperty('--shadow-neon', '0 0 20px hsl(120 80% 50% / 0.4)');
      root.style.setProperty('--gradient-primary', 'linear-gradient(135deg, hsl(120 50% 35%), hsl(30 60% 45%))');
      root.style.setProperty('--gradient-neon', 'linear-gradient(90deg, hsl(120 80% 50%), hsl(30 80% 50%))');
    }

    // Salvar preferência
    localStorage.setItem('theme-color', themeColor);
  }, [themeColor]);

  const toggleTheme = () => {
    setThemeColor(prev => prev === 'green' ? 'red' : 'green');
  };

  return {
    themeColor,
    toggleTheme,
    isRedTheme: themeColor === 'red'
  };
}
