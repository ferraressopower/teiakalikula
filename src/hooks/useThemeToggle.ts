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
    
    // Limpar TODAS as propriedades customizadas para evitar mistura de temas
    const propertiesToClear = [
      '--primary', '--accent', '--ring', '--border',
      '--neon-green', '--neon-brown', '--neon-blue', '--neon-purple', '--neon-lime',
      '--shadow-glow', '--shadow-neon', '--gradient-primary', '--gradient-neon',
      '--gaming-neon-blue', '--gaming-neon-purple', '--gaming-neon-green', '--gaming-neon-gold'
    ];
    
    propertiesToClear.forEach(prop => {
      root.style.removeProperty(prop);
    });

    if (themeColor === 'red') {
      // Tema vermelho - aplicar cores vermelhas em destaque
      root.style.setProperty('--primary', '0 75% 65%'); // vermelho
      root.style.setProperty('--accent', '15 80% 60%'); // laranja avermelhado
      root.style.setProperty('--ring', '0 75% 65%'); // vermelho
      root.style.setProperty('--neon-blue', '0 100% 70%'); // vermelho neon (sobrescrever neon-blue)
      root.style.setProperty('--neon-purple', '15 100% 75%'); // laranja neon (sobrescrever neon-purple)
      root.style.setProperty('--gaming-neon-blue', 'hsl(0 100% 70%)'); // vermelho neon para tabs
      root.style.setProperty('--gaming-neon-green', 'hsl(0 75% 65%)'); // vermelho para botões
      root.style.setProperty('--shadow-glow', '0 0 30px hsl(0 75% 65% / 0.3)');
      root.style.setProperty('--shadow-neon', '0 0 20px hsl(0 100% 70% / 0.4)');
      root.style.setProperty('--gradient-primary', 'linear-gradient(135deg, hsl(0 75% 65%), hsl(15 80% 60%))');
      root.style.setProperty('--gradient-neon', 'linear-gradient(90deg, hsl(0 100% 70%), hsl(15 100% 75%))');
    } else {
      // Tema verde - aplicar cores verdes em destaque (replicando comportamento do vermelho)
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