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

const initialPosts: Post[] = [];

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