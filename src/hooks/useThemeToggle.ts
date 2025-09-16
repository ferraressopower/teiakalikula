import { useState, useEffect } from 'react';

type ThemeColor = 'green' | 'red';

export function useThemeToggle() {
  const [themeColor, setThemeColor] = useState<ThemeColor>('green');

  useEffect(() => {
    // Carregar preferência salva
    const savedTheme = localStorage.getItem('theme-color') as ThemeColor;
    if (savedTheme && (savedTheme === 'green' || savedTheme === 'red')) {
      setThemeColor(savedTheme);
    }
  }, []);

  useEffect(() => {
    // Aplicar o tema no CSS
    const root = document.documentElement;
    
    // Limpar propriedades personalizadas antes de aplicar o novo tema
    const propertiesToClear = [
      '--primary', '--accent', '--ring', '--border',
      '--neon-green', '--neon-brown', '--neon-blue', '--neon-purple',
      '--shadow-glow', '--shadow-neon', '--gradient-primary', '--gradient-neon'
    ];
    
    propertiesToClear.forEach(prop => {
      root.style.removeProperty(prop);
    });

    if (themeColor === 'red') {
      // Tema vermelho
      root.style.setProperty('--primary', '0 75% 65%'); // vermelho
      root.style.setProperty('--accent', '15 80% 60%'); // laranja avermelhado
      root.style.setProperty('--ring', '0 75% 65%'); // vermelho
      root.style.setProperty('--border', '0 75% 65%'); // vermelho para bordas
      root.style.setProperty('--neon-blue', '0 100% 70%'); // vermelho neon
      root.style.setProperty('--neon-purple', '15 100% 75%'); // laranja neon
      root.style.setProperty('--shadow-glow', '0 0 30px hsl(0 75% 65% / 0.3)');
      root.style.setProperty('--shadow-neon', '0 0 20px hsl(0 100% 70% / 0.4)');
      root.style.setProperty('--gradient-primary', 'linear-gradient(135deg, hsl(0 75% 65%), hsl(15 80% 60%))');
      root.style.setProperty('--gradient-neon', 'linear-gradient(90deg, hsl(0 100% 70%), hsl(15 100% 75%))');
    } else {
      // Tema verde (padrão) - reestabelecer valores originais
      root.style.setProperty('--primary', '120 50% 35%'); // verde
      root.style.setProperty('--accent', '30 60% 45%'); // marrom
      root.style.setProperty('--ring', '120 50% 35%'); // verde
      root.style.setProperty('--border', '120 50% 35%'); // verde para bordas
      root.style.setProperty('--neon-green', '120 80% 50%'); // verde neon
      root.style.setProperty('--neon-brown', '30 80% 50%'); // marrom neon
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