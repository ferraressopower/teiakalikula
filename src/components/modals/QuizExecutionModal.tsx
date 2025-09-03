import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, CheckCircle, XCircle, ArrowLeft, Trophy, Timer } from "lucide-react";
import { Quiz } from "@/hooks/useQuizzes";
import { useQuizProgress } from "@/hooks/useQuizProgress";
import { useSubscription } from "@/hooks/useSubscription";
import { UpgradeModal } from "@/components/modals/UpgradeModal";

interface QuizExecutionModalProps {
  quiz: Quiz;
  isOpen: boolean;
  onClose: () => void;
}

interface QuizResult {
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  timeUsed: number;
  answers: number[];
}

type QuizState = "intro" | "playing" | "finished";

export function QuizExecutionModal({ quiz, isOpen, onClose }: QuizExecutionModalProps) {
  const [state, setState] = useState<QuizState>("intro");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(quiz.time_limit);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { completeQuiz, isQuizCompleted, getQuizResult } = useQuizProgress();
  const { subscription, monthlyQuizCount, incrementQuizCount } = useSubscription();

  // Timer effect
  useEffect(() => {
    if (state === "playing" && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            finishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [state, timeLeft]);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      handleReset();
    }
  }, [isOpen, quiz]);

  const handleReset = () => {
    setState("intro");
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setAnswers([]);
    setTimeLeft(quiz.time_limit);
    setResult(null);
  };

  const startQuiz = () => {
    if (subscription?.plan === 'free' && monthlyQuizCount >= 3) {
      setShowUpgrade(true);
      return;
    }
    setState("playing");
    setTimeLeft(quiz.time_limit);
  };

  const nextQuestion = () => {
    if (selectedAnswer !== null) {
      const newAnswers = [...answers, selectedAnswer];
      setAnswers(newAnswers);
      
      if (currentQuestion + 1 < quiz.questions.length) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
      } else {
        finishQuiz(newAnswers);
      }
    }
  };

  const finishQuiz = async (finalAnswers?: number[]) => {
    const quizAnswers = finalAnswers || answers;
    const correctCount = quiz.questions.reduce((count, question, index) => {
      return count + (quizAnswers[index] === question.correctAnswer ? 1 : 0);
    }, 0);

    const timeUsed = quiz.time_limit - timeLeft;
    const score = Math.round((correctCount / quiz.questions.length) * 100);

    const resultData = {
      score,
      correctAnswers: correctCount,
      totalQuestions: quiz.questions.length,
      timeUsed,
      answers: quizAnswers
    };

    setResult(resultData);

    // Check if this quiz was already completed this month (before saving)
    const existing = getQuizResult(quiz.id);
    const nowMonth = new Date().toISOString().slice(0, 7);
    const alreadyCountedThisMonth = existing ? (new Date(existing.completedAt).toISOString().slice(0, 7) === nowMonth) : false;

    // Save quiz completion to progress
    await completeQuiz({
      quizId: quiz.id,
      score,
      correctAnswers: correctCount,
      totalQuestions: quiz.questions.length,
      timeUsed,
      completedAt: new Date().toISOString()
    });

    // Increment monthly count when applicable
    if (subscription?.plan === 'free' && !alreadyCountedThisMonth) {
      await incrementQuizCount();
    }

    setState("finished");
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-gaming-neon-green";
    if (score >= 60) return "text-gaming-neon-blue";
    return "text-gaming-neon-purple";
  };

  const getScoreMessage = () => {
    return "Atividade concluída! 📚";
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl bg-gaming-surface border-border/50">
          {state === "intro" && (
            <>
              <DialogHeader>
                <DialogTitle className="bg-gradient-neon bg-clip-text text-transparent">
                  {quiz.title}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-6">
                {/* Quiz Info */}
                <Card className="bg-gaming-surface/50 border-border/30">
                  <CardContent className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-3">
                        <Timer className="h-5 w-5 text-gaming-neon-blue" />
                        <div>
                          <p className="font-medium">Tempo Limite</p>
                          <p className="text-sm text-muted-foreground">
                            {formatTime(quiz.time_limit)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <CheckCircle className="h-5 w-5 text-gaming-neon-green" />
                        <div>
                          <p className="font-medium">Perguntas</p>
                          <p className="text-sm text-muted-foreground">
                            {quiz.questions.length} questões
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-center">
                      <Badge className="bg-gaming-neon-purple/20 text-gaming-neon-purple border-gaming-neon-purple/30">
                        Dificuldade: {quiz.difficulty}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Instructions */}
                <div className="space-y-3">
                  <h3 className="font-semibold">Instruções:</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Você terá {formatTime(quiz.time_limit)} para completar todas as perguntas</li>
                    <li>• Selecione uma resposta antes de avançar para a próxima pergunta</li>
                    <li>• O quiz será finalizado automaticamente quando o tempo acabar</li>
                    <li>• Seu resultado será exibido ao final</li>
                  </ul>
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-3">
                  <Button variant="outline" onClick={handleClose}>
                    Cancelar
                  </Button>
                  <Button 
                    onClick={startQuiz}
                    className="bg-gaming-neon-green/20 hover:bg-gaming-neon-green/30 text-gaming-neon-green border border-gaming-neon-green/30"
                  >
                    Começar Quiz
                  </Button>
                </div>
              </div>
            </>
          )}

          {state === "playing" && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <DialogTitle className="bg-gradient-neon bg-clip-text text-transparent">
                    {quiz.title}
                  </DialogTitle>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Clock className={`h-4 w-4 ${timeLeft <= 30 ? 'text-red-500' : 'text-gaming-neon-blue'}`} />
                      <span className={`font-mono ${timeLeft <= 30 ? 'text-red-500' : 'text-gaming-neon-blue'}`}>
                        {formatTime(timeLeft)}
                      </span>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Pergunta {currentQuestion + 1} de {quiz.questions.length}</span>
                    <span>{Math.round(((currentQuestion + 1) / quiz.questions.length) * 100)}%</span>
                  </div>
                  <Progress value={((currentQuestion + 1) / quiz.questions.length) * 100} />
                </div>

                {/* Question */}
                <Card className="bg-gaming-surface/50 border-border/30">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {quiz.questions[currentQuestion].question}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {quiz.questions[currentQuestion].alternatives.map((alternative, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedAnswer(index)}
                        className={`w-full p-4 text-left rounded-lg border transition-all ${
                          selectedAnswer === index
                            ? 'border-gaming-neon-blue bg-gaming-neon-blue/10 text-gaming-neon-blue'
                            : 'border-border/50 bg-gaming-surface hover:border-gaming-neon-blue/50 hover:bg-gaming-surface/70'
                        }`}
                      >
                        <span className="font-medium mr-3">
                          {String.fromCharCode(65 + index)}.
                        </span>
                        {alternative}
                      </button>
                    ))}
                  </CardContent>
                </Card>

                {/* Actions */}
                <div className="flex justify-between">
                  <Button variant="outline" onClick={handleClose}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Sair
                  </Button>
                  <Button 
                    onClick={nextQuestion}
                    disabled={selectedAnswer === null}
                    className="bg-gaming-neon-blue/20 hover:bg-gaming-neon-blue/30 text-gaming-neon-blue border border-gaming-neon-blue/30"
                  >
                    {currentQuestion + 1 === quiz.questions.length ? 'Finalizar' : 'Próxima'}
                  </Button>
                </div>
              </div>
            </>
          )}

          {state === "finished" && result && (
            <>
              <DialogHeader>
                <DialogTitle className="text-center bg-gradient-neon bg-clip-text text-transparent">
                  Quiz Finalizado!
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-6">
                {/* Score */}
                <Card className="bg-gaming-surface/50 border-border/30">
                  <CardContent className="p-6 text-center space-y-4">
                    <Trophy className={`h-16 w-16 mx-auto ${getScoreColor(result.score)}`} />
                    <div>
                      <div className={`text-4xl font-bold ${getScoreColor(result.score)}`}>
                        {result.score}%
                      </div>
                      <p className="text-lg font-medium">
                        {getScoreMessage()}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <Card className="bg-gaming-surface/50 border-border/30">
                    <CardContent className="p-4 text-center">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 text-gaming-neon-green" />
                      <div className="text-2xl font-bold text-gaming-neon-green">
                        {result.correctAnswers}
                      </div>
                      <div className="text-sm text-muted-foreground">Acertos</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gaming-surface/50 border-border/30">
                    <CardContent className="p-4 text-center">
                      <XCircle className="h-8 w-8 mx-auto mb-2 text-gaming-neon-purple" />
                      <div className="text-2xl font-bold text-gaming-neon-purple">
                        {result.totalQuestions - result.correctAnswers}
                      </div>
                      <div className="text-sm text-muted-foreground">Erros</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gaming-surface/50 border-border/30">
                    <CardContent className="p-4 text-center">
                      <Clock className="h-8 w-8 mx-auto mb-2 text-gaming-neon-blue" />
                      <div className="text-2xl font-bold text-gaming-neon-blue">
                        {formatTime(result.timeUsed)}
                      </div>
                      <div className="text-sm text-muted-foreground">Tempo</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Actions */}
                <div className="flex justify-center">
                  <Button variant="outline" onClick={handleClose}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Voltar ao Aprendizado
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <UpgradeModal 
        isOpen={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        reason="Você atingiu o limite de 3 quizzes no plano gratuito. Faça o upgrade para continuar."
      />
    </>
  );
}