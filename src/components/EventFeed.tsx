
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Heart, MessageCircle, Users, Send } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CreatePost } from '@/components/CreatePost';
import { Post } from '@/contexts/PostContext';

interface EventPost {
  id: string;
  user_id: string;
  event_id: string;
  content: string;
  image_url?: string;
  created_at: string;
  likes_count: number;
  comments_count: number;
  profiles?: {
    display_name: string | null;
    avatar_url: string | null;
  } | null;
}

interface EventComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: {
    display_name: string | null;
    avatar_url: string | null;
  } | null;
}

interface EventFeedProps {
  eventId: string;
  isRegistered: boolean;
}

export function EventFeed({ eventId, isRegistered }: EventFeedProps) {
  const { user } = useAuth();
  const [posts, setPosts] = useState<EventPost[]>([]);
  const [comments, setComments] = useState<{ [key: string]: EventComment[] }>({});
  const [showComments, setShowComments] = useState<{ [key: string]: boolean }>({});
  const [newComment, setNewComment] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  // Fetch event posts
  const fetchPosts = async () => {
    try {
      const { data: postsData, error } = await supabase
        .from('event_posts')
        .select('*')
        .eq('event_id', eventId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch profiles for post authors separately to avoid FK relationship typing issues
      const userIds = Array.from(new Set((postsData || []).map((p: any) => p.user_id).filter(Boolean)));
      let profilesByUser: Record<string, { display_name: string | null; avatar_url: string | null }> = {};
      if (userIds.length > 0) {
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('user_id, display_name, avatar_url')
          .in('user_id', userIds as string[]);
        profilesByUser = Object.fromEntries(
          (profilesData || []).map((pr: any) => [pr.user_id, { display_name: pr.display_name, avatar_url: pr.avatar_url }])
        );
      }

      const postsWithProfiles = (postsData || []).map((p: any) => ({
        ...p,
        profiles: profilesByUser[p.user_id] || null,
      }));
      setPosts(postsWithProfiles);

    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  // Fetch comments for a post
  const fetchComments = async (postId: string) => {
    try {
      const { data: commentsData, error } = await supabase
        .from('event_post_comments')
        .select('*')
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const cUserIds = Array.from(new Set((commentsData || []).map((c: any) => c.user_id).filter(Boolean)));
      let cProfilesByUser: Record<string, { display_name: string | null; avatar_url: string | null }> = {};
      if (cUserIds.length > 0) {
        const { data: cProfilesData } = await supabase
          .from('profiles')
          .select('user_id, display_name, avatar_url')
          .in('user_id', cUserIds as string[]);
        cProfilesByUser = Object.fromEntries(
          (cProfilesData || []).map((pr: any) => [pr.user_id, { display_name: pr.display_name, avatar_url: pr.avatar_url }])
        );
      }

      const commentsWithProfiles = (commentsData || []).map((c: any) => ({
        ...c,
        profiles: cProfilesByUser[c.user_id] || null,
      }));
      setComments(prev => ({ ...prev, [postId]: commentsWithProfiles }));
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  // Handle post creation from CreatePost component
  const handlePostCreated = async (newPost: Post) => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Extrair o texto e imagem do post
      const contentText = newPost.content.text;
      const imageUrl = newPost.content.image || (newPost as any).imageUrl;
      
      console.log('Creating post with image:', imageUrl); // Debug log
      
      const { error } = await supabase
        .from('event_posts')
        .insert({
          user_id: user.id,
          event_id: eventId,
          content: contentText,
          image_url: imageUrl || null
        });

      if (error) throw error;

      toast.success('Post criado com sucesso!');
      fetchPosts();
    } catch (error) {
      console.error('Error creating post:', error);
      toast.error('Erro ao criar post');
    } finally {
      setLoading(false);
    }
  };

  // Toggle like on post
  const toggleLike = async (postId: string, isLiked: boolean) => {
    if (!user) return;

    try {
      if (isLiked) {
        await supabase
          .from('event_post_likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);
      } else {
        await supabase
          .from('event_post_likes')
          .insert({
            post_id: postId,
            user_id: user.id
          });
      }
      fetchPosts();
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  // Toggle comments visibility
  const toggleComments = (postId: string) => {
    if (!showComments[postId]) {
      fetchComments(postId);
    }
    setShowComments(prev => ({ ...prev, [postId]: !prev[postId] }));
  };

  // Add comment
  const addComment = async (postId: string) => {
    if (!user || !newComment[postId]?.trim()) return;

    try {
      const { error } = await supabase
        .from('event_post_comments')
        .insert({
          post_id: postId,
          user_id: user.id,
          content: newComment[postId].trim()
        });

      if (error) throw error;

      setNewComment(prev => ({ ...prev, [postId]: '' }));
      fetchComments(postId);
      fetchPosts(); // Refresh to update comments count
      toast.success('Comentário adicionado!');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Erro ao adicionar comentário');
    }
  };

  useEffect(() => {
    if (isRegistered) {
      fetchPosts();
    }
  }, [eventId, isRegistered]);

  if (!isRegistered) {
    return (
      <Card className="bg-gaming-surface border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Feed do Evento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Inscreva-se para participar</h3>
            <p className="text-muted-foreground">
              Apenas participantes inscritos podem ver e participar das conversas do evento.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-gaming-surface border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Feed do Evento
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Create Post Component */}
          <CreatePost 
            onPostCreated={handlePostCreated} 
            groupName="Feed do Evento"
            eventId={eventId}
          />

          {/* Posts List */}
          <div className="space-y-4">
            {posts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Seja o primeiro a compartilhar algo sobre este evento!</p>
              </div>
            ) : (
              posts.map((post) => (
                <Card key={post.id} className="bg-card border-border/30">
                  <CardContent className="p-4">
                    {/* Post Header */}
                    <div className="flex items-start gap-3 mb-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={post.profiles?.avatar_url || undefined} />
                        <AvatarFallback>
                          {post.profiles?.display_name?.charAt(0).toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            {post.profiles?.display_name || 'Usuário'}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(post.created_at), {
                              addSuffix: true,
                              locale: ptBR
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Post Content */}
                    <p className="text-sm mb-3 leading-relaxed">{post.content}</p>

                    {/* Post Image */}
                    {post.image_url && (
                      <div className="mb-3">
                        <img
                          src={post.image_url}
                          alt="Post image"
                          className="w-full max-h-96 object-cover rounded-lg border border-border/50"
                        />
                      </div>
                    )}

                    {/* Post Actions */}
                    <div className="flex items-center gap-4 pt-2 border-t border-border/30">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-muted-foreground hover:text-primary"
                        onClick={() => toggleLike(post.id, false)}
                      >
                        <Heart className="h-4 w-4 mr-1" />
                        {post.likes_count || 0}
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-muted-foreground hover:text-primary"
                        onClick={() => toggleComments(post.id)}
                      >
                        <MessageCircle className="h-4 w-4 mr-1" />
                        {post.comments_count || 0}
                      </Button>
                    </div>

                    {/* Comments Section */}
                    {showComments[post.id] && (
                      <div className="mt-4 pt-4 border-t border-border/30 space-y-3">
                        {/* Comment Input */}
                        <div className="flex gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user?.user_metadata?.avatar_url} />
                            <AvatarFallback className="text-xs">
                              {user?.user_metadata?.display_name?.charAt(0).toUpperCase() || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 flex gap-2">
                            <Textarea
                              placeholder="Escreva um comentário..."
                              value={newComment[post.id] || ''}
                              onChange={(e) => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))}
                              className="min-h-[80px] resize-none"
                            />
                            <Button
                              size="sm"
                              onClick={() => addComment(post.id)}
                              disabled={!newComment[post.id]?.trim()}
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Comments List */}
                        {comments[post.id]?.map((comment) => (
                          <div key={comment.id} className="flex gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={comment.profiles?.avatar_url || undefined} />
                              <AvatarFallback className="text-xs">
                                {comment.profiles?.display_name?.charAt(0).toUpperCase() || 'U'}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="bg-muted rounded-lg p-3">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm font-semibold">
                                    {comment.profiles?.display_name || 'Usuário'}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {formatDistanceToNow(new Date(comment.created_at), {
                                      addSuffix: true,
                                      locale: ptBR
                                    })}
                                  </span>
                                </div>
                                <p className="text-sm">{comment.content}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
