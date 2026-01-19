import { useEffect } from 'react';

type ThemeColor = 'red' | 'green';

// Função que aplica o tema imediatamente
export const applyTheme = (theme: ThemeColor) => {
  const root = document.documentElement;
  
  // Limpar propriedades customizadas
  const propertiesToClear = [
    '--primary', '--accent', '--ring', '--border',
    '--neon-green', '--neon-brown', '--neon-red', '--neon-orange', '--neon-lime',
    '--shadow-glow', '--shadow-neon', '--gradient-primary', '--gradient-neon',
    '--gaming-neon-blue', '--gaming-neon-purple', '--gaming-neon-green', '--gaming-neon-gold'
  ];
  
  propertiesToClear.forEach(prop => {
    root.style.removeProperty(prop);
  });

  if (theme === 'red') {
    // Tema VERMELHO - Principal (Teia Kali Kula)
    root.style.setProperty('--primary', '0 75% 50%');
    root.style.setProperty('--accent', '25 95% 55%');
    root.style.setProperty('--ring', '0 75% 50%');
    root.style.setProperty('--neon-red', '0 100% 60%');
    root.style.setProperty('--neon-orange', '25 100% 60%');
    root.style.setProperty('--gaming-neon-blue', 'hsl(0 100% 60%)');
    root.style.setProperty('--gaming-neon-green', 'hsl(0 75% 50%)');
    root.style.setProperty('--shadow-glow', '0 0 30px hsl(0 75% 50% / 0.3)');
    root.style.setProperty('--shadow-neon', '0 0 20px hsl(0 100% 60% / 0.4)');
    root.style.setProperty('--gradient-primary', 'linear-gradient(135deg, hsl(0 75% 50%), hsl(25 95% 55%))');
    root.style.setProperty('--gradient-neon', 'linear-gradient(90deg, hsl(0 100% 60%), hsl(25 100% 60%))');
  } else {
    // Tema VERDE - Secundário (paleta alternativa)
    root.style.setProperty('--primary', '120 50% 35%');
    root.style.setProperty('--accent', '30 60% 45%');
    root.style.setProperty('--ring', '120 50% 35%');
    root.style.setProperty('--neon-green', '120 80% 50%');
    root.style.setProperty('--neon-brown', '30 80% 50%');
    root.style.setProperty('--gaming-neon-blue', 'hsl(120 80% 50%)');
    root.style.setProperty('--gaming-neon-green', 'hsl(120 50% 35%)');
    root.style.setProperty('--shadow-glow', '0 0 30px hsl(120 50% 35% / 0.3)');
    root.style.setProperty('--shadow-neon', '0 0 20px hsl(120 80% 50% / 0.4)');
    root.style.setProperty('--gradient-primary', 'linear-gradient(135deg, hsl(120 50% 35%), hsl(30 60% 45%))');
    root.style.setProperty('--gradient-neon', 'linear-gradient(90deg, hsl(120 80% 50%), hsl(30 80% 50%))');
  }
};

// Inicialização imediata (executada antes do React)
const initializeTheme = () => {
  const savedTheme = localStorage.getItem('theme-color');
  const theme: ThemeColor = savedTheme === 'green' ? 'green' : 'red';
  
  // Se não existe preferência, garantir que seja vermelho
  if (!savedTheme) {
    localStorage.setItem('theme-color', 'red');
  }
  
  applyTheme(theme);
};

// Executar imediatamente quando o módulo é importado
initializeTheme();

export function ThemeInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Re-aplicar tema após hidratação do React
    const savedTheme = localStorage.getItem('theme-color');
    applyTheme(savedTheme === 'green' ? 'green' : 'red');
  }, []);

  return <>{children}</>;
}
