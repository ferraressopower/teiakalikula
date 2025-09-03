import { Link } from "react-router-dom";
import { useState, useMemo } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { AccessRestrictionMessage } from "@/components/AccessRestrictionMessage";
import { useSubscription } from "@/hooks/useSubscription";
import { useIsMobile } from "@/hooks/use-mobile";
import { GroupThumbnail } from "@/components/GroupThumbnail";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Search, Star, Plus, Settings } from "lucide-react";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { useFavorites } from "@/hooks/useFavorites";
import { CreateGroupModal } from "@/components/modals/CreateGroupModal";
import { EditGroupModal } from "@/components/modals/EditGroupModal";
import { useGroups, Group } from "@/contexts/GroupContext";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useGroupMembers } from "@/hooks/useGroupMembers";

const categories = ["Todos", "Tecnologia", "Gaming", "Design", "Startups"];

// Função para normalizar texto (remove acentos e converte para minúscula)
const normalizeText = (text: string) => {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
};

export default function Groups() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const { canAccessFeature, loading: subscriptionLoading } = useSubscription();

  const {
    permissions,
    loading: permissionsLoading
  } = useUserPermissions();
  const {
    groups,
    setGroups
  } = useGroups();
  const {
    toggleFavorite,
    isFavorite
  } = useFavorites();
  const {
    getMemberCount
  } = useGroupMembers();

  // Filtrar espaços baseado na pesquisa e categoria, com favoritos primeiro
  const filteredGroups = useMemo(() => {
    let filtered = groups;

    // Filtro por categoria
    if (selectedCategory !== "Todos") {
      filtered = filtered.filter(group => group.category === selectedCategory);
    }

    // Filtro por termo de pesquisa
    if (searchTerm.trim()) {
      const normalizedSearchTerm = normalizeText(searchTerm.trim());
      filtered = filtered.filter(group => {
        const normalizedName = normalizeText(group.name);
        const normalizedDescription = normalizeText(group.description);
        const normalizedCategory = normalizeText(group.category);
        return normalizedName.includes(normalizedSearchTerm) || normalizedDescription.includes(normalizedSearchTerm) || normalizedCategory.includes(normalizedSearchTerm);
      });
    }

    // Ordenar espaços com favoritos primeiro
    return filtered.sort((a, b) => {
      const aIsFavorite = isFavorite(parseInt(a.id));
      const bIsFavorite = isFavorite(parseInt(b.id));
      if (aIsFavorite && !bIsFavorite) return -1;
      if (!aIsFavorite && bIsFavorite) return 1;
      return 0;
    });
  }, [searchTerm, selectedCategory, groups, isFavorite]);

  const handleGroupCreated = (newGroup: any) => {
    setGroups(prev => [newGroup, ...prev]);
  };

  const handleGroupUpdated = (updatedGroup: Group) => {
    setGroups(prev => prev.map(group => group.id === updatedGroup.id ? updatedGroup : group));
  };

  const handleEditGroup = (group: Group) => {
    setSelectedGroup(group);
    setEditModalOpen(true);
  };

  // Função corrigida para entrar no espaço - única fonte de verdade
  const handleJoinGroup = async (groupId: string) => {
    try {
      console.log('[Groups] Join group clicked:', groupId);
      const {
        data: {
          user
        }
      } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Você precisa estar logado para entrar no espaço.");
        return;
      }

      // Verificar se já é membro
      const {
        data: existingMember
      } = await supabase.from('group_members').select('id').eq('group_id', groupId).eq('user_id', user.id).single();
      if (existingMember) {
        toast.error("Você já é membro deste espaço.");
        return;
      }

      // Inserir novo membro
      const {
        error
      } = await supabase.from('group_members').insert({
        group_id: groupId,
        user_id: user.id,
        role: 'member'
      });
      if (error) {
        console.error('Erro ao entrar no espaço (Supabase):', error);
        toast.error("Erro ao entrar no espaço.");
        return;
      }

      // Atualizar estado local imediatamente
      setGroups(prev => prev.map(group => group.id === groupId ? {
        ...group,
        isJoined: true,
        members: group.members + 1
      } : group));
      toast.success("Você entrou no espaço!");
    } catch (error) {
      console.error('Erro inesperado ao entrar no espaço:', error);
      toast.error("Erro inesperado ao entrar no espaço.");
    }
  };

  const handleFavoriteToggle = (groupId: string) => {
    toggleFavorite(parseInt(groupId));
    const isNowFavorite = isFavorite(parseInt(groupId));
    toast(isNowFavorite ? "Espaço removido dos favoritos" : "Espaço adicionado aos favoritos!");
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (subscriptionLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={toggleSidebar} />
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!canAccessFeature('spaces')) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={toggleSidebar} />
        
        {isMobile ? (
          <div className="flex flex-col w-full">
            {sidebarOpen && (
              <div 
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}
            
            <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } w-64 lg:hidden`}>
              <Sidebar />
            </div>

            <div className="flex-1 p-4">
              <AccessRestrictionMessage 
                feature="spaces"
                title="Espaços da Comunidade"
                description="Os Espaços são exclusivos para membros Pro. Atualize seu plano para participar e interagir com a comunidade."
              />
            </div>
          </div>
        ) : (
          <div className="flex w-full">
            <Sidebar />
            <div className="flex-1 max-w-6xl mx-auto p-6">
              <AccessRestrictionMessage 
                feature="spaces"
                title="Espaços da Comunidade"
                description="Os Espaços são exclusivos para membros Pro. Atualize seu plano para participar e interagir com a comunidade."
              />
            </div>
            <RightSidebar />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={toggleSidebar} />
      
      {isMobile ? (
        // Layout Mobile
        <div className="flex flex-col w-full">
          {/* Overlay do Sidebar Mobile */}
          {sidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
              onClick={() => setSidebarOpen(false)} 
            />
          )}
          
          {/* Sidebar Mobile */}
          <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } w-64 lg:hidden`}>
            <Sidebar />
          </div>

          {/* Conteúdo Principal Mobile */}
          <div className="flex-1">
            <main className="max-w-full mx-auto p-4">
              <div className="space-y-6">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-bold bg-gradient-neon bg-clip-text text-transparent">
                      Espaços da Comunidade
                    </h1>
                    <p className="text-muted-foreground mt-2">
                      Descubra e participe de espaços incríveis sobre seus temas favoritos
                    </p>
                  </div>
                  {!permissionsLoading && permissions.canCreateGroups && (
                    <Button variant="gaming" onClick={() => setCreateModalOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Criar Espaço
                    </Button>
                  )}
                </div>

                {/* Search and Filters */}
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Buscar espaços..." 
                      value={searchTerm} 
                      onChange={e => setSearchTerm(e.target.value)} 
                      className="pl-10 bg-gaming-surface border-gaming-accent" 
                    />
                  </div>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-full md:w-48 bg-gaming-surface border-gaming-accent">
                      <SelectValue placeholder="Categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Groups Grid */}
                {filteredGroups.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredGroups.map(group => (
                      <Card key={group.id} className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300 hover:shadow-neon overflow-hidden group">
                        <div className="relative">
                          <GroupThumbnail 
                            src={group.thumbnail} 
                            alt={group.name} 
                            groupName={group.name} 
                            category={group.category} 
                            className="w-full h-40 group-hover:scale-105 transition-transform duration-300" 
                          />
                          <div className="absolute top-2 right-2 flex gap-2">
                            {group.isPrivate && (
                              <Badge className="bg-gaming-neon-purple/20 text-gaming-neon-purple border-gaming-neon-purple/30">
                                Privado
                              </Badge>
                            )}
                            {group.isJoined && (
                              <Badge className="bg-gaming-neon-green/20 text-gaming-neon-green border-gaming-neon-green/30">
                                Membro
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        <CardContent className="p-4 space-y-4">
                          <div>
                            <h3 className="font-semibold text-lg mb-2 group-hover:text-gaming-neon-blue transition-colors">
                              {group.name}
                            </h3>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {group.description}
                            </p>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                              <Users className="h-4 w-4" />
                              <span>{getMemberCount(group.id).toLocaleString()} membros</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {group.category}
                            </Badge>
                          </div>
                          
                          <div className="flex gap-2">
                            {/* Admin Edit Button */}
                            {!permissionsLoading && permissions.isAdmin && (
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="text-muted-foreground hover:text-gaming-neon-blue" 
                                onClick={() => handleEditGroup(group)}
                              >
                                <Settings className="h-4 w-4" />
                              </Button>
                            )}
                            
                            {group.isJoined ? (
                              <Button asChild variant="gaming" className="flex-1">
                                <Link to={`/groups/${group.id}`}>
                                  Ver Espaço
                                </Link>
                              </Button>
                            ) : (
                              <Button 
                                variant="gaming" 
                                className="flex-1" 
                                onClick={() => handleJoinGroup(group.id)}
                              >
                                Entrar
                              </Button>
                            )}
                            
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className={`transition-all duration-300 ${
                                isFavorite(parseInt(group.id)) 
                                  ? 'text-yellow-400 hover:text-yellow-300' 
                                  : 'text-muted-foreground hover:text-yellow-400'
                              }`} 
                              onClick={() => handleFavoriteToggle(group.id)}
                            >
                              <Star className={`h-4 w-4 transition-all duration-300 ${
                                isFavorite(parseInt(group.id)) ? 'fill-current' : ''
                              }`} />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 space-y-4">
                    <div className="text-6xl opacity-20">🔍</div>
                    <h3 className="text-xl font-semibold text-muted-foreground">
                      Nenhum espaço encontrado
                    </h3>
                    <p className="text-muted-foreground text-center max-w-md">
                      {searchTerm.trim() 
                        ? `Não encontramos espaços com o termo "${searchTerm}"` 
                        : "Não há espaços disponíveis nesta categoria"
                      }
                    </p>
                    {searchTerm.trim() && (
                      <Button 
                        variant="ghost" 
                        onClick={() => setSearchTerm("")} 
                        className="text-gaming-neon-blue hover:text-gaming-neon-blue/80"
                      >
                        Limpar pesquisa
                      </Button>
                    )}
                  </div>
                )}

                {/* Load More */}
                {filteredGroups.length > 0 && (
                  <div className="flex justify-center pt-8">
                    <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                      Carregar Mais Espaços
                    </Button>
                  </div>
                )}
              </div>
            </main>
          </div>
        </div>
      ) : (
        // Layout Desktop
        <div className="flex w-full">
          <Sidebar />
          <main className="flex-1 max-w-6xl mx-auto p-6">
            <div className="space-y-6">
              {/* Header Section */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-neon bg-clip-text text-transparent">
                    Espaços da Comunidade
                  </h1>
                  <p className="text-muted-foreground mt-2">
                    Descubra e participe de espaços incríveis sobre seus temas favoritos
                  </p>
                </div>
                {!permissionsLoading && permissions.canCreateGroups && (
                  <Button variant="gaming" onClick={() => setCreateModalOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Espaço
                  </Button>
                )}
              </div>

              {/* Search and Filters */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Buscar espaços..." 
                    value={searchTerm} 
                    onChange={e => setSearchTerm(e.target.value)} 
                    className="pl-10 bg-gaming-surface border-gaming-accent" 
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full md:w-48 bg-gaming-surface border-gaming-accent">
                    <SelectValue placeholder="Categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Groups Grid */}
              {filteredGroups.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredGroups.map(group => (
                    <Card key={group.id} className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue/50 transition-all duration-300 hover:shadow-neon overflow-hidden group">
                      <div className="relative">
                        <GroupThumbnail 
                          src={group.thumbnail} 
                          alt={group.name} 
                          groupName={group.name} 
                          category={group.category} 
                          className="w-full h-40 group-hover:scale-105 transition-transform duration-300" 
                        />
                        <div className="absolute top-2 right-2 flex gap-2">
                          {group.isPrivate && (
                            <Badge className="bg-gaming-neon-purple/20 text-gaming-neon-purple border-gaming-neon-purple/30">
                              Privado
                            </Badge>
                          )}
                          {group.isJoined && (
                            <Badge className="bg-gaming-neon-green/20 text-gaming-neon-green border-gaming-neon-green/30">
                              Membro
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <CardContent className="p-4 space-y-4">
                        <div>
                          <h3 className="font-semibold text-lg mb-2 group-hover:text-gaming-neon-blue transition-colors">
                            {group.name}
                          </h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {group.description}
                          </p>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>{getMemberCount(group.id).toLocaleString()} membros</span>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {group.category}
                          </Badge>
                        </div>
                        
                        <div className="flex gap-2">
                          {/* Admin Edit Button */}
                          {!permissionsLoading && permissions.isAdmin && (
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="text-muted-foreground hover:text-gaming-neon-blue" 
                              onClick={() => handleEditGroup(group)}
                            >
                              <Settings className="h-4 w-4" />
                            </Button>
                          )}
                          
                          {group.isJoined ? (
                            <Button asChild variant="gaming" className="flex-1">
                              <Link to={`/groups/${group.id}`}>
                                Ver Espaço
                              </Link>
                            </Button>
                          ) : (
                            <Button 
                              variant="gaming" 
                              className="flex-1" 
                              onClick={() => handleJoinGroup(group.id)}
                            >
                              Entrar
                            </Button>
                          )}
                          
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className={`transition-all duration-300 ${
                              isFavorite(parseInt(group.id)) 
                                ? 'text-yellow-400 hover:text-yellow-300' 
                                : 'text-muted-foreground hover:text-yellow-400'
                            }`} 
                            onClick={() => handleFavoriteToggle(group.id)}
                          >
                            <Star className={`h-4 w-4 transition-all duration-300 ${
                              isFavorite(parseInt(group.id)) ? 'fill-current' : ''
                            }`} />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 space-y-4">
                  <div className="text-6xl opacity-20">🔍</div>
                  <h3 className="text-xl font-semibold text-muted-foreground">
                    Nenhum espaço encontrado
                  </h3>
                  <p className="text-muted-foreground text-center max-w-md">
                    {searchTerm.trim() 
                      ? `Não encontramos espaços com o termo "${searchTerm}"` 
                      : "Não há espaços disponíveis nesta categoria"
                    }
                  </p>
                  {searchTerm.trim() && (
                    <Button 
                      variant="ghost" 
                      onClick={() => setSearchTerm("")} 
                      className="text-gaming-neon-blue hover:text-gaming-neon-blue/80"
                    >
                      Limpar pesquisa
                    </Button>
                  )}
                </div>
              )}

              {/* Load More */}
              {filteredGroups.length > 0 && (
                <div className="flex justify-center pt-8">
                  <Button variant="outline" className="bg-gaming-surface border-gaming-accent hover:border-gaming-neon-blue">
                    Carregar Mais Espaços
                  </Button>
                </div>
              )}
            </div>
          </main>
          <RightSidebar />
        </div>
      )}

      {/* Modals */}
      <CreateGroupModal 
        open={createModalOpen} 
        onOpenChange={setCreateModalOpen} 
        onGroupCreated={handleGroupCreated} 
      />
      <EditGroupModal 
        open={editModalOpen} 
        onOpenChange={setEditModalOpen} 
        group={selectedGroup} 
        onGroupUpdated={handleGroupUpdated} 
      />
    </div>
  );
}