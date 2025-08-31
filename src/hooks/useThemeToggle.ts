import { useState, useEffect } from 'react';

type ThemeColor = 'blue' | 'red';

export function useThemeToggle() {
  const [themeColor, setThemeColor] = useState<ThemeColor>('blue');

  useEffect(() => {
    // Carregar preferência salva
    const savedTheme = localStorage.getItem('theme-color') as ThemeColor;
    if (savedTheme && (savedTheme === 'blue' || savedTheme === 'red')) {
      setThemeColor(savedTheme);
    }
  }, []);

  useEffect(() => {
    // Aplicar o tema no CSS
    const root = document.documentElement;
    
    if (themeColor === 'red') {
      // Tema vermelho
      root.style.setProperty('--primary', '0 75% 65%'); // vermelho
      root.style.setProperty('--ring', '0 75% 65%'); // vermelho
      root.style.setProperty('--shadow-glow', '0 0 30px hsl(0 75% 65% / 0.3)');
      root.style.setProperty('--gradient-primary', 'linear-gradient(135deg, hsl(0 75% 65%), hsl(15 80% 60%))');
      root.style.setProperty('--gradient-neon', 'linear-gradient(90deg, hsl(0 100% 70%), hsl(15 100% 75%))');
    } else {
      // Tema azul (padrão)
      root.style.setProperty('--primary', '254 80% 65%'); // azul
      root.style.setProperty('--ring', '254 80% 65%'); // azul
      root.style.setProperty('--shadow-glow', '0 0 30px hsl(254 80% 65% / 0.3)');
      root.style.setProperty('--gradient-primary', 'linear-gradient(135deg, hsl(254 80% 65%), hsl(193 80% 60%))');
      root.style.setProperty('--gradient-neon', 'linear-gradient(90deg, hsl(193 100% 70%), hsl(254 100% 75%))');
    }

    // Salvar preferência
    localStorage.setItem('theme-color', themeColor);
  }, [themeColor]);

  const toggleTheme = () => {
    setThemeColor(prev => prev === 'blue' ? 'red' : 'blue');
  };

  return {
    themeColor,
    toggleTheme,
    isRedTheme: themeColor === 'red'
  };
}