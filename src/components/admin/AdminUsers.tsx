import { useState, useEffect } from "react";
import { Search, Mail, Shield, Ban, Tag, Activity, Trophy, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface User {
  id: string;
  user_id: string;
  display_name: string | null;
  email: string;
  role: 'admin' | 'user';
  avatar_url: string | null;
  created_at: string;
  gamification_level: number | null;
  successful_trades_count: number | null;
  quizzes_completed: number;
  quizzes_perfect: number;
}

export function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [manageDialogOpen, setManageDialogOpen] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // Get profiles with stats
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select(`
          *,
          user_stats(quizzes_completed)
        `)
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      const profiles = profilesData || [];

      // Get auth users
      const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers();

      if (authError) {
        console.error('Error fetching auth users:', authError);
      }

      // Get quiz completions for perfect scores
      const { data: perfectScores } = await supabase
        .from('quiz_completions')
        .select('user_id, score')
        .eq('score', 100);

      const perfectScoresByUser = perfectScores?.reduce((acc: any, score) => {
        acc[score.user_id] = (acc[score.user_id] || 0) + 1;
        return acc;
      }, {});

      // Merge data
      const mergedUsers: User[] = profiles.map((profile: any) => {
        const authUser = authUsers?.find((u: any) => u.id === profile.user_id);
        const stats = Array.isArray(profile.user_stats) ? profile.user_stats[0] : profile.user_stats;
        
        return {
          id: profile.id,
          user_id: profile.user_id,
          display_name: profile.display_name,
          email: authUser?.email || 'N/A',
          role: profile.role || 'user',
          avatar_url: profile.avatar_url,
          created_at: profile.created_at,
          gamification_level: profile.gamification_level,
          successful_trades_count: profile.successful_trades_count,
          quizzes_completed: stats?.quizzes_completed || 0,
          quizzes_perfect: perfectScoresByUser?.[profile.user_id] || 0
        };
      });

      setUsers(mergedUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar usuários",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: 'admin' | 'user') => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('user_id', userId);
      
      if (error) throw error;
      
      toast({
        title: "Sucesso",
        description: `Função do usuário alterada para ${newRole === 'admin' ? 'Administrador' : 'Usuário'}`
      });
      
      fetchUsers();
      setManageDialogOpen(false);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao alterar função do usuário",
        variant: "destructive"
      });
    }
  };

  const getRoleBadge = (role: string) => {
    if (role === 'admin') {
      return <Badge className="bg-primary">Administrador</Badge>;
    }
    return <Badge variant="outline">Usuário</Badge>;
  };

  const handleUserClick = (userId: string) => {
    navigate(`/profile?user=${userId}`);
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.display_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Gestão de Usuários</h2>
        <p className="text-muted-foreground">Lista completa de usuários da comunidade</p>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar por e-mail ou nome..." 
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Carregando usuários...</div>
          ) : (
            <div className="space-y-3">
              {filteredUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4 flex-1">
                    <Avatar 
                      className="h-12 w-12 cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => handleUserClick(user.user_id)}
                    >
                      <AvatarImage src={user.avatar_url || undefined} />
                      <AvatarFallback>{user.display_name?.[0] || 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{user.display_name || 'Usuário'}</h3>
                        {getRoleBadge(user.role)}
                      </div>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                        <span>Cadastro: {new Date(user.created_at).toLocaleDateString('pt-BR')}</span>
                        <span className="flex items-center gap-1">
                          <Trophy className="h-3 w-3" />
                          Nível {user.gamification_level || 1}
                        </span>
                        <span className="flex items-center gap-1">
                          <Activity className="h-3 w-3" />
                          {user.quizzes_completed} quizzes
                        </span>
                        <span className="flex items-center gap-1">
                          <Badge variant="outline" className="text-xs px-1 py-0">
                            {user.quizzes_perfect} perfeitos
                          </Badge>
                        </span>
                        <span className="flex items-center gap-1">
                          <RefreshCw className="h-3 w-3" />
                          {user.successful_trades_count || 0} trocas
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setSelectedUser(user);
                      setManageDialogOpen(true);
                    }}
                  >
                    Gerenciar Usuário
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manage User Dialog */}
      <Dialog open={manageDialogOpen} onOpenChange={setManageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gerenciar Usuário</DialogTitle>
            <DialogDescription>
              {selectedUser?.display_name} - {selectedUser?.email}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Tags do Sistema
              </Label>
              <div className="space-y-2">
                <Button 
                  variant={selectedUser?.role === 'admin' ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => selectedUser && handleRoleChange(selectedUser.user_id, 'admin')}
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Administrador (privilégios totais)
                </Button>
                <Button 
                  variant={selectedUser?.role === 'user' ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => selectedUser && handleRoleChange(selectedUser.user_id, 'user')}
                >
                  Usuário (acesso padrão)
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Ações</Label>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Mail className="h-4 w-4 mr-2" />
                  Enviar e-mail manual
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => handleUserClick(selectedUser?.user_id || '')}>
                  Ver histórico do usuário
                </Button>
                <Button variant="destructive" className="w-full justify-start">
                  <Ban className="h-4 w-4 mr-2" />
                  Banir usuário
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
