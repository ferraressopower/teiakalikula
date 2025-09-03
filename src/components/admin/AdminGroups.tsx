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

const mockGroups = [
  {
    id: "1",
    name: "Discussões Gerais",
    description: "Espaço principal para discussões da comunidade",
    members: 1245,
    posts: 456,
    createdAt: "2024-01-10",
    visibility: "public",
    isDefault: true
  },
  {
    id: "2",
    name: "Desenvolvedores",
    description: "Espaço para desenvolvedores compartilharem conhecimento",
    members: 234,
    posts: 189,
    createdAt: "2024-02-15",
    visibility: "public",
    isDefault: false
  },
  {
    id: "3",
    name: "Feedback & Sugestões",
    description: "Compartilhe suas ideias para melhorar a plataforma",
    members: 89,
    posts: 67,
    createdAt: "2024-03-01",
    visibility: "private",
    isDefault: false
  }
];

export function AdminGroups() {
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
            <div className="text-2xl font-bold">{mockGroups.length}</div>
            <p className="text-sm text-muted-foreground">Total de Espaços</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {mockGroups.reduce((acc, group) => acc + group.members, 0)}
            </div>
            <p className="text-sm text-muted-foreground">Total de Membros</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {mockGroups.filter(g => g.visibility === "public").length}
            </div>
            <p className="text-sm text-muted-foreground">Espaços Públicos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {mockGroups.filter(g => g.visibility === "private").length}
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
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockGroups.map((group) => (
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
                    <DropdownMenuItem>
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
                      <DropdownMenuItem className="text-red-600">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Excluir
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}