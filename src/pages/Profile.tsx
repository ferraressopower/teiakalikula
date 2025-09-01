
import { useState, useEffect } from "react";
import { Edit, MapPin, Calendar, Users, FileText, Trophy, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { useUserProfileContext } from "@/contexts/UserProfileContext";
import { usePosts } from "@/hooks/usePosts";
import { useRealAchievements } from "@/hooks/useRealAchievements";
import { EditProfileModal } from "@/components/modals/EditProfileModal";
import { supabase } from "@/integrations/supabase/client";
import { useParams } from "react-router-dom";

export default function Profile() {
  const { userId } = useParams();
  const { user } = useAuth();
  const { userProfile, getUserAvatar, getDisplayName, isAvatarImage } = useUserProfileContext();
  const { posts } = usePosts();
  const { achievements } = useRealAchievements();
  const [activeTab, setActiveTab] = useState("posts");
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [userGroups, setUserGroups] = useState<any[]>([]);
  const [profileUser, setProfileUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Determine if we're viewing own profile or someone else's
  const isOwnProfile = !userId || userId === user?.id;
  const targetUserId = isOwnProfile ? user?.id : userId;

  // Fetch profile user data if viewing someone else's profile
  useEffect(() => {
    const fetchProfileUser = async () => {
      if (isOwnProfile || !userId) return;
      
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .single();
          
        if (!error && data) {
          setProfileUser(data);
        }
      } catch (error) {
        console.error('Error fetching profile user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileUser();
  }, [userId, isOwnProfile]);

  // Fetch user's posts from Supabase
  useEffect(() => {
    const fetchUserPosts = async () => {
      if (!targetUserId) return;
      
      try {
        const { data: userPostsData, error } = await supabase
          .from('posts')
          .select('*')
          .eq('user_id', targetUserId)
          .order('created_at', { ascending: false });

        if (!error && userPostsData) {
          setUserPosts(userPostsData);
        }
      } catch (error) {
        console.error('Error fetching user posts:', error);
      }
    };

    fetchUserPosts();
  }, [targetUserId]);

  // Fetch user's groups
  useEffect(() => {
    const fetchUserGroups = async () => {
      if (!targetUserId) return;
      
      try {
        const { data: groupMembers, error } = await supabase
          .from('group_members')
          .select(`
            groups (
              id,
              name,
              description,
              icon
            ),
            role
          `)
          .eq('user_id', targetUserId);

        if (!error && groupMembers) {
          setUserGroups(groupMembers);
        }
      } catch (error) {
        console.error('Error fetching user groups:', error);
      }
    };

    fetchUserGroups();
  }, [targetUserId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Hoje';
    if (diffInDays === 1) return 'Ontem';
    if (diffInDays < 7) return `${diffInDays} dias atrás`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} semanas atrás`;
    return `${Math.floor(diffInDays / 30)} meses atrás`;
  };

  const unlockedAchievements = achievements ? achievements.filter(achievement => achievement.unlocked) : [];

  // Get display data for the profile being viewed
  const displayProfile = isOwnProfile ? userProfile : profileUser;
  const displayName = isOwnProfile ? getDisplayName() : (displayProfile?.display_name || 'Usuário');
  const displayAvatar = isOwnProfile ? getUserAvatar() : (displayProfile?.avatar_url || displayProfile?.display_name?.charAt(0).toUpperCase() || 'U');
  const isDisplayAvatarImage = isOwnProfile ? isAvatarImage() : !!displayProfile?.avatar_url;
  const displayBio = displayProfile?.bio;
  const displayCoverImage = displayProfile?.cover_image;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 lg:ml-64">
            <div className="container mx-auto px-4 py-6 max-w-4xl">
              <div className="text-center">Carregando perfil...</div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 lg:ml-64">
          <div className="container mx-auto px-4 py-6 max-w-4xl">
            {/* Profile Header with Cover Image */}
            <Card className="mb-6 overflow-hidden">
              {/* Cover Image */}
              <div className="relative h-48 bg-gradient-to-r from-primary/20 to-secondary/20">
                {displayCoverImage ? (
                  <img 
                    src={displayCoverImage} 
                    alt="Capa do perfil" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Camera className="h-12 w-12 text-muted-foreground/50" />
                  </div>
                )}
              </div>
              
              <CardContent className="p-6 -mt-12 relative">
                <div className="flex flex-col md:flex-row items-start md:items-end gap-6">
                  <Avatar className="h-24 w-24 border-4 border-background">
                    {isDisplayAvatarImage ? (
                      <AvatarImage src={displayAvatar} alt="Profile" />
                    ) : null}
                    <AvatarFallback className="bg-gradient-primary text-primary-foreground text-2xl font-medium">
                      {displayAvatar}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 space-y-3 md:mt-0 mt-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <h1 className="text-2xl font-bold text-foreground">{displayName}</h1>
                        {isOwnProfile && <p className="text-muted-foreground">{user?.email}</p>}
                      </div>
                      {isOwnProfile && (
                        <EditProfileModal>
                          <Button className="self-start sm:self-auto">
                            <Edit className="mr-2 h-4 w-4" />
                            Editar Perfil
                          </Button>
                        </EditProfileModal>
                      )}
                    </div>
                    
                    {/* Bio */}
                    <div className="text-foreground">
                      {displayBio ? (
                        <p className="leading-relaxed">{displayBio}</p>
                      ) : (
                        <p className="text-muted-foreground italic">
                          {isOwnProfile 
                            ? "Você ainda não escreveu uma bio. Clique em 'Editar Perfil' para adicionar uma." 
                            : "Este usuário ainda não escreveu uma bio."
                          }
                        </p>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      {displayProfile?.created_at && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Entrou em {formatDate(displayProfile.created_at)}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-6 text-sm">
                      <div className="flex items-center gap-1">
                        <FileText className="h-4 w-4" />
                        <span className="font-medium">{userPosts?.length || 0}</span> Posts
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span className="font-medium">{userGroups?.length || 0}</span> Grupos
                      </div>
                      <div className="flex items-center gap-1">
                        <Trophy className="h-4 w-4" />
                        <span className="font-medium">{unlockedAchievements?.length || 0}</span> Conquistas
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Profile Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:grid-cols-3">
                <TabsTrigger value="posts">Posts Recentes</TabsTrigger>
                <TabsTrigger value="groups">Grupos</TabsTrigger>
                <TabsTrigger value="achievements">Conquistas</TabsTrigger>
              </TabsList>
              
              <TabsContent value="posts" className="mt-6">
                <div className="space-y-4">
                  {userPosts && userPosts.length > 0 ? (
                    userPosts.map((post) => (
                      <Card key={post.id} className="hover:bg-gaming-surface/50 transition-colors cursor-pointer">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div>
                               <h3 className="font-medium text-foreground mb-1">
                                 {post.content_text && post.content_text.length > 100 
                                   ? post.content_text.substring(0, 100) + '...'
                                   : post.content_text || 'Sem conteúdo'
                                 }
                               </h3>
                              <p className="text-sm text-muted-foreground">{getTimeAgo(post.created_at)}</p>
                              {post.group_name && (
                                <p className="text-xs text-muted-foreground">Postado em: {post.group_name}</p>
                              )}
                            </div>
                            <Badge variant="secondary">{post.likes_count || 0} likes</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                         <p className="text-muted-foreground">
                           {isOwnProfile ? "Você ainda não publicou nenhum post." : "Este usuário ainda não publicou nenhum post."}
                         </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="groups" className="mt-6">
                <div className="grid gap-4 md:grid-cols-2">
                  {userGroups && userGroups.length > 0 ? (
                    userGroups.map((groupMember) => (
                      <Card key={groupMember.groups.id} className="hover:bg-gaming-surface/50 transition-colors cursor-pointer">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-medium text-foreground">{groupMember.groups.name}</h3>
                            <Badge variant={groupMember.role === "moderator" ? "default" : "secondary"}>
                              {groupMember.role === "moderator" ? "Moderador" : "Membro"}
                            </Badge>
                          </div>
                          {groupMember.groups.description && (
                            <p className="text-sm text-muted-foreground">
                              {groupMember.groups.description}
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card className="md:col-span-2">
                      <CardContent className="p-8 text-center">
                        <Users className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-muted-foreground">
                          {isOwnProfile ? "Você ainda não participa de nenhum grupo." : "Este usuário ainda não participa de nenhum grupo."}
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="achievements" className="mt-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {unlockedAchievements && unlockedAchievements.length > 0 ? (
                    unlockedAchievements.map((achievement) => (
                      <Card key={achievement.id} className="text-center">
                        <CardContent className="p-4">
                          <div className="h-12 w-12 rounded-full bg-gradient-primary mx-auto mb-3 flex items-center justify-center">
                            <Trophy className="h-6 w-6 text-primary-foreground" />
                          </div>
                          <h3 className="font-medium text-foreground mb-1">{achievement.name}</h3>
                          <p className="text-sm text-muted-foreground">{achievement.description}</p>
                          <Badge variant="secondary" className="mt-2">{achievement.points} pontos</Badge>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card className="sm:col-span-2 lg:col-span-3">
                      <CardContent className="p-8 text-center">
                        <Trophy className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                         <p className="text-muted-foreground">
                           {isOwnProfile ? "Você ainda não desbloqueou nenhuma conquista." : "Este usuário ainda não desbloqueou nenhuma conquista."}
                         </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
