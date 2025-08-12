import React, { createContext, useContext, useState, ReactNode } from 'react';
import { generateThumbnail, generateFallbackThumbnail } from '@/utils/imageUtils';

interface Group {
  id: string;
  name: string;
  description: string;
  members: number;
  category: string;
  thumbnail: string;
  isPrivate: boolean;
  isJoined: boolean;
  isAdmin?: boolean;
}

interface GroupContextType {
  groups: Group[];
  setGroups: React.Dispatch<React.SetStateAction<Group[]>>;
  joinGroup: (groupId: string) => void;
  leaveGroup: (groupId: string) => void;
  getGroupById: (id: string) => Group | undefined;
  updateGroupCoverImage: (groupId: string, imageFile: File | null) => Promise<void>;
}

const GroupContext = createContext<GroupContextType | undefined>(undefined);

const mockGroups: Group[] = [
  {
    id: "1",
    name: "🚀 Web3 Brasil",
    description: "Comunidade brasileira focada em blockchain, criptomoedas e tecnologias descentralizadas",
    members: 1243,
    category: "Tecnologia",
    thumbnail: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&h=400&fit=crop",
    isPrivate: false,
    isJoined: true,
    isAdmin: false
  },
  {
    id: "2",
    name: "🎮 Gamers United",
    description: "Para amantes de games de todos os tipos. Reviews, dicas e discussões sobre os últimos lançamentos",
    members: 2156,
    category: "Gaming",
    thumbnail: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=400&fit=crop",
    isPrivate: false,
    isJoined: false,
    isAdmin: false
  },
  {
    id: "3",
    name: "💻 Desenvolvedores",
    description: "Espaço para devs compartilharem código, projetos e conhecimento em programação",
    members: 892,
    category: "Tecnologia",
    thumbnail: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=400&fit=crop",
    isPrivate: false,
    isJoined: true,
    isAdmin: false
  },
  {
    id: "4",
    name: "🎨 Design Premium",
    description: "Grupo exclusivo para designers experientes. Portfolio reviews e projetos colaborativos",
    members: 234,
    category: "Design",
    thumbnail: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=400&fit=crop",
    isPrivate: true,
    isJoined: false,
    isAdmin: false
  },
  {
    id: "5",
    name: "📱 Mobile Dev",
    description: "Desenvolvimento mobile: React Native, Flutter, Swift, Kotlin e muito mais",
    members: 567,
    category: "Tecnologia",
    thumbnail: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=400&fit=crop",
    isPrivate: false,
    isJoined: false,
    isAdmin: false
  },
  {
    id: "6",
    name: "🤖 AI & Machine Learning",
    description: "Inteligência artificial, ML, redes neurais e o futuro da tecnologia",
    members: 445,
    category: "Tecnologia",
    thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop",
    isPrivate: false,
    isJoined: true,
    isAdmin: false
  }
];

export const GroupProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Inicializar grupos com thumbnails de fallback se necessário
  const initializeGroups = () => {
    return mockGroups.map(group => ({
      ...group,
      thumbnail: group.thumbnail || generateFallbackThumbnail(group.name, group.category)
    }));
  };

  const [groups, setGroups] = useState<Group[]>(initializeGroups());

  const joinGroup = (groupId: string) => {
    setGroups(prev => prev.map(group => 
      group.id === groupId 
        ? { ...group, isJoined: true, members: group.members + 1 }
        : group
    ));
  };

  const leaveGroup = (groupId: string) => {
    setGroups(prev => prev.map(group => 
      group.id === groupId 
        ? { ...group, isJoined: false, members: group.members - 1 }
        : group
    ));
  };

  const getGroupById = (id: string): Group | undefined => {
    return groups.find(group => group.id === id);
  };

  const updateGroupCoverImage = async (groupId: string, imageFile: File | null) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;

    let newThumbnail: string;

    if (imageFile) {
      try {
        // Gerar thumbnail automático da imagem de capa
        newThumbnail = await generateThumbnail(imageFile, 400, 200, 0.8);
      } catch (error) {
        console.error('Erro ao gerar thumbnail:', error);
        // Fallback para imagem padrão em caso de erro
        newThumbnail = generateFallbackThumbnail(group.name, group.category);
      }
    } else {
      // Se a imagem foi removida, usar fallback
      newThumbnail = generateFallbackThumbnail(group.name, group.category);
    }

    // Atualizar o grupo com a nova miniatura
    setGroups(prev => prev.map(g => 
      g.id === groupId 
        ? { ...g, thumbnail: newThumbnail }
        : g
    ));
  };

  const value: GroupContextType = {
    groups,
    setGroups,
    joinGroup,
    leaveGroup,
    getGroupById,
    updateGroupCoverImage
  };

  return (
    <GroupContext.Provider value={value}>
      {children}
    </GroupContext.Provider>
  );
};

export const useGroups = (): GroupContextType => {
  const context = useContext(GroupContext);
  if (context === undefined) {
    throw new Error('useGroups must be used within a GroupProvider');
  }
  return context;
};

export type { Group };