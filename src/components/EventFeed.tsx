
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageCircle, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { CreatePost } from '@/components/CreatePost';
import { PostCard } from '@/components/PostCard';
import { Post } from '@/contexts/PostContext';
import { usePosts } from '@/hooks/usePosts';

interface EventFeedProps {
  eventId: string;
  isRegistered: boolean;
}

export function EventFeed({ eventId, isRegistered }: EventFeedProps) {
  const { user } = useAuth();
  const { posts: allPosts, createPost, loading } = usePosts();
  const [eventPosts, setEventPosts] = useState<Post[]>([]);

  // Filter posts by event ID
  useEffect(() => {
    const filtered = allPosts.filter(post => post.groupId === eventId);
    setEventPosts(filtered);
  }, [allPosts, eventId]);

  // Handle post creation for events
  const handlePostCreated = async (newPost: Post) => {
    if (!user) return;

    try {
      // Create post with event_id as groupId
      await createPost({
        content: newPost.content,
        group: 'Feed do Evento',
        groupId: eventId, // Use eventId as groupId to link to event
        featured: false,
        isPinned: false,
      });
    } catch (error) {
      console.error('Error creating event post:', error);
    }
  };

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
          {/* Create Post Component - reusing the same component from main feed */}
          <CreatePost 
            onPostCreated={handlePostCreated} 
            groupName="Feed do Evento"
            isInGroup={true}
          />

          {/* Posts List - using the same PostCard component */}
          <div className="space-y-4">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : eventPosts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Seja o primeiro a compartilhar algo sobre este evento!</p>
              </div>
            ) : (
              eventPosts.map((post) => (
                <PostCard 
                  key={post.id} 
                  {...post}
                />
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
