import { useState, useEffect } from 'react';

export function useFavorites() {
  const [favoriteGroups, setFavoriteGroups] = useState<Set<number>>(new Set());

  useEffect(() => {
    // Carregar favoritos do localStorage
    const saved = localStorage.getItem('favoriteGroups');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setFavoriteGroups(new Set(parsed));
      } catch (error) {
        console.error('Erro ao carregar favoritos:', error);
      }
    }
  }, []);

  const toggleFavorite = (groupId: number) => {
    setFavoriteGroups(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(groupId)) {
        newFavorites.delete(groupId);
      } else {
        newFavorites.add(groupId);
      }
      
      // Salvar no localStorage
      localStorage.setItem('favoriteGroups', JSON.stringify(Array.from(newFavorites)));
      
      return newFavorites;
    });
  };

  const isFavorite = (groupId: number) => favoriteGroups.has(groupId);

  return {
    favoriteGroups: Array.from(favoriteGroups),
    toggleFavorite,
    isFavorite
  };
}