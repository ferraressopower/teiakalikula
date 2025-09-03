import { Search, Plus, MoreHorizontal, Users, Calendar, Eye, EyeOff, Edit, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useGroups } from "@/contexts/GroupContext";
import { EditGroupModal } from "@/components/modals/EditGroupModal";
import { toast } from "sonner";
import { useUserPermissions } from "@/hooks/useUserPermissions";

interface GroupData {
  id: string;
  name: string;
  description: string;
  members: number;
  posts: number;
  createdAt: string;
  visibility: "public" | "private";
  isDefault: boolean;
  created_by: string;
}

export function AdminGroups() {
  const { groups, setGroups } = useGroups();
  const { permissions } = useUserPermissions();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [groupsData, setGroupsData] = useState<GroupData[]>([]);
  const [deleteGroupId, setDeleteGroupId] = useState<string | null>(null);
  const [editGroup, setEditGroup] = useState<any>(null);

  useEffect(() => {
    fetchGroupsData();
  }, []);

  const fetchGroupsData = async () => {
    try {
      setLoading(true);
      
      // Fetch groups from Supabase
      const { data: groupsResult, error: groupsError } = await supabase
        .from('groups')
        .select('*')
        .order('created_at', { ascending: false });

      if (groupsError) throw groupsError;

      // Fetch member counts for each group
      const groupsWithCounts = await Promise.all(
        (groupsResult || []).map(async (group) => {
          const { count: memberCount } = await supabase
            .from('group_members')
            .select('*', { count: 'exact' })
            .eq('group_id', group.id);

          const { count: postCount } = await supabase
            .from('posts')
            .select('*', { count: 'exact' })
            .eq('group_id', group.id);

          return {
            id: group.id,
            name: group.name,
            description: group.description || '',
            members: memberCount || 0,
            posts: postCount || 0,
            createdAt: group.created_at,
            visibility: "public" as const, // For now, all groups are public
            isDefault: false, // You can implement default group logic if needed
            created_by: group.created_by,
          };
        })
      );

      setGroupsData(groupsWithCounts);
    } catch (error) {
      console.error('Error fetching groups:', error);
      toast.error('Erro ao carregar espaços');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    try {
      const { error } = await supabase
        .from('groups')
        .delete()
        .eq('id', groupId);

      if (error) throw error;

      toast.success('Espaço excluído com sucesso');
      fetchGroupsData(); // Refresh data
      setDeleteGroupId(null);
    } catch (error) {
      console.error('Error deleting group:', error);
      toast.error('Erro ao excluir espaço');
    }
  };

  const handleEditGroup = (group: GroupData) => {
    // Convert to Group format for EditGroupModal
    const groupForEdit = {
      id: group.id,
      name: group.name,
      description: group.description,
      members: group.members,
      category: 'Tecnologia', // Default category
      thumbnail: '', // You can add cover_image field to query if needed
      isPrivate: group.visibility === 'private',
      isJoined: false,
      isAdmin: true,
    };
    setEditGroup(groupForEdit);
  };

  const handleGroupUpdated = () => {
    fetchGroupsData(); // Refresh data after edit
    setEditGroup(null);
  };

  const filteredGroups = groupsData.filter(group =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getVisibilityBadge = (visibility: string) => {
    return visibility === "public" ? (
      <Badge variant="secondary" className="gap-1">
        <Eye className="h-3 w-3" />
        Público
      </Badge>
    ) : (
      <Badge variant="outline" className="gap-1">
        <EyeOff className="h-3 w-3" />
        Privado
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div>
          <h2 className="text-2xl font-bold">Gerenciar Espaços</h2>
          <p className="text-muted-foreground">Configure e monitore todos os espaços da comunidade</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Criar Espaço
        </Button>
      </div>

      {/* Search and Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{loading ? '...' : groupsData.length}</div>
            <p className="text-sm text-muted-foreground">Total de Espaços</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {loading ? '...' : groupsData.reduce((acc, group) => acc + group.members, 0)}
            </div>
            <p className="text-sm text-muted-foreground">Total de Membros</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {loading ? '...' : groupsData.filter(g => g.visibility === "public").length}
            </div>
            <p className="text-sm text-muted-foreground">Espaços Públicos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {loading ? '...' : groupsData.filter(g => g.visibility === "private").length}
            </div>
            <p className="text-sm text-muted-foreground">Espaços Privados</p>
          </CardContent>
        </Card>
      </div>

      {/* Groups List */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Lista de Espaços</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Buscar espaços..." 
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Carregando espaços...</p>
              </div>
            ) : filteredGroups.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  {searchTerm ? 'Nenhum espaço encontrado' : 'Nenhum espaço criado ainda'}
                </p>
              </div>
            ) : (
              filteredGroups.map((group) => (
                <div key={group.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-medium">{group.name}</h3>
                      {getVisibilityBadge(group.visibility)}
                      {group.isDefault && (
                        <Badge variant="default">Padrão</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{group.description}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {group.members} membros
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(group.createdAt).toLocaleDateString()}
                      </div>
                      <span>{group.posts} posts</span>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditGroup(group)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Users className="h-4 w-4 mr-2" />
                        Ver Membros
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        {group.visibility === "public" ? (
                          <>
                            <EyeOff className="h-4 w-4 mr-2" />
                            Tornar Privado
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4 mr-2" />
                            Tornar Público
                          </>
                        )}
                      </DropdownMenuItem>
                      {!group.isDefault && (
                        <DropdownMenuItem 
                          className="text-red-600"
                          onClick={() => setDeleteGroupId(group.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteGroupId} onOpenChange={() => setDeleteGroupId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este espaço? Esta ação não pode ser desfeita.
              Todos os posts e dados relacionados serão perdidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteGroupId && handleDeleteGroup(deleteGroupId)}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Group Modal */}
      <EditGroupModal
        open={!!editGroup}
        onOpenChange={(open) => !open && setEditGroup(null)}
        group={editGroup}
        onGroupUpdated={handleGroupUpdated}
      />
    </div>
  );
}