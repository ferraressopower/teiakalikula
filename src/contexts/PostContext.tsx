import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useGameActions } from "@/hooks/useGameActions";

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
      image?: string;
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
  groupId?: number | null;
  featured?: boolean;
  isPinned?: boolean;
}

interface DbPost {
  id: string;
  user_id: string;
  content_text: string;
  content_type: string;
  content_image?: string;
  content_video?: string;
  content_poll?: any;
  content_link?: any;
  created_at: string;
  updated_at: string;
  group_id?: number;
  is_featured: boolean;
  is_pinned: boolean;
  profiles: {
    display_name: string;
    avatar_url?: string;
  };
  likes: number;
  comments: number;
  shares: number;
}

interface PostContextType {
  posts: Post[];
  addPost: (post: Post) => void;
  getPostsByGroup: (groupId: number | null) => Post[];
  getAllPosts: () => Post[];
  loading: boolean;
}

const PostContext = createContext<PostContextType | undefined>(undefined);

export const PostProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const actions = useGameActions();

  // Converter post do banco para o formato da aplicação
  const convertDbPostToPost = (dbPost: DbPost): Post => {
    const timeAgo = formatTimestamp(dbPost.created_at);
    
    return {
      id: dbPost.id,
      authorUserId: dbPost.user_id,
      author: {
        name: dbPost.profiles?.display_name || 'Usuário',
        avatar: dbPost.profiles?.avatar_url || dbPost.profiles?.display_name?.slice(0, 2).toUpperCase() || 'U',
        level: 1, // TODO: Buscar level real do usuário
        badge: undefined
      },
      content: {
        text: dbPost.content_text,
        type: dbPost.content_type as "text" | "video" | "poll" | "link",
        image: dbPost.content_image,
        video: dbPost.content_video,
        poll: dbPost.content_poll,
        link: dbPost.content_link
      },
      engagement: {
        likes: dbPost.likes || 0,
        comments: dbPost.comments || 0,
        shares: dbPost.shares || 0,
        isLiked: false, // TODO: Verificar se o usuário curtiu
        isBookmarked: false // TODO: Verificar se o usuário salvou
      },
      timestamp: timeAgo,
      group: dbPost.group_id ? `Grupo ${dbPost.group_id}` : "Feed Geral",
      groupId: dbPost.group_id,
      featured: dbPost.is_featured,
      isPinned: dbPost.is_pinned
    };
  };

  // Formatar timestamp
  const formatTimestamp = (timestamp: string): string => {
    const now = new Date();
    const postDate = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "agora";
    if (diffInMinutes < 60) return `${diffInMinutes}min`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h`;
    return `${Math.floor(diffInMinutes / 1440)}d`;
  };

  // Buscar posts do Supabase
  const fetchPosts = async () => {
    try {
      console.log('[DEBUG] Iniciando fetchPosts...');
      
      // Buscar posts primeiro
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (postsError) {
        console.error('Supabase posts error:', postsError);
        throw postsError;
      }

      console.log('[DEBUG] Posts obtidos do banco:', postsData?.length || 0);

      if (!postsData || postsData.length === 0) {
        console.log('[DEBUG] Nenhum post encontrado, definindo lista vazia');
        setPosts([]);
        return;
      }

      // Buscar perfis únicos dos posts
      const userIds = [...new Set(postsData.map(post => post.user_id))];
      console.log('[DEBUG] User IDs únicos:', userIds.length);
      
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

      if (profilesError) {
        console.error('Supabase profiles error:', profilesError);
        // Continuar mesmo se não conseguir buscar perfis
      }

      console.log('[DEBUG] Perfis obtidos:', profilesData?.length || 0);

      // Criar mapa de perfis para lookup rápido
      const profilesMap = new Map();
      profilesData?.forEach(profile => {
        profilesMap.set(profile.user_id, profile);
      });
      
      const convertedPosts = postsData.map((dbPost: any) => {
        const profile = profilesMap.get(dbPost.user_id);
        return convertDbPostToPost({
          ...dbPost,
          profiles: profile || { display_name: 'Usuário', avatar_url: null },
          likes: dbPost.likes_count || 0,
          comments: dbPost.comments_count || 0,
          shares: dbPost.shares_count || 0,
        });
      });
      
      console.log('[DEBUG] Posts convertidos:', convertedPosts.length);
      console.log('[DEBUG] IDs dos posts:', convertedPosts.map(p => p.id));
      
      // Usar Set para garantir que não há posts duplicados por ID
      const existingIds = new Set();
      const uniquePosts = convertedPosts.filter(post => {
        if (existingIds.has(post.id)) {
          console.log('[DEBUG] Post duplicado removido:', post.id);
          return false;
        }
        existingIds.add(post.id);
        return true;
      });
      
      console.log('[DEBUG] Posts únicos finais:', uniquePosts.length);
      setPosts(uniquePosts);
    } catch (error) {
      console.error('Erro ao buscar posts:', error);
      toast.error('Erro ao carregar posts');
    } finally {
      setLoading(false);
    }
  };

  // Adicionar novo post
  const addPost = async (newPost: Post) => {
    if (!user) {
      toast.error('Você precisa estar logado para criar um post');
      return;
    }

    try {
      const postData = {
        user_id: user.id,
        content_text: newPost.content.text,
        content_type: newPost.content.type,
        content_image: newPost.content.image,
        content_video: newPost.content.video,
        content_poll: newPost.content.poll,
        content_link: newPost.content.link,
        group_id: newPost.groupId,
        is_featured: newPost.featured || false,
        is_pinned: newPost.isPinned || false
      };

      const { data, error } = await supabase
        .from('posts')
        .insert([postData])
        .select()
        .single();

      if (error) throw error;

      // Criar atividade (async, não bloquear)
      (async () => {
        try {
          await supabase.rpc('create_activity', {
            p_user_id: user.id,
            p_activity_type: 'post',
            p_action_text: newPost.groupId 
              ? `publicou no grupo ${newPost.group}`
              : 'publicou no feed',
            p_target_text: newPost.content.text.length > 50 
              ? `${newPost.content.text.substring(0, 50)}...`
              : newPost.content.text,
            p_target_id: data.id,
            p_target_type: 'post'
          });
        } catch (error) {
          console.error('Error creating activity:', error);
        }
      })();

      // Track gamification (async, não bloquear)
      (async () => {
        try {
          await actions.actions.createPost({
            content_type: newPost.content.type,
            has_image: !!newPost.content.image,
            has_video: !!newPost.content.video,
            group_id: newPost.groupId
          });
        } catch (error) {
          console.error('Error tracking gamification:', error);
        }
      })();

      toast.success('Post criado com sucesso!');
      // NÃO adicionar localmente - deixar o real-time detectar
    } catch (error) {
      console.error('Erro ao criar post:', error);
      toast.error('Erro ao criar post');
    }
  };

  // Configurar listener em tempo real e buscar posts iniciais
  useEffect(() => {
    console.log('[DEBUG] useEffect executado, user:', !!user);
    
    if (!user) return;

    console.log('[DEBUG] Configurando real-time e fazendo fetch inicial...');
    fetchPosts();

    // Usar um debounce para evitar múltiplas chamadas de fetchPosts
    let timeoutId: NodeJS.Timeout;
    
    // Configurar listener para atualizações em tempo real
    const channel = supabase
      .channel('posts_realtime_channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'posts'
        },
        (payload) => {
          console.log('[DEBUG] Real-time update detectado:', payload.eventType, (payload.new as any)?.id);
          
          // Debounce para evitar múltiplas chamadas rapidamente
          clearTimeout(timeoutId);
          timeoutId = setTimeout(() => {
            console.log('[DEBUG] Executando fetchPosts após debounce');
            fetchPosts();
          }, 100);
        }
      )
      .subscribe((status) => {
        console.log('[DEBUG] Real-time subscription status:', status);
      });

    return () => {
      console.log('[DEBUG] Limpando subscription real-time');
      clearTimeout(timeoutId);
      supabase.removeChannel(channel);
    };
  }, [user]);

  const getPostsByGroup = (groupId: number | null): Post[] => {
    return posts.filter(post => post.groupId === groupId);
  };

  const getAllPosts = (): Post[] => {
    return posts;
  };

  const value: PostContextType = {
    posts,
    addPost,
    getPostsByGroup,
    getAllPosts,
    loading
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