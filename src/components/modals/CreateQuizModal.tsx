import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Clock } from "lucide-react";
import { Quiz, QuizQuestion } from "@/hooks/useQuizzes";

interface CreateQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (quiz: Omit<Quiz, "id" | "created_by" | "created_at" | "updated_at">) => void;
}

export function CreateQuizModal({ isOpen, onClose, onSave }: CreateQuizModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeLimit, setTimeLimit] = useState(120); // 2 minutes default
  const [difficulty, setDifficulty] = useState<"fácil" | "médio" | "difícil">("fácil");
  const [questions, setQuestions] = useState<QuizQuestion[]>([
    {
      id: "1",
      question: "",
      alternatives: ["", "", "", ""],
      correctAnswer: 0
    }
  ]);

  const handleReset = () => {
    setTitle("");
    setDescription("");
    setTimeLimit(120);
    setDifficulty("fácil");
    setQuestions([{
      id: "1",
      question: "",
      alternatives: ["", "", "", ""],
      correctAnswer: 0
    }]);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleSave = () => {
    if (!title.trim()) return;
    
    const validQuestions = questions.filter(q => 
      q.question.trim() && 
      q.alternatives.every(alt => alt.trim()) &&
      q.alternatives.length >= 3
    );

    if (validQuestions.length === 0) return;

    const quiz: Omit<Quiz, "id" | "created_by" | "created_at" | "updated_at"> = {
      title: title.trim(),
      description: description.trim() || undefined,
      time_limit: timeLimit,
      difficulty,
      questions: validQuestions
    };

    onSave(quiz);
    handleReset();
  };

  const addQuestion = () => {
    const newQuestion: QuizQuestion = {
      id: (questions.length + 1).toString(),
      question: "",
      alternatives: ["", "", "", ""],
      correctAnswer: 0
    };
    setQuestions([...questions, newQuestion]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const updateQuestion = (index: number, field: keyof QuizQuestion, value: any) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index] = { ...updatedQuestions[index], [field]: value };
    setQuestions(updatedQuestions);
  };

  const updateAlternative = (questionIndex: number, altIndex: number, value: string) => {
    const updatedQuestions = [...questions];
    updatedQuestions[questionIndex].alternatives[altIndex] = value;
    setQuestions(updatedQuestions);
  };

  const addAlternative = (questionIndex: number) => {
    if (questions[questionIndex].alternatives.length < 5) {
      const updatedQuestions = [...questions];
      updatedQuestions[questionIndex].alternatives.push("");
      setQuestions(updatedQuestions);
    }
  };

  const removeAlternative = (questionIndex: number, altIndex: number) => {
    if (questions[questionIndex].alternatives.length > 3) {
      const updatedQuestions = [...questions];
      updatedQuestions[questionIndex].alternatives.splice(altIndex, 1);
      // Adjust correct answer if needed
      if (updatedQuestions[questionIndex].correctAnswer >= altIndex) {
        updatedQuestions[questionIndex].correctAnswer = Math.max(0, updatedQuestions[questionIndex].correctAnswer - 1);
      }
      setQuestions(updatedQuestions);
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
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gaming-surface border-border/50">
        <DialogHeader>
          <DialogTitle className="bg-gradient-neon bg-clip-text text-transparent">
            Criar Novo Quiz
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título do Quiz</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Fundamentos do React"
                className="bg-gaming-surface border-border/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição (opcional)</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descrição do quiz..."
                className="bg-gaming-surface border-border/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="difficulty">Dificuldade</Label>
              <Select value={difficulty} onValueChange={(value: any) => setDifficulty(value)}>
                <SelectTrigger className="bg-gaming-surface border-border/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fácil">Fácil</SelectItem>
                  <SelectItem value="médio">Médio</SelectItem>
                  <SelectItem value="difícil">Difícil</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timeLimit">Tempo Limite</Label>
              <div className="flex items-center space-x-2">
                <Input
                  id="timeLimit"
                  type="number"
                  min="30"
                  max="3600"
                  step="30"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(parseInt(e.target.value) || 120)}
                  className="bg-gaming-surface border-border/50"
                />
                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 mr-1" />
                  {formatTime(timeLimit)}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="flex items-center space-x-2">
                <Badge className="bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30">
                  {difficulty}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {questions.filter(q => q.question.trim()).length} perguntas
                </span>
              </div>
            </div>
          </div>

          {/* Questions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Perguntas</h3>
              <Button onClick={addQuestion} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Pergunta
              </Button>
            </div>

            {questions.map((question, questionIndex) => (
              <Card key={question.id} className="bg-gaming-surface/50 border-border/30">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Pergunta {questionIndex + 1}</CardTitle>
                    {questions.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeQuestion(questionIndex)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Pergunta</Label>
                    <Textarea
                      value={question.question}
                      onChange={(e) => updateQuestion(questionIndex, "question", e.target.value)}
                      placeholder="Digite sua pergunta aqui..."
                      className="bg-gaming-surface border-border/50 min-h-[80px]"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Alternativas</Label>
                      {question.alternatives.length < 5 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => addAlternative(questionIndex)}
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Adicionar
                        </Button>
                      )}
                    </div>
                    
                    {question.alternatives.map((alternative, altIndex) => (
                      <div key={altIndex} className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name={`correct-${questionIndex}`}
                          checked={question.correctAnswer === altIndex}
                          onChange={() => updateQuestion(questionIndex, "correctAnswer", altIndex)}
                          className="text-gaming-neon-blue"
                        />
                        <Input
                          value={alternative}
                          onChange={(e) => updateAlternative(questionIndex, altIndex, e.target.value)}
                          placeholder={`Alternativa ${altIndex + 1}`}
                          className="bg-gaming-surface border-border/50 flex-1"
                        />
                        {question.alternatives.length > 3 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeAlternative(questionIndex, altIndex)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    ))}
                    
                    <p className="text-xs text-muted-foreground">
                      Selecione a alternativa correta marcando o círculo ao lado
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-border/30">
            <Button variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSave}
              disabled={!title.trim() || !questions.some(q => q.question.trim() && q.alternatives.every(alt => alt.trim()))}
              className="bg-gaming-neon-blue/20 hover:bg-gaming-neon-blue/30 text-gaming-neon-blue border border-gaming-neon-blue/30"
            >
              Salvar Quiz
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}