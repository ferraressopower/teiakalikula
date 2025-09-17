import { useState, useEffect } from "react";
import { Plus, Trophy, Target, Award } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Achievement {
  id: number;
  name: string;
  description: string;
  category: string;
  points: number;
  complexity: 'basic' | 'intermediate' | 'advanced';
  target: number;
  icon: string;
  iconColor: string;
}

const existingAchievements: Achievement[] = [
  {
    id: 1,
    name: "Primeiro Post",
    description: "Publique seu primeiro post na comunidade",
    category: "Básico",
    points: 20,
    complexity: 'basic',
    target: 1,
    icon: "🎉",
    iconColor: "text-yellow-500"
  },
  {
    id: 2,
    name: "Conversador",
    description: "Faça 10 comentários em posts de outros membros",
    category: "Social",
    points: 20,
    complexity: 'basic',
    target: 10,
    icon: "💬",
    iconColor: "text-blue-500"
  },
  {
    id: 3,
    name: "Popular",
    description: "Receba 50 likes em seus posts",
    category: "Engajamento",
    points: 40,
    complexity: 'intermediate',
    target: 50,
    icon: "❤️",
    iconColor: "text-red-500"
  },
  {
    id: 12,
    name: "Criador Visual",
    description: "Crie 5 posts com imagem ou vídeo",
    category: "Participação",
    points: 40,
    complexity: 'intermediate',
    target: 5,
    icon: "🎨",
    iconColor: "text-pink-500"
  },
  {
    id: 8,
    name: "Aprendiz Rápido",
    description: "Conclua seu primeiro quiz",
    category: "Aprendizado",
    points: 20,
    complexity: 'basic',
    target: 1,
    icon: "🚀",
    iconColor: "text-green-500"
  },
  {
    id: 9,
    name: "Maratonista de Quiz",
    description: "Conclua 10 quizzes",
    category: "Aprendizado",
    points: 40,
    complexity: 'intermediate',
    target: 10,
    icon: "🏃",
    iconColor: "text-blue-600"
  },
  {
    id: 10,
    name: "Mestre do Desafio",
    description: "Conclua 3 quizzes no nível difícil",
    category: "Aprendizado",
    points: 75,
    complexity: 'advanced',
    target: 3,
    icon: "⚔️",
    iconColor: "text-red-600"
  },
  {
    id: 11,
    name: "Comunicador",
    description: "Comente em 25 posts de outros membros",
    category: "Interação",
    points: 40,
    complexity: 'intermediate',
    target: 25,
    icon: "💭",
    iconColor: "text-purple-600"
  },
  {
    id: 15,
    name: "Guardião das Folhas",
    description: "Conclua 20 quizzes",
    category: "Aprendizado",
    points: 50,
    complexity: 'intermediate',
    target: 20,
    icon: "🌿",
    iconColor: "text-green-600"
  },
  {
    id: 16,
    name: "Sabedoria do Fogo",
    description: "Conclua 30 quizzes",
    category: "Aprendizado",
    points: 60,
    complexity: 'advanced',
    target: 30,
    icon: "🔥",
    iconColor: "text-orange-500"
  },
  {
    id: 17,
    name: "Guardião da Lua",
    description: "Conclua 40 quizzes",
    category: "Aprendizado",
    points: 70,
    complexity: 'advanced',
    target: 40,
    icon: "🌙",
    iconColor: "text-purple-400"
  },
  {
    id: 18,
    name: "Raiz Ancestral",
    description: "Conclua 50 quizzes",
    category: "Aprendizado",
    points: 80,
    complexity: 'advanced',
    target: 50,
    icon: "💀",
    iconColor: "text-gray-600"
  }
];

export function AdminAchievements() {
  const [achievements, setAchievements] = useState<Achievement[]>(existingAchievements);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [userAchievements, setUserAchievements] = useState<any[]>([]);
  const { toast } = useToast();

  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [points, setPoints] = useState(20);
  const [complexity, setComplexity] = useState<'basic' | 'intermediate' | 'advanced'>('basic');
  const [target, setTarget] = useState(1);
  const [icon, setIcon] = useState("");
  const [iconColor, setIconColor] = useState("text-blue-500");

  useEffect(() => {
    fetchUserAchievements();
  }, []);

  const fetchUserAchievements = async () => {
    try {
      const { data, error } = await supabase
        .from('user_achievements')
        .select(`
          *,
          profiles!inner(display_name)
        `)
        .order('unlocked_at', { ascending: false });
      
      if (error) throw error;
      setUserAchievements(data || []);
    } catch (error) {
      console.error('Error fetching user achievements:', error);
    }
  };

  const handleCreateAchievement = async () => {
    try {
      // Find the next available ID
      const nextId = Math.max(...achievements.map(a => a.id)) + 1;
      
      const newAchievement: Achievement = {
        id: nextId,
        name,
        description,
        category,
        points,
        complexity,
        target,
        icon,
        iconColor
      };

      // Add to local state
      setAchievements([...achievements, newAchievement]);

      toast({
        title: "Sucesso",
        description: "Conquista criada com sucesso! Ela aparecerá automaticamente quando usuários atingirem o critério."
      });

      setIsCreateDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error creating achievement:', error);
      toast({
        title: "Erro",
        description: "Erro ao criar conquista",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setCategory("");
    setPoints(20);
    setComplexity('basic');
    setTarget(1);
    setIcon("");
    setIconColor("text-blue-500");
  };

  const getComplexityBadge = (complexity: string) => {
    switch (complexity) {
      case 'basic':
        return <Badge variant="secondary">Básico</Badge>;
      case 'intermediate':
        return <Badge className="bg-yellow-500">Intermediário</Badge>;
      case 'advanced':
        return <Badge variant="destructive">Avançado</Badge>;
      default:
        return <Badge variant="outline">{complexity}</Badge>;
    }
  };

  const getAchievementStats = (achievementId: number) => {
    return userAchievements.filter(ua => ua.achievement_id === achievementId).length;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div>
          <h2 className="text-2xl font-bold">Gestão de Conquistas</h2>
          <p className="text-muted-foreground">Crie e gerencie conquistas para motivar a comunidade</p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Criar Conquista
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Criar Nova Conquista</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome da Conquista</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Mestre das Ervas"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="icon">Emoji/Ícone</Label>
                  <Input
                    id="icon"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    placeholder="🌿"
                    maxLength={2}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descrição da conquista"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Categoria</Label>
                  <Input
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Ex: Aprendizado"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="points">Pontos</Label>
                  <Input
                    id="points"
                    type="number"
                    value={points}
                    onChange={(e) => setPoints(Number(e.target.value))}
                    placeholder="20"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="target">Critério (Quizzes)</Label>
                  <Input
                    id="target"
                    type="number"
                    value={target}
                    onChange={(e) => setTarget(Number(e.target.value))}
                    placeholder="1"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="complexity">Complexidade</Label>
                  <Select value={complexity} onValueChange={(value: any) => setComplexity(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a complexidade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Básico</SelectItem>
                      <SelectItem value="intermediate">Intermediário</SelectItem>
                      <SelectItem value="advanced">Avançado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="iconColor">Cor do Ícone</Label>
                  <Select value={iconColor} onValueChange={setIconColor}>
                    <SelectTrigger>
                      <SelectValue placeholder="Cor do ícone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text-green-500">Verde</SelectItem>
                      <SelectItem value="text-blue-500">Azul</SelectItem>
                      <SelectItem value="text-purple-500">Roxo</SelectItem>
                      <SelectItem value="text-orange-500">Laranja</SelectItem>
                      <SelectItem value="text-red-500">Vermelho</SelectItem>
                      <SelectItem value="text-yellow-500">Amarelo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              {/* Preview */}
              {name && icon && (
                <div className="border border-border rounded-lg p-4">
                  <h4 className="font-medium mb-2">Preview da Conquista:</h4>
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className={`text-2xl ${iconColor}`}>{icon}</div>
                    <div>
                      <h5 className="font-medium">{name}</h5>
                      <p className="text-sm text-muted-foreground">{description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {getComplexityBadge(complexity)}
                        <Badge variant="outline">{points} pts</Badge>
                        <span className="text-xs text-muted-foreground">
                          Critério: {target} quiz{target !== 1 ? 'zes' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateAchievement}>
                  Criar Conquista
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Achievement Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total de Conquistas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{achievements.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Desbloqueadas Hoje</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userAchievements.filter(ua => 
                new Date(ua.unlocked_at).toDateString() === new Date().toDateString()
              ).length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Mais Desbloqueada</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {achievements.reduce((prev, current) => {
                const prevCount = getAchievementStats(prev.id);
                const currentCount = getAchievementStats(current.id);
                return currentCount > prevCount ? current : prev;
              }, achievements[0])?.name.split(' ')[0] || 'N/A'}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Engajamento</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {achievements.length > 0 
                ? Math.round((userAchievements.length / achievements.length) * 10)
                : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Achievements List */}
      <Card>
        <CardHeader>
          <CardTitle>Conquistas Disponíveis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((achievement) => (
              <div key={achievement.id} className="border border-border rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className={`text-2xl ${achievement.iconColor}`}>{achievement.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium">{achievement.name}</h3>
                      {getComplexityBadge(achievement.complexity)}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{achievement.points} pts</Badge>
                        <span className="text-xs text-muted-foreground">
                          Meta: {achievement.target}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Award className="h-4 w-4" />
                        {getAchievementStats(achievement.id)} desbloqueios
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}