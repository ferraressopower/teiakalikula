import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, BookOpen, Plus, Play, CheckCircle } from "lucide-react";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { useQuizProgress } from "@/hooks/useQuizProgress";
import { CreateQuizModal } from "./modals/CreateQuizModal";
import { QuizExecutionModal } from "./modals/QuizExecutionModal";

export interface Quiz {
  id: string;
  title: string;
  timeLimit: number; // in seconds
  difficulty: "fácil" | "médio" | "difícil";
  questionCount: number;
  questions: QuizQuestion[];
  createdAt: string;
  createdBy: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  alternatives: string[];
  correctAnswer: number; // index of the correct alternative
}

// Mock data
const mockQuizzes: Quiz[] = [
  {
    id: "1",
    title: "Fundamentos do React",
    timeLimit: 120, // 2 minutes
    difficulty: "fácil",
    questionCount: 5,
    questions: [
      {
        id: "q1",
        question: "O que é JSX?",
        alternatives: [
          "Uma extensão de sintaxe para JavaScript",
          "Uma biblioteca de CSS",
          "Um framework backend",
          "Uma ferramenta de build"
        ],
        correctAnswer: 0
      },
      {
        id: "q2",
        question: "Como você cria um componente funcional em React?",
        alternatives: [
          "class Component extends React.Component",
          "function Component() { return <div />; }",
          "new React.Component()",
          "React.createComponent()"
        ],
        correctAnswer: 1
      },
      {
        id: "q3",
        question: "O que é useState?",
        alternatives: [
          "Um método para fazer requisições HTTP",
          "Um hook para gerenciar estado local",
          "Uma função para criar componentes",
          "Uma biblioteca de roteamento"
        ],
        correctAnswer: 1
      },
      {
        id: "q4",
        question: "Como você passa dados para um componente filho?",
        alternatives: [
          "Através de state",
          "Através de props",
          "Através de context",
          "Através de refs"
        ],
        correctAnswer: 1
      },
      {
        id: "q5",
        question: "O que é useEffect?",
        alternatives: [
          "Um hook para efeitos colaterais",
          "Uma função para criar eventos",
          "Um método de renderização",
          "Uma biblioteca de animações"
        ],
        correctAnswer: 0
      }
    ],
    createdAt: "2024-01-15",
    createdBy: "Admin"
  },
  {
    id: "2",
    title: "JavaScript Avançado",
    timeLimit: 180, // 3 minutes
    difficulty: "médio",
    questionCount: 4,
    questions: [
      {
        id: "q1",
        question: "O que é closure em JavaScript?",
        alternatives: [
          "Uma função que tem acesso ao escopo externo",
          "Um método de otimização",
          "Uma forma de declarar variáveis",
          "Um tipo de loop"
        ],
        correctAnswer: 0
      },
      {
        id: "q2",
        question: "Qual a diferença entre let e var?",
        alternatives: [
          "Não há diferença",
          "let tem escopo de bloco, var tem escopo de função",
          "var é mais recente que let",
          "let é mais rápido que var"
        ],
        correctAnswer: 1
      },
      {
        id: "q3",
        question: "O que é hoisting?",
        alternatives: [
          "Uma forma de organizar código",
          "Elevação de declarações para o topo do escopo",
          "Um padrão de design",
          "Uma técnica de otimização"
        ],
        correctAnswer: 1
      },
      {
        id: "q4",
        question: "O que é uma Promise?",
        alternatives: [
          "Um tipo de variável",
          "Uma função assíncrona",
          "Um objeto que representa uma operação assíncrona",
          "Um método de loop"
        ],
        correctAnswer: 2
      }
    ],
    createdAt: "2024-01-10",
    createdBy: "Admin"
  },
  {
    id: "3",
    title: "TypeScript Essentials",
    timeLimit: 240, // 4 minutes
    difficulty: "difícil",
    questionCount: 6,
    questions: [
      {
        id: "q1",
        question: "O que são tipos de união em TypeScript?",
        alternatives: [
          "Tipos que combinam múltiplos tipos com |",
          "Tipos que herdam de outros tipos",
          "Tipos que são undefined",
          "Tipos que são apenas strings"
        ],
        correctAnswer: 0
      },
      {
        id: "q2",
        question: "O que é um generic em TypeScript?",
        alternatives: [
          "Um tipo específico",
          "Um tipo que pode trabalhar com múltiplos tipos",
          "Uma função especial",
          "Uma classe abstrata"
        ],
        correctAnswer: 1
      },
      {
        id: "q3",
        question: "Como você define uma interface em TypeScript?",
        alternatives: [
          "class Interface { }",
          "interface Interface { }",
          "type Interface = { }",
          "Tanto B quanto C estão corretas"
        ],
        correctAnswer: 3
      },
      {
        id: "q4",
        question: "O que é type assertion?",
        alternatives: [
          "Uma forma de verificar tipos em runtime",
          "Uma forma de dizer ao compilador o tipo de uma variável",
          "Uma forma de criar tipos",
          "Uma forma de deletar tipos"
        ],
        correctAnswer: 1
      },
      {
        id: "q5",
        question: "O que são decorators em TypeScript?",
        alternatives: [
          "Funções que modificam classes ou métodos",
          "Tipos especiais",
          "Comentários especiais",
          "Imports especiais"
        ],
        correctAnswer: 0
      },
      {
        id: "q6",
        question: "O que é o tipo 'never' em TypeScript?",
        alternatives: [
          "Um tipo que nunca foi definido",
          "Um tipo que representa valores que nunca ocorrem",
          "Um tipo que é sempre undefined",
          "Um tipo que é sempre null"
        ],
        correctAnswer: 1
      }
    ],
    createdAt: "2024-01-05",
    createdBy: "Admin"
  }
];

export function QuizGallery() {
  const [quizzes, setQuizzes] = useState<Quiz[]>(mockQuizzes);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const { permissions } = useUserPermissions();
  const { isQuizCompleted, getQuizResult } = useQuizProgress();

  const handleCreateQuiz = (newQuiz: Omit<Quiz, "id" | "createdAt" | "createdBy">) => {
    const quiz: Quiz = {
      ...newQuiz,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString().split('T')[0],
      createdBy: "Admin"
    };
    setQuizzes([quiz, ...quizzes]);
    setIsCreateModalOpen(false);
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.filter(quiz => !isQuizCompleted(quiz.id)).map((quiz) => (
            <Card 
              key={quiz.id} 
              className="bg-gaming-surface border-border/50 hover:border-gaming-neon-blue/60 hover:shadow-neon hover:scale-105 transition-all duration-300 cursor-pointer group"
              onClick={() => setSelectedQuiz(quiz)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between mb-2">
                  <Badge className={`border ${getDifficultyColor(quiz.difficulty)}`}>
                    {quiz.difficulty}
                  </Badge>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatTime(quiz.timeLimit)}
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
                    {quiz.questionCount} perguntas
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

        {quizzes.filter(quiz => !isQuizCompleted(quiz.id)).length === 0 && (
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
          onClose={() => setSelectedQuiz(null)}
        />
      )}
    </>
  );
}