import { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { useGroups } from "@/contexts/GroupContext";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { useFavorites } from "@/hooks/useFavorites";
import { usePosts } from "@/hooks/usePosts";
import { useGroupMembersProfiles } from "@/hooks/useGroupMembersProfiles";
import { useEvents } from "@/hooks/useEvents";
import { useGroupFiles } from "@/hooks/useGroupFiles";
import { usePostPin } from "@/hooks/usePostPin";
import { PostCard } from "@/components/PostCard";
import { CreatePost } from "@/components/CreatePost";
import { Header } from "@/components/Header";
import { GroupThumbnail } from "@/components/GroupThumbnail";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { GroupMembersAvatars } from "@/components/GroupMembersAvatars";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageUploadModal } from "@/components/modals/ImageUploadModal";
import { VideoUploadModal } from "@/components/modals/VideoUploadModal";
import { PollModal } from "@/components/modals/PollModal";
import { PostEditorModal } from "@/components/modals/PostEditorModal";
import { FileUploadModal } from "@/components/modals/FileUploadModal";
import { GroupSettingsModal } from "@/components/modals/GroupSettingsModal";
import { EditGroupModal } from "@/components/modals/EditGroupModal";
import { Users, Settings, Star, Plus, Image as ImageIcon, Video, BarChart3, Calendar, FileText, Pin, Upload, Heart, MessageCircle, Share2, Download, UserPlus, LogOut, Search, Check, X, Edit3, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
export default function GroupDetail() {
  const {
    id
  } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState("posts");
  const [newPost, setNewPost] = useState("");
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isPollModalOpen, setIsPollModalOpen] = useState(false);
  const [isPostEditorOpen, setIsPostEditorOpen] = useState(false);
  const [isFileUploadOpen, setIsFileUploadOpen] = useState(false);
  const [isGroupSettingsOpen, setIsGroupSettingsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [fileSearchTerm, setFileSearchTerm] = useState("");
  const {
    getGroupById,
    leaveGroup
  } = useGroups();
  const {
    permissions
  } = useUserPermissions();
  const {
    toggleFavorite,
    isFavorite
  } = useFavorites();
  const {
    getPostsByGroup,
    createPost
  } = usePosts();

  // Memoizar dados do grupo para evitar re-renders desnecessários
  const groupId = id || "1";

  // Real data hooks
  const {
    events,
    loading: eventsLoading
  } = useEvents();
  const {
    files,
    loading: filesLoading,
    uploadFile,
    deleteFile,
    downloadFile
  } = useGroupFiles(groupId);
  const {
    togglePinPost
  } = usePostPin();

  // Usar o hook para buscar membros do grupo
  const {
    members: groupMembers,
    loading: membersLoading
  } = useGroupMembersProfiles(groupId);

  // Memoizar dados do grupo para evitar re-renders desnecessários
  const currentGroup = useMemo(() => getGroupById(groupId), [getGroupById, groupId]);

  // Estado local do grupo que só atualiza quando necessário
  const [groupData, setGroupData] = useState<any>(null);

  // Atualizar groupData apenas quando currentGroup muda significativamente
  useEffect(() => {
    if (currentGroup && (!groupData || currentGroup.id !== groupData.id || currentGroup.name !== groupData.name)) {
      setGroupData(currentGroup);
    }
  }, [currentGroup, groupData]);
  const displayGroup = groupData || currentGroup;

  // Memoizar posts para evitar recálculos desnecessários
  const allGroupPosts = useMemo(() => getPostsByGroup(groupId), [getPostsByGroup, groupId]);
  const {
    pinnedPosts,
    regularPosts,
    groupPosts
  } = useMemo(() => {
    const pinned = allGroupPosts.filter(post => post.isPinned).sort((a, b) => {
      const aTime = a.pinnedAt ? new Date(a.pinnedAt).getTime() : 0;
      const bTime = b.pinnedAt ? new Date(b.pinnedAt).getTime() : 0;
      return bTime - aTime;
    });
    const regular = allGroupPosts.filter(post => !post.isPinned);
    const combined = [...pinned, ...regular];
    return {
      pinnedPosts: pinned,
      regularPosts: regular,
      groupPosts: combined
    };
  }, [allGroupPosts]);

  // Verificar se o grupo existe e se o usuário é membro
  if (!displayGroup) {
    navigate('/groups');
    return null;
  }
  if (!displayGroup.isJoined) {
    navigate('/groups');
    return null;
  }

  // Memoizar handlers para evitar re-criação desnecessária
  const handleLeaveGroup = useCallback(() => {
    leaveGroup(groupId);
    toast({
      title: "Espaço abandonado",
      description: `Você saiu do espaço ${displayGroup.name}. Agora você pode entrar novamente na página de espaços.`
    });
    setTimeout(() => {
      navigate('/groups');
    }, 2000);
  }, [leaveGroup, groupId, displayGroup.name, navigate]);
  const handleFavoriteToggle = useCallback(() => {
    const groupIdNum = parseInt(groupId);
    toggleFavorite(groupIdNum);
    const isFav = isFavorite(groupIdNum);
    toast({
      title: isFav ? "Favorito adicionado" : "Favorito removido",
      description: isFav ? "Grupo adicionado aos favoritos!" : "Grupo removido dos favoritos"
    });
  }, [toggleFavorite, isFavorite, groupId]);
  const handleSettingsClick = useCallback(() => {
    if (!permissions.canModerateGroups && !displayGroup.isAdmin) {
      toast({
        title: "Acesso restrito",
        description: "Apenas administradores e moderadores podem acessar as configurações do grupo."
      });
      return;
    }
    setIsGroupSettingsOpen(true);
  }, [permissions.canModerateGroups, displayGroup.isAdmin]);
  const handleGroupSave = useCallback((updatedGroupData: any) => {
    setGroupData(prev => ({
      ...prev,
      ...updatedGroupData
    }));
    console.log('Salvando alterações do grupo:', updatedGroupData);
  }, []);

  const handleGroupUpdatedEdit = useCallback((updatedGroupData: any) => {
    setGroupData(prev => ({
      ...prev,
      ...updatedGroupData,
    }));
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    try {
      setDeleting(true);
      const { error } = await supabase
        .from('groups')
        .delete()
        .eq('id', displayGroup.id);
      if (error) throw error;
      toast({
        title: 'Espaço excluído',
        description: 'O espaço foi removido com sucesso.'
      });
      navigate('/groups');
    } catch (error) {
      console.error('Erro ao excluir espaço:', error);
      toast({
        title: 'Erro ao excluir',
        description: 'Verifique se você tem permissão de administrador.'
      });
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  }, [displayGroup.id, navigate]);
  const handleImageSubmit = (data: {
    text: string;
    image: File | null;
  }) => {
    console.log('Publicando post com imagem:', data);
  };
  const handleVideoSubmit = (data: {
    text: string;
    video?: File;
    videoUrl?: string;
    embedUrl?: string;
  }) => {
    console.log('Publicando post com vídeo:', data);
  };
  const handlePollSubmit = (data: {
    title: string;
    options: string[];
    multipleChoice: boolean;
  }) => {
    console.log('Criando enquete:', data);
  };
  const handlePostSubmit = (data: {
    title?: string;
    content: string;
    image?: File | null;
    video?: File | string;
    poll?: {
      title: string;
      options: string[];
      multipleChoice: boolean;
    };
    tags?: string[];
  }) => {
    console.log('Publicando post completo:', data);
  };
  const handlePinPost = useCallback(async (postId: string) => {
    await togglePinPost(postId);
  }, [togglePinPost]);
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };
  const handleFileUpload = useCallback(async (file: File) => {
    await uploadFile(file);
    setIsFileUploadOpen(false);
  }, [uploadFile]);
  const handleFileDownload = useCallback((fileUrl: string, fileName: string) => {
    downloadFile(fileUrl, fileName);
  }, [downloadFile]);
  const filteredFiles = useMemo(() => files.filter(file => file.file_name.toLowerCase().includes(fileSearchTerm.toLowerCase()) || file.file_type.toLowerCase().includes(fileSearchTerm.toLowerCase())), [files, fileSearchTerm]);
  const handlePostCreated = useCallback((newPost: any) => {
    createPost(newPost);
  }, [createPost]);
  const toggleSidebar = useCallback(() => {
    setSidebarOpen(!sidebarOpen);
  }, [sidebarOpen]);

  // Handle scroll to element from search results
  useEffect(() => {
    const scrollTo = searchParams.get('scrollTo');
    if (scrollTo) {
      const timer = setTimeout(() => {
        const element = document.getElementById(scrollTo);
        if (element) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
          element.classList.add('ring-2', 'ring-primary', 'ring-opacity-50');
          setTimeout(() => {
            element.classList.remove('ring-2', 'ring-primary', 'ring-opacity-50');
          }, 3000);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  // Memoizar o componente GroupContent para evitar re-renders
  const GroupContent = useMemo(() => <>
      {/* Group Header */}
      <div className="relative">
        <GroupThumbnail src={displayGroup.thumbnail} alt={displayGroup.name} groupName={displayGroup.name} category={displayGroup.category} className="w-full h-48 sm:h-64 rounded-xl transition-all duration-500" key={`${displayGroup.id}-${displayGroup.thumbnail}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-gaming-dark/80 to-transparent rounded-xl" />
        
        <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 text-white">
          <h1 className="text-2xl sm:text-4xl font-bold mb-2">{displayGroup.name}</h1>
          <div className="flex items-center space-x-2 sm:space-x-4 text-xs sm:text-sm">
            <span className="flex items-center space-x-1">
              <Users className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>{groupMembers.length} membros</span>
            </span>
            <Badge className="bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30 text-xs">
              {displayGroup.category}
            </Badge>
            {displayGroup.isPrivate && <Badge className="bg-gaming-neon-purple/20 text-gaming-neon-purple border-gaming-neon-purple/30 text-xs">
                Privado
              </Badge>}
          </div>
        </div>
        
        <div className="absolute top-4 sm:top-6 right-4 sm:right-6 flex space-x-2">
          {displayGroup.isJoined && <Button variant="leave" size="sm" onClick={handleLeaveGroup} className="backdrop-blur-sm text-xs sm:text-sm">
              <LogOut className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Sair do espaço</span>
              <span className="sm:hidden">Sair</span>
            </Button>}
          <Button size="icon" variant="ghost" className={`bg-black/20 text-white hover:bg-black/40 transition-all duration-300 ${isFavorite(parseInt(groupId)) ? 'text-yellow-400 hover:text-yellow-300' : 'hover:text-yellow-400'}`} onClick={handleFavoriteToggle}>
            <Star className={`h-3 w-3 sm:h-4 sm:w-4 transition-all duration-300 ${isFavorite(parseInt(groupId)) ? 'fill-current' : ''}`} />
          </Button>
          {permissions.isAdmin && (
            <>
              <Button
                size="icon"
                variant="ghost"
                className="bg-black/20 text-white hover:bg-black/40 hover:text-blue-400 transition-all duration-300"
                onClick={() => setIsEditOpen(true)}
                aria-label="Editar espaço"
              >
                <Edit3 className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="bg-black/20 text-red-400 hover:bg-black/40 hover:text-red-300 transition-all duration-300"
                onClick={() => setDeleteOpen(true)}
                aria-label="Excluir espaço"
              >
                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            </>
          )}
          <Button size="icon" variant="ghost" className={`bg-black/20 text-white hover:bg-black/40 transition-all duration-300 ${!permissions.canModerateGroups && !displayGroup.isAdmin ? 'opacity-50 cursor-not-allowed' : 'hover:text-blue-400'}`} onClick={handleSettingsClick}>
            <Settings className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
        </div>
      </div>
      
      {/* Group Description */}
      <Card className="bg-gaming-surface border-gaming-accent">
        <CardContent className="p-4 sm:p-6">
          <p className="text-muted-foreground leading-relaxed text-sm sm:text-base mb-4">
            {displayGroup.description}
          </p>
          
          {/* Group Members Section */}
          <div className="border-t border-gaming-accent/50 pt-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-white">
                Membros ({groupMembers.length})
              </h3>
            </div>
            {!membersLoading && groupMembers.length > 0 && <GroupMembersAvatars members={groupMembers} groupName={displayGroup.name} maxVisible={8} isMobile={isMobile} />}
            {!membersLoading && groupMembers.length === 0 && <p className="text-xs text-muted-foreground">
                Nenhum membro encontrado
              </p>}
            {membersLoading && <p className="text-xs text-muted-foreground">
                Carregando membros...
              </p>}
          </div>
        </CardContent>
      </Card>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-gaming-surface border border-gaming-accent overflow-x-auto text-xs sm:text-sm">
          <TabsTrigger value="posts" className="data-[state=active]:bg-gaming-neon-blue/20 data-[state=active]:text-gaming-neon-blue text-xs sm:text-sm">
            <span className="hidden sm:inline">📝 Posts</span>
            <span className="sm:hidden">Posts</span>
          </TabsTrigger>
          <TabsTrigger value="events" className="data-[state=active]:bg-gaming-neon-blue/20 data-[state=active]:text-gaming-neon-blue text-xs sm:text-sm">
            <span className="hidden sm:inline">📅 Eventos</span>
            <span className="sm:hidden">Eventos</span>
          </TabsTrigger>
          <TabsTrigger value="files" className="data-[state=active]:bg-gaming-neon-blue/20 data-[state=active]:text-gaming-neon-blue text-xs sm:text-sm">
            <span className="hidden sm:inline">📎 Arquivos</span>
            <span className="sm:hidden">Arquivos</span>
          </TabsTrigger>
          <TabsTrigger value="pinned" className="data-[state=active]:bg-gaming-neon-blue/20 data-[state=active]:text-gaming-neon-blue text-xs sm:text-sm">
            <span className="hidden sm:inline">📌 Fixados</span>
            <span className="sm:hidden">Fixados</span>
          </TabsTrigger>
        </TabsList>

        {/* Posts Tab */}
        <TabsContent value="posts" className="space-y-4 sm:space-y-6">
          {/* Create Post */}
          <CreatePost onPostCreated={handlePostCreated} groupId={displayGroup?.id?.toString()} groupName={displayGroup?.name} key={`create-post-${displayGroup?.id}`} // Preservar estado do input
        />

          {/* Posts Feed */}
          <div className="space-y-4">
            {groupPosts.length === 0 ? <Card className="bg-gaming-surface border-gaming-accent">
                <CardContent className="p-6 sm:p-8 text-center">
                  <p className="text-muted-foreground text-sm sm:text-base">
                    Ainda não há publicações neste grupo. 
                    <br />
                    Seja o primeiro a compartilhar algo!
                  </p>
                </CardContent>
              </Card> : groupPosts.map(post => <PostCard key={post.id} {...post} />)}
          </div>
        </TabsContent>

        {/* Events Tab */}
        <TabsContent value="events" className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-xl sm:text-2xl font-bold">Eventos do Grupo</h2>
            {permissions.canModerateGroups && <Button variant="gaming" size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Criar Evento
              </Button>}
          </div>
          
          <div className="space-y-4">
            {eventsLoading ? <Card className="bg-gaming-surface border-gaming-accent">
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground">Carregando eventos...</p>
                </CardContent>
              </Card> : events.length === 0 ? <Card className="bg-gaming-surface border-gaming-accent">
                <CardContent className="p-6 text-center">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Nenhum evento disponível</h3>
                  <p className="text-muted-foreground">Ainda não há eventos criados para este grupo.</p>
                </CardContent>
              </Card> : events.sort((a, b) => new Date(a.date_time).getTime() - new Date(b.date_time).getTime()).map(event => <Card key={event.id} className="bg-gaming-surface border-gaming-accent">
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                        <div className="flex-1 w-full">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg sm:text-xl font-semibold">{event.title}</h3>
                            {permissions.canModerateGroups && <div className="flex space-x-2">
                                <Button size="sm" variant="ghost" className="text-gaming-neon-blue hover:text-gaming-neon-blue hover:bg-gaming-neon-blue/10">
                                  <Edit3 className="h-4 w-4" />
                                </Button>
                                <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-400 hover:bg-red-400/10">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>}
                          </div>
                          <p className="text-muted-foreground mb-4 text-sm sm:text-base">{event.description}</p>
                          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 text-xs sm:text-sm text-muted-foreground">
                            <span className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>{new Date(event.date_time).toLocaleDateString('pt-BR')}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <UserPlus className="h-4 w-4" />
                              <span>{event.location}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>)}
          </div>
        </TabsContent>

        {/* Files Tab */}
        <TabsContent value="files" className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-xl sm:text-2xl font-bold">Arquivos Compartilhados</h2>
            {permissions.canModerateGroups && <Button variant="gaming" onClick={() => setIsFileUploadOpen(true)} size="sm">
                <Upload className="h-4 w-4 mr-2" />
                Upload Arquivo
              </Button>}
          </div>
          
          <Card className="bg-gaming-surface border-gaming-accent">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar por nome ou tipo de arquivo..." value={fileSearchTerm} onChange={e => setFileSearchTerm(e.target.value)} className="bg-gaming-dark border-gaming-accent text-white placeholder:text-muted-foreground pl-10" />
              </div>
            </CardContent>
          </Card>
          
          {filteredFiles.length === 0 && fileSearchTerm && <Card className="bg-gaming-surface border-gaming-accent">
              <CardContent className="p-6 sm:p-8 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Nenhum arquivo encontrado</h3>
                <p className="text-muted-foreground">Tente buscar por outro termo</p>
              </CardContent>
            </Card>}
          
          {filesLoading ? <Card className="bg-gaming-surface border-gaming-accent">
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground">Carregando arquivos...</p>
              </CardContent>
            </Card> : filteredFiles.length === 0 && !fileSearchTerm ? <Card className="bg-gaming-surface border-gaming-accent">
              <CardContent className="p-6 sm:p-8 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Nenhum arquivo compartilhado</h3>
                <p className="text-muted-foreground">
                  {permissions.canModerateGroups ? "Use o botão 'Upload Arquivo' para adicionar arquivos ao grupo" : "Administradores podem compartilhar arquivos neste grupo"}
                </p>
              </CardContent>
            </Card> : <div className="space-y-4">
              {filteredFiles.map(file => <Card key={file.id} className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="w-10 h-10 bg-gaming-neon-blue/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FileText className="h-5 w-5 text-gaming-neon-blue" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-medium truncate">{file.file_name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {formatFileSize(file.file_size)} • Por Admin • {new Date(file.created_at).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      </div>
                      <div className="flex space-x-2 flex-shrink-0">
                        <Button size="sm" variant="ghost" className="text-gaming-neon-blue hover:text-gaming-neon-blue hover:bg-gaming-neon-blue/10" onClick={() => handleFileDownload(file.file_url, file.file_name)}>
                          <Download className="h-4 w-4" />
                        </Button>
                        {permissions.canModerateGroups && <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-400 hover:bg-red-400/10" onClick={() => deleteFile(file.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>}
                      </div>
                    </div>
                  </CardContent>
                </Card>)}
            </div>}
        </TabsContent>

        {/* Pinned Tab */}
        <TabsContent value="pinned" className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-xl sm:text-2xl font-bold">Posts Fixados</h2>
            {permissions.canModerateGroups && <p className="text-xs sm:text-sm text-muted-foreground">
                Apenas administradores e moderadores podem fixar posts
              </p>}
          </div>
          
          {pinnedPosts.length === 0 ? <Card className="bg-gaming-surface border-gaming-accent">
              <CardContent className="p-6 sm:p-8 text-center">
                <Pin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Nenhum conteúdo fixado neste grupo ainda</h3>
                <p className="text-muted-foreground text-sm sm:text-base">
                  {permissions.canModerateGroups ? "Posts importantes podem ser fixados para ficarem sempre visíveis" : "Administradores e moderadores podem fixar posts importantes aqui"}
                </p>
              </CardContent>
            </Card> : <div className="space-y-4">
              {pinnedPosts.map(post => <PostCard key={post.id} {...post} />)}
            </div>}
        </TabsContent>
      </Tabs>
    </>, [displayGroup, activeTab, groupPosts, pinnedPosts, events, filteredFiles, fileSearchTerm, permissions, handleLeaveGroup, handleFavoriteToggle, handleSettingsClick, handlePostCreated, handleFileDownload, isFavorite, groupId, groupMembers, membersLoading, isMobile, eventsLoading, filesLoading, deleteFile, formatFileSize]);
  return <div className="min-h-screen bg-background">
      <Header onMenuToggle={toggleSidebar} />
      
      {isMobile ? <div className="flex flex-col w-full">
          {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
          
          <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} w-64 lg:hidden overflow-y-auto`}>
            <Sidebar />
          </div>

          <div className="flex-1 px-4 py-6 max-w-full overflow-x-hidden">
            <div className="space-y-6 w-full">
              {GroupContent}
            </div>
          </div>
        </div> : <div className="flex w-full">
          <Sidebar />
          
          <main className="flex-1 max-w-6xl mx-auto p-6">
            <div className="space-y-6">
              {GroupContent}
            </div>
          </main>
          
          <RightSidebar />
        </div>}

      {/* Modals */}
      <ImageUploadModal isOpen={isImageModalOpen} onClose={() => setIsImageModalOpen(false)} onSubmit={handleImageSubmit} />
      <VideoUploadModal isOpen={isVideoModalOpen} onClose={() => setIsVideoModalOpen(false)} onSubmit={handleVideoSubmit} />
      <PollModal isOpen={isPollModalOpen} onClose={() => setIsPollModalOpen(false)} onSubmit={handlePollSubmit} />
      <PostEditorModal isOpen={isPostEditorOpen} onClose={() => setIsPostEditorOpen(false)} onSubmit={handlePostSubmit} groupName={displayGroup?.name || ""} />
      <FileUploadModal isOpen={isFileUploadOpen} onClose={() => setIsFileUploadOpen(false)} onSubmit={handleFileUpload} groupName={displayGroup.name} />
      <GroupSettingsModal isOpen={isGroupSettingsOpen} onClose={() => setIsGroupSettingsOpen(false)} group={displayGroup} onSave={handleGroupSave} />

      {/* Edit group (real data) */}
      <EditGroupModal
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        group={displayGroup}
        onGroupUpdated={handleGroupUpdatedEdit}
      />

      {/* Delete confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir espaço</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este espaço? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-red-600 hover:bg-red-700">
              {deleting ? 'Excluindo...' : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>;
}
