import { useState, useEffect } from "react";
import { Plus, Search, MoreHorizontal, Clock, CheckCircle, AlertCircle } from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Quiz {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  time_limit: number;
  questions: any;
  created_at: string;
  created_by: string;
}

interface QuizCompletion {
  id: string;
  user_id: string;
  quiz_id: string;
  score: number;
  correct_answers: number;
  total_questions: number;
  completed_at: string;
  profiles?: {
    display_name: string;
  };
}

export function AdminQuizzes() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [completions, setCompletions] = useState<QuizCompletion[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [timeLimit, setTimeLimit] = useState(120);
  const [questions, setQuestions] = useState([
    { question: "", options: ["", "", "", ""], correct: 0 }
  ]);

  useEffect(() => {
    fetchQuizzes();
    fetchCompletions();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setQuizzes(data || []);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar quizzes",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCompletions = async () => {
    try {
      const { data, error } = await supabase
        .from('quiz_completions')
        .select('*')
        .order('completed_at', { ascending: false });
      
      if (error) throw error;
      
      // Fetch user profiles separately
      const completionsWithProfiles = await Promise.all(
        (data || []).map(async (completion) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('display_name')
            .eq('user_id', completion.user_id)
            .single();
          
          return {
            ...completion,
            profiles: profile || { display_name: 'Usuário' }
          };
        })
      );
      
      setCompletions(completionsWithProfiles);
    } catch (error) {
      console.error('Error fetching completions:', error);
    }
  };

  const handleCreateQuiz = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('quizzes')
        .insert({
          title,
          description,
          difficulty,
          time_limit: timeLimit,
          questions,
          created_by: user.id
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Quiz criado com sucesso!"
      });

      setIsCreateDialogOpen(false);
      resetForm();
      fetchQuizzes();
    } catch (error) {
      console.error('Error creating quiz:', error);
      toast({
        title: "Erro",
        description: "Erro ao criar quiz",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDifficulty("");
    setTimeLimit(120);
    setQuestions([{ question: "", options: ["", "", "", ""], correct: 0 }]);
  };

  const addQuestion = () => {
    setQuestions([...questions, { question: "", options: ["", "", "", ""], correct: 0 }]);
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions];
    if (field === 'options') {
      updated[index].options = value;
    } else {
      updated[index][field] = value;
    }
    setQuestions(updated);
  };

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'fácil':
        return <Badge variant="secondary">Fácil</Badge>;
      case 'médio':
        return <Badge className="bg-yellow-500">Médio</Badge>;
      case 'difícil':
        return <Badge variant="destructive">Difícil</Badge>;
      default:
        return <Badge variant="outline">{difficulty}</Badge>;
    }
  };

  const getQuizCompletions = (quizId: string) => {
    return completions.filter(c => c.quiz_id === quizId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div>
          <h2 className="text-2xl font-bold">Gestão de Quizzes</h2>
          <p className="text-muted-foreground">Crie e gerencie quizzes para a comunidade</p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Criar Quiz
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Criar Novo Quiz</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Título do quiz"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="difficulty">Dificuldade</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a dificuldade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fácil">Fácil</SelectItem>
                      <SelectItem value="médio">Médio</SelectItem>
                      <SelectItem value="difícil">Difícil</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descrição do quiz"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="timeLimit">Tempo Limite (segundos)</Label>
                <Input
                  id="timeLimit"
                  type="number"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(Number(e.target.value))}
                  placeholder="120"
                />
              </div>
              
              {/* Questions */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Perguntas</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Pergunta
                  </Button>
                </div>
                
                {questions.map((q, index) => (
                  <Card key={index}>
                    <CardContent className="pt-4 space-y-4">
                      <div className="space-y-2">
                        <Label>Pergunta {index + 1}</Label>
                        <Input
                          value={q.question}
                          onChange={(e) => updateQuestion(index, 'question', e.target.value)}
                          placeholder="Digite a pergunta"
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        {q.options.map((option, optIndex) => (
                          <div key={optIndex} className="flex items-center gap-2">
                            <Input
                              value={option}
                              onChange={(e) => {
                                const newOptions = [...q.options];
                                newOptions[optIndex] = e.target.value;
                                updateQuestion(index, 'options', newOptions);
                              }}
                              placeholder={`Opção ${optIndex + 1}`}
                              className={q.correct === optIndex ? "ring-2 ring-green-500" : ""}
                            />
                            <Button
                              type="button"
                              variant={q.correct === optIndex ? "default" : "outline"}
                              size="sm"
                              onClick={() => updateQuestion(index, 'correct', optIndex)}
                            >
                              {q.correct === optIndex ? <CheckCircle className="h-4 w-4" /> : "Correta"}
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateQuiz}>
                  Criar Quiz
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quiz Performance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total de Quizzes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quizzes.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Completados Hoje</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {completions.filter(c => 
                new Date(c.completed_at).toDateString() === new Date().toDateString()
              ).length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Acerto Média</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {completions.length > 0 
                ? Math.round(completions.reduce((acc, c) => acc + c.score, 0) / completions.length)
                : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quizzes List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Quizzes Criados</CardTitle>
            <div className="flex gap-2">
              <Select value={selectedQuiz} onValueChange={setSelectedQuiz}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Ver respostas do quiz" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos os quizzes</SelectItem>
                  {quizzes.map((quiz) => (
                    <SelectItem key={quiz.id} value={quiz.id}>
                      {quiz.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {quizzes.map((quiz) => (
              <div key={quiz.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-medium">{quiz.title}</h3>
                    {getDifficultyBadge(quiz.difficulty)}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{quiz.description}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {quiz.time_limit}s
                    </span>
                    <span>{quiz.questions.length} perguntas</span>
                    <span>{getQuizCompletions(quiz.id).length} respostas</span>
                  </div>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>Editar</DropdownMenuItem>
                    <DropdownMenuItem>Ver Respostas</DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">Excluir</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quiz Results */}
      {selectedQuiz && (
        <Card>
          <CardHeader>
            <CardTitle>Respostas dos Usuários</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {getQuizCompletions(selectedQuiz).map((completion) => (
                <div key={completion.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div>
                    <h4 className="font-medium">{completion.profiles?.display_name || 'Usuário'}</h4>
                    <p className="text-sm text-muted-foreground">
                      {new Date(completion.completed_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      <Badge variant={completion.score >= 70 ? "default" : "secondary"}>
                        {completion.score}%
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {completion.correct_answers}/{completion.total_questions}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}