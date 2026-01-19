import { useState, useEffect, useCallback } from 'react';
import { applyTheme } from '@/components/ThemeInitializer';

type ThemeColor = 'red' | 'green';

export function useThemeToggle() {
  const [themeColor, setThemeColor] = useState<ThemeColor>(() => {
    const saved = localStorage.getItem('theme-color');
    return saved === 'green' ? 'green' : 'red';
  });

  useEffect(() => {
    applyTheme(themeColor);
    localStorage.setItem('theme-color', themeColor);
  }, [themeColor]);

  const toggleTheme = useCallback(() => {
    setThemeColor(prev => prev === 'green' ? 'red' : 'green');
  }, []);

  return {
    themeColor,
    toggleTheme,
    isRedTheme: themeColor === 'red'
  };
}
