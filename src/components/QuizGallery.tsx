import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, BookOpen, Plus, Play, CheckCircle, X } from "lucide-react";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { useQuizProgress } from "@/hooks/useQuizProgress";
import { useQuizzes, Quiz, QuizQuestion } from "@/hooks/useQuizzes";
import { CreateQuizModal } from "./modals/CreateQuizModal";
import { QuizExecutionModal } from "./modals/QuizExecutionModal";
import { useToast } from "@/hooks/use-toast";

// Re-export interfaces for compatibility
export type { Quiz, QuizQuestion };

export function QuizGallery() {
  const { quizzes, loading, createQuiz, deleteQuiz, refetch } = useQuizzes();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const { permissions } = useUserPermissions();
  const { isQuizCompleted, getQuizResult, completedQuizzes } = useQuizProgress();
  const { toast } = useToast();

  const handleCreateQuiz = async (newQuiz: Omit<Quiz, "id" | "created_by" | "created_at" | "updated_at">) => {
    try {
      console.log('Starting quiz creation process...');
      const quiz = await createQuiz(newQuiz);
      
      if (quiz) {
        console.log('Quiz created successfully, closing modal and refreshing list...');
        setIsCreateModalOpen(false);
        await refetch(); // Refresh the quiz list after creation
        
        toast({
          title: "Quiz criado com sucesso!",
          description: `O quiz "${quiz.title}" foi criado e está disponível para todos os usuários.`,
        });
      } else {
        throw new Error('Falha ao criar o quiz');
      }
    } catch (error) {
      console.error('Erro ao criar quiz:', error);
      toast({
        title: "Erro ao criar quiz",
        description: "Ocorreu um erro ao salvar o quiz. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteQuiz = async (quizId: string, quizTitle: string) => {
    try {
      await deleteQuiz(quizId);
      toast({
        title: "Quiz excluído com sucesso!",
        description: `O quiz "${quizTitle}" foi removido.`,
      });
    } catch (error) {
      console.error('Erro ao excluir quiz:', error);
      toast({
        title: "Erro ao excluir quiz",
        description: "Ocorreu um erro ao excluir o quiz. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "fácil":
        return "bg-gaming-neon-green/20 text-gaming-neon-green border-gaming-neon-green/30";
      case "médio":
        return "bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30";
      case "difícil":
        return "bg-gaming-neon-purple/20 text-gaming-neon-purple border-gaming-neon-purple/30";
      default:
        return "bg-primary/20 text-primary border-primary/30";
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (minutes > 0 && remainingSeconds > 0) {
      return `${minutes}min ${remainingSeconds}s`;
    } else if (minutes > 0) {
      return `${minutes}min`;
    } else {
      return `${remainingSeconds}s`;
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-neon bg-clip-text text-transparent">
              Quizzes Interativos
            </h2>
            <p className="text-muted-foreground">
              Teste seus conhecimentos com nossos quizzes gamificados
            </p>
          </div>
          
          {permissions.isAdmin && (
            <Button 
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-gaming-neon-green/20 hover:bg-gaming-neon-green/30 text-gaming-neon-green border border-gaming-neon-green/30"
            >
              <Plus className="h-4 w-4 mr-2" />
              Criar Quiz
            </Button>
          )}
        </div>

        {/* Quiz Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="bg-gaming-surface border-border/50 animate-pulse">
                <CardHeader className="pb-3">
                  <div className="h-4 bg-muted rounded w-1/3 mb-2"></div>
                  <div className="h-6 bg-muted rounded w-2/3"></div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="h-4 bg-muted rounded w-1/2 mb-3"></div>
                  <div className="h-8 bg-muted rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.length > 0 && quizzes.filter(quiz => !isQuizCompleted(quiz.id)).map((quiz) => (
            <Card 
              key={quiz.id} 
              className="bg-gaming-surface border-border/50 hover:border-gaming-neon-blue/60 hover:shadow-neon hover:scale-105 transition-all duration-300 cursor-pointer group relative"
              onClick={() => setSelectedQuiz(quiz)}
            >
              {permissions.isAdmin && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="absolute top-2 right-2 z-10 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/20 hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteQuiz(quiz.id, quiz.title);
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between mb-2">
                  <Badge className={`border ${getDifficultyColor(quiz.difficulty)}`}>
                    {quiz.difficulty}
                  </Badge>
                <div className="flex items-center text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatTime(quiz.time_limit)}
                  </div>
                </div>
                <CardTitle className="text-lg group-hover:text-gaming-neon-blue transition-colors">
                  {quiz.title}
                </CardTitle>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <BookOpen className="h-4 w-4 mr-1" />
                    {quiz.questions.length} perguntas
                  </div>
                  
                  <Button 
                    size="sm" 
                    className="w-full group-hover:bg-gaming-neon-blue/20 group-hover:text-gaming-neon-blue transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedQuiz(quiz);
                    }}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Começar Quiz
                  </Button>
                </div>
              </CardContent>
              </Card>
            ))}
          </div>
        )}

        {(!loading && quizzes.filter(quiz => !isQuizCompleted(quiz.id)).length === 0) && (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {quizzes.length === 0 ? "Nenhum quiz disponível" : "Todos os quizzes concluídos! 🎉"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {quizzes.length === 0 
                ? (permissions.isAdmin 
                    ? "Crie o primeiro quiz para começar!" 
                    : "Aguarde novos quizzes serem criados pelos administradores.")
                : "Parabéns! Você completou todos os quizzes disponíveis."
              }
            </p>
            {permissions.isAdmin && quizzes.length === 0 && (
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeiro Quiz
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateQuizModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleCreateQuiz}
      />

      {selectedQuiz && (
        <QuizExecutionModal
          quiz={selectedQuiz}
          isOpen={!!selectedQuiz}
          onClose={() => {
            setSelectedQuiz(null);
            // Force re-render after quiz completion by triggering completedQuizzes update
          }}
        />
      )}
    </>
  );
}