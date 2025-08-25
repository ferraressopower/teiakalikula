import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Post {
  id?: string;
  authorUserId?: string;
  author: {
    name: string;
    avatar: string;
    level: number;
    badge?: string;
  };
  content: {
    text: string;
    type: "text" | "video" | "poll" | "link";
    image?: string;
    video?: string;
    videoUrl?: string;
    embedUrl?: string;
    poll?: {
      options: { text: string; votes: number }[];
      multipleChoice: boolean;
      totalVotes: number;
    };
    link?: {
      url: string;
      title: string;
      description: string;
    };
  };
  engagement: {
    likes: number;
    comments: number;
    shares: number;
    isLiked: boolean;
    isBookmarked: boolean;
  };
  timestamp: string;
  group: string;
  groupId?: string | null;
  featured?: boolean;
  isPinned?: boolean;
  pinnedAt?: string;
}

interface PostContextType {
  posts: Post[];
  addPost: (post: Post) => void;
  getPostsByGroup: (groupId: string | null) => Post[];
  getAllPosts: () => Post[];
}

const PostContext = createContext<PostContextType | undefined>(undefined);

const initialPosts: Post[] = [
  {
    id: "1",
    author: {
      name: "Ana Silva",
      avatar: "AS",
      level: 22,
      badge: "VIP"
    },
    content: {
      text: "🚀 Acabei de lançar meu primeiro projeto Web3! Depois de meses de desenvolvimento, finalmente consegui criar uma DApp que conecta gamers e permite trocas de itens entre diferentes jogos. O que vocês acham da ideia?",
      type: "text" as const,
      image: "https://images.unsplash.com/photo-1640161704729-cbe966a08476?w=600&h=400&fit=crop&crop=center"
    },
    engagement: {
      likes: 89,
      comments: 23,
      shares: 12,
      isLiked: true,
      isBookmarked: false
    },
    timestamp: "2h",
    group: "🚀 Web3 Brasil",
    groupId: "1",
    featured: true
  },
  {
    id: "2",
    author: {
      name: "Carlos Mendes",
      avatar: "CM",
      level: 15,
      badge: "Moderador"
    },
    content: {
      text: "Tutorial: Como usar React 18 com Suspense para melhorar a performance da sua aplicação. Quem quiser o código completo, deixo aqui nos comentários! 👇",
      type: "text" as const
    },
    engagement: {
      likes: 156,
      comments: 45,
      shares: 28,
      isLiked: false,
      isBookmarked: true
    },
    timestamp: "4h",
    group: "💻 Desenvolvedores",
    groupId: "3"
  },
  {
    id: "3",
    author: {
      name: "Lisa Wang",
      avatar: "LW",
      level: 18,
      badge: "Premium"
    },
    content: {
      text: "Alguém mais está animado com o novo update do Figma? As funcionalidades de AI estão incríveis! 🎨✨",
      type: "text" as const,
      image: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=600&h=400&fit=crop&crop=center"
    },
    engagement: {
      likes: 67,
      comments: 18,
      shares: 8,
      isLiked: false,
      isBookmarked: false
    },
    timestamp: "6h",
    group: "🎨 Design Premium",
    groupId: "4"
  },
  {
    id: "4",
    author: {
      name: "Mike Torres",
      avatar: "MT",
      level: 8
    },
    content: {
      text: "Pessoal, criei um bot no Discord que monitora preços de crypto e manda alertas automáticos. Quem tiver interesse, posso compartilhar o código!",
      type: "text" as const
    },
    engagement: {
      likes: 234,
      comments: 67,
      shares: 45,
      isLiked: true,
      isBookmarked: true
    },
    timestamp: "8h",
    group: "Feed Geral",
    groupId: null
  }
];

export const PostProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [posts, setPosts] = useState<Post[]>(initialPosts);

  const addPost = (newPost: Post) => {
    const postWithId = {
      ...newPost,
      id: Date.now().toString() + Math.random().toString(36)
    };
    setPosts(prev => [postWithId, ...prev]);
  };

  const getPostsByGroup = (groupId: string | null): Post[] => {
    return posts.filter(post => post.groupId === groupId);
  };

  const getAllPosts = (): Post[] => {
    return posts;
  };

  const value: PostContextType = {
    posts,
    addPost,
    getPostsByGroup,
    getAllPosts
  };

  return (
    <PostContext.Provider value={value}>
      {children}
    </PostContext.Provider>
  );
};

export const usePosts = (): PostContextType => {
  const context = useContext(PostContext);
  if (context === undefined) {
    throw new Error('usePosts must be used within a PostProvider');
  }
  return context;
};