import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/components/ui/sonner";
import { 
  Save, 
  Upload, 
  Users, 
  Shield, 
  Settings2, 
  Eye, 
  EyeOff, 
  Crown, 
  UserCheck,
  UserX,
  Trash2,
  Plus
} from "lucide-react";
import type { Group } from "@/contexts/GroupContext";
import { GroupImageUploadModal } from "./GroupImageUploadModal";

interface GroupSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: Group;
  onSave?: (groupData: Partial<Group>) => void;
}

const mockMembers = [
  {
    id: 1,
    name: "João Silva",
    email: "joao@example.com",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face",
    role: "admin",
    joinedAt: "2023-12-01"
  },
  {
    id: 2,
    name: "Maria Santos",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b332c8ee?w=40&h=40&fit=crop&crop=face",
    email: "maria@example.com",
    role: "moderator",
    joinedAt: "2023-12-15"
  },
  {
    id: 3,
    name: "Pedro Costa",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop&crop=face",
    email: "pedro@example.com",
    role: "member",
    joinedAt: "2024-01-03"
  }
];

export function GroupSettingsModal({ isOpen, onClose, group, onSave }: GroupSettingsModalProps) {
  const [groupName, setGroupName] = useState(group.name);
  const [groupDescription, setGroupDescription] = useState(group.description);
  const [groupCategory, setGroupCategory] = useState(group.category);
  const [groupThumbnail, setGroupThumbnail] = useState(group.thumbnail);
  const [isPrivate, setIsPrivate] = useState(group.isPrivate);
  const [allowMemberPosts, setAllowMemberPosts] = useState(true);
  const [allowFileUploads, setAllowFileUploads] = useState(true);
  const [requireApproval, setRequireApproval] = useState(false);
  const [members, setMembers] = useState(mockMembers);
  const [activeTab, setActiveTab] = useState("general");
  const [isImageUploadOpen, setIsImageUploadOpen] = useState(false);

  const handleSave = () => {
    const updatedGroup = {
      ...group,
      name: groupName,
      description: groupDescription,
      category: groupCategory,
      thumbnail: groupThumbnail,
      isPrivate,
    };
    
    onSave?.(updatedGroup);
    toast("Configurações salvas com sucesso!");
    onClose();
  };

  const handleImageSave = (imageFile: File | null) => {
    if (imageFile) {
      // Criar URL temporária para preview imediato
      const imageUrl = URL.createObjectURL(imageFile);
      setGroupThumbnail(imageUrl);
      
      // Em um app real, você faria upload para servidor aqui
      console.log('Uploading image:', imageFile);
    } else {
      // Usar imagem padrão quando removida
      setGroupThumbnail("https://images.unsplash.com/photo-1470813740244-df37b8c1edcb?w=800&h=400&fit=crop");
    }
    setIsImageUploadOpen(false);
  };

  const handleMemberRoleChange = (memberId: number, newRole: string) => {
    setMembers(prev => prev.map(member => 
      member.id === memberId ? { ...member, role: newRole } : member
    ));
    toast(`Função do membro atualizada para ${newRole}`);
  };

  const handleRemoveMember = (memberId: number) => {
    const member = members.find(m => m.id === memberId);
    setMembers(prev => prev.filter(m => m.id !== memberId));
    toast(`${member?.name} foi removido do espaço`);
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin": return "destructive";
      case "moderator": return "secondary";
      default: return "outline";
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin": return <Crown className="h-3 w-3" />;
      case "moderator": return <Shield className="h-3 w-3" />;
      default: return <Users className="h-3 w-3" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] bg-gaming-surface border-gaming-accent">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white">
            Configurações do Espaço
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
          <TabsList className="grid w-full grid-cols-3 bg-gaming-dark">
            <TabsTrigger value="general">Geral</TabsTrigger>
            <TabsTrigger value="members">Membros</TabsTrigger>
            <TabsTrigger value="permissions">Permissões</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[calc(100%-8rem)] mt-4">
            <TabsContent value="general" className="space-y-6">
              <Card className="bg-gaming-dark border-gaming-accent">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Settings2 className="h-5 w-5" />
                    <span>Informações Básicas</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="groupName">Nome do Espaço</Label>
                    <Input
                      id="groupName"
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      className="bg-gaming-surface border-gaming-accent text-white"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="groupDescription">Descrição</Label>
                    <Textarea
                      id="groupDescription"
                      value={groupDescription}
                      onChange={(e) => setGroupDescription(e.target.value)}
                      className="bg-gaming-surface border-gaming-accent text-white"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="groupCategory">Categoria</Label>
                    <Select value={groupCategory} onValueChange={setGroupCategory}>
                      <SelectTrigger className="bg-gaming-surface border-gaming-accent text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gaming-surface border-gaming-accent">
                        <SelectItem value="Tecnologia">Tecnologia</SelectItem>
                        <SelectItem value="Gaming">Gaming</SelectItem>
                        <SelectItem value="Design">Design</SelectItem>
                        <SelectItem value="Negócios">Negócios</SelectItem>
                        <SelectItem value="Educação">Educação</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="private"
                      checked={isPrivate}
                      onCheckedChange={setIsPrivate}
                    />
                    <Label htmlFor="private" className="flex items-center space-x-2">
                      {isPrivate ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      <span>Espaço privado</span>
                    </Label>
                  </div>

                  <div className="space-y-2">
                    <Label>Imagem de Capa</Label>
                    <div className="flex items-center space-x-4">
                      <img
                        src={groupThumbnail}
                        alt="Capa atual"
                        className="w-20 h-12 object-cover rounded transition-all duration-300"
                      />
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setIsImageUploadOpen(true)}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Alterar Imagem
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="members" className="space-y-6">
              <Card className="bg-gaming-dark border-gaming-accent">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Users className="h-5 w-5" />
                      <span>Membros ({members.length})</span>
                    </div>
                    <Button variant="gaming" size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Convidar
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {members.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-3 bg-gaming-surface rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarImage src={member.avatar} />
                            <AvatarFallback>{member.name[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">{member.name}</span>
                              <Badge variant={getRoleBadgeVariant(member.role)} className="text-xs">
                                {getRoleIcon(member.role)}
                                <span className="ml-1 capitalize">{member.role}</span>
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{member.email}</p>
                            <p className="text-xs text-muted-foreground">
                              Entrou em {new Date(member.joinedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Select
                            value={member.role}
                            onValueChange={(newRole) => handleMemberRoleChange(member.id, newRole)}
                          >
                            <SelectTrigger className="w-32 bg-gaming-dark border-gaming-accent">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-gaming-surface border-gaming-accent">
                              <SelectItem value="member">Membro</SelectItem>
                              <SelectItem value="moderator">Moderador</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                          
                          {member.role !== "admin" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveMember(member.id)}
                              className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="permissions" className="space-y-6">
              <Card className="bg-gaming-dark border-gaming-accent">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5" />
                    <span>Permissões do Grupo</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Permitir posts de membros</Label>
                      <p className="text-sm text-muted-foreground">
                        Membros podem criar posts no grupo
                      </p>
                    </div>
                    <Switch
                      checked={allowMemberPosts}
                      onCheckedChange={setAllowMemberPosts}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Permitir upload de arquivos</Label>
                      <p className="text-sm text-muted-foreground">
                        Membros podem fazer upload de arquivos
                      </p>
                    </div>
                    <Switch
                      checked={allowFileUploads}
                      onCheckedChange={setAllowFileUploads}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Aprovar posts automaticamente</Label>
                      <p className="text-sm text-muted-foreground">
                        Posts precisam de aprovação antes de serem publicados
                      </p>
                    </div>
                    <Switch
                      checked={requireApproval}
                      onCheckedChange={setRequireApproval}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </ScrollArea>
        </Tabs>

        <div className="flex justify-end space-x-3 pt-4 border-t border-gaming-accent">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="gaming" onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Salvar Alterações
          </Button>
        </div>

        <GroupImageUploadModal
          isOpen={isImageUploadOpen}
          onClose={() => setIsImageUploadOpen(false)}
          currentImage={groupThumbnail}
          onSave={handleImageSave}
          groupName={groupName}
          groupId={group.id.toString()}
        />
      </DialogContent>
    </Dialog>
  );
}