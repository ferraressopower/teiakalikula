import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCourseContent } from '@/hooks/useCourseContent';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  GripVertical, 
  Video, 
  FileText,
  Eye,
  EyeOff,
  Loader2,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

interface ManageCourseContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseId: string;
  onContentUpdated: () => void;
}

interface Module {
  id: string;
  title: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  content: string | null;
  duration_minutes: number | null;
  display_order: number;
  is_active: boolean;
  is_free: boolean;
}

export function ManageCourseContentModal({ 
  isOpen, 
  onClose, 
  courseId, 
  onContentUpdated 
}: ManageCourseContentModalProps) {
  const [modules, setModules] = useState<Module[]>([]);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [editingLesson, setEditingLesson] = useState<{ lesson: Lesson; moduleId: string } | null>(null);
  const [isCreatingModule, setIsCreatingModule] = useState(false);
  const [isCreatingLesson, setIsCreatingLesson] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const {
    loading,
    createModule,
    updateModule,
    deleteModule,
    createLesson,
    updateLesson,
    deleteLesson,
    reorderModules,
    reorderLessons,
    fetchAllModulesWithLessons
  } = useCourseContent(courseId);

  // Module form state
  const [moduleForm, setModuleForm] = useState({
    title: '',
    description: '',
    is_active: true
  });

  // Lesson form state
  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    video_url: '',
    content: '',
    duration_minutes: '',
    is_active: true,
    is_free: false
  });

  const loadModules = async () => {
    setLoadingData(true);
    const data = await fetchAllModulesWithLessons();
    setModules(data);
    setLoadingData(false);
  };

  useEffect(() => {
    if (isOpen) {
      loadModules();
    }
  }, [isOpen, courseId]);

  const toggleModuleExpanded = (moduleId: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  const resetModuleForm = () => {
    setModuleForm({ title: '', description: '', is_active: true });
  };

  const resetLessonForm = () => {
    setLessonForm({
      title: '',
      description: '',
      video_url: '',
      content: '',
      duration_minutes: '',
      is_active: true,
      is_free: false
    });
  };

  // Module handlers
  const handleCreateModule = async () => {
    if (!moduleForm.title.trim()) return;

    const maxOrder = modules.length > 0 ? Math.max(...modules.map(m => m.display_order)) : 0;
    const result = await createModule({
      title: moduleForm.title,
      description: moduleForm.description,
      display_order: maxOrder + 1,
      is_active: moduleForm.is_active
    });

    if (result) {
      await loadModules();
      onContentUpdated();
      setIsCreatingModule(false);
      resetModuleForm();
    }
  };

  const handleUpdateModule = async () => {
    if (!editingModule || !moduleForm.title.trim()) return;

    const success = await updateModule(editingModule.id, {
      title: moduleForm.title,
      description: moduleForm.description,
      is_active: moduleForm.is_active
    });

    if (success) {
      await loadModules();
      onContentUpdated();
      setEditingModule(null);
      resetModuleForm();
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    if (!confirm('Tem certeza que deseja excluir este módulo e todas as suas aulas?')) return;

    const success = await deleteModule(moduleId);
    if (success) {
      await loadModules();
      onContentUpdated();
    }
  };

  const handleMoveModule = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= modules.length) return;

    const newModules = [...modules];
    [newModules[index], newModules[newIndex]] = [newModules[newIndex], newModules[index]];
    
    await reorderModules(newModules.map(m => m.id));
    await loadModules();
    onContentUpdated();
  };

  // Lesson handlers
  const handleCreateLesson = async (moduleId: string) => {
    if (!lessonForm.title.trim()) return;

    const module = modules.find(m => m.id === moduleId);
    const maxOrder = module?.lessons.length ? Math.max(...module.lessons.map(l => l.display_order)) : 0;

    const result = await createLesson(moduleId, {
      title: lessonForm.title,
      description: lessonForm.description,
      video_url: lessonForm.video_url,
      content: lessonForm.content,
      duration_minutes: lessonForm.duration_minutes ? parseInt(lessonForm.duration_minutes) : null,
      display_order: maxOrder + 1,
      is_active: lessonForm.is_active,
      is_free: lessonForm.is_free
    });

    if (result) {
      await loadModules();
      onContentUpdated();
      setIsCreatingLesson(null);
      resetLessonForm();
    }
  };

  const handleUpdateLesson = async () => {
    if (!editingLesson || !lessonForm.title.trim()) return;

    const success = await updateLesson(editingLesson.lesson.id, {
      title: lessonForm.title,
      description: lessonForm.description,
      video_url: lessonForm.video_url,
      content: lessonForm.content,
      duration_minutes: lessonForm.duration_minutes ? parseInt(lessonForm.duration_minutes) : null,
      is_active: lessonForm.is_active,
      is_free: lessonForm.is_free
    });

    if (success) {
      await loadModules();
      onContentUpdated();
      setEditingLesson(null);
      resetLessonForm();
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta aula?')) return;

    const success = await deleteLesson(lessonId);
    if (success) {
      await loadModules();
      onContentUpdated();
    }
  };

  const handleMoveLesson = async (moduleId: string, index: number, direction: 'up' | 'down') => {
    const module = modules.find(m => m.id === moduleId);
    if (!module) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= module.lessons.length) return;

    const newLessons = [...module.lessons];
    [newLessons[index], newLessons[newIndex]] = [newLessons[newIndex], newLessons[index]];
    
    await reorderLessons(newLessons.map(l => l.id));
    await loadModules();
    onContentUpdated();
  };

  const startEditModule = (module: Module) => {
    setEditingModule(module);
    setModuleForm({
      title: module.title,
      description: module.description || '',
      is_active: module.is_active
    });
  };

  const startEditLesson = (lesson: Lesson, moduleId: string) => {
    setEditingLesson({ lesson, moduleId });
    setLessonForm({
      title: lesson.title,
      description: lesson.description || '',
      video_url: lesson.video_url || '',
      content: lesson.content || '',
      duration_minutes: lesson.duration_minutes?.toString() || '',
      is_active: lesson.is_active,
      is_free: lesson.is_free
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Gerenciar Conteúdo do Curso
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          {loadingData ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {/* Create Module Button */}
              {!isCreatingModule && !editingModule && (
                <Button
                  onClick={() => setIsCreatingModule(true)}
                  className="w-full"
                  variant="outline"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Módulo
                </Button>
              )}

              {/* Create/Edit Module Form */}
              {(isCreatingModule || editingModule) && (
                <div className="bg-muted/50 rounded-lg p-4 space-y-4 border border-border">
                  <h3 className="font-medium">
                    {editingModule ? 'Editar Módulo' : 'Novo Módulo'}
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="moduleTitle">Título do Módulo</Label>
                      <Input
                        id="moduleTitle"
                        value={moduleForm.title}
                        onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
                        placeholder="Ex: Introdução ao Curso"
                      />
                    </div>
                    <div>
                      <Label htmlFor="moduleDesc">Descrição (opcional)</Label>
                      <Textarea
                        id="moduleDesc"
                        value={moduleForm.description}
                        onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })}
                        placeholder="Descreva o conteúdo deste módulo..."
                        rows={2}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={moduleForm.is_active}
                        onCheckedChange={(checked) => setModuleForm({ ...moduleForm, is_active: checked })}
                      />
                      <Label>Módulo ativo</Label>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={editingModule ? handleUpdateModule : handleCreateModule}
                      disabled={loading || !moduleForm.title.trim()}
                    >
                      {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      {editingModule ? 'Salvar' : 'Criar Módulo'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsCreatingModule(false);
                        setEditingModule(null);
                        resetModuleForm();
                      }}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}

              {/* Modules List */}
              {modules.map((module, moduleIndex) => (
                <Collapsible
                  key={module.id}
                  open={expandedModules.has(module.id)}
                  onOpenChange={() => toggleModuleExpanded(module.id)}
                >
                  <div className="border border-border rounded-lg overflow-hidden">
                    {/* Module Header */}
                    <div className="bg-card p-4 flex items-center gap-3">
                      <div className="flex flex-col gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={(e) => { e.stopPropagation(); handleMoveModule(moduleIndex, 'up'); }}
                          disabled={moduleIndex === 0}
                        >
                          <ArrowUp className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={(e) => { e.stopPropagation(); handleMoveModule(moduleIndex, 'down'); }}
                          disabled={moduleIndex === modules.length - 1}
                        >
                          <ArrowDown className="h-3 w-3" />
                        </Button>
                      </div>

                      <CollapsibleTrigger className="flex-1 flex items-center gap-3 text-left">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{module.title}</span>
                            {!module.is_active && (
                              <span className="text-xs bg-muted px-2 py-0.5 rounded">Inativo</span>
                            )}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {module.lessons.length} aula{module.lessons.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                        {expandedModules.has(module.id) ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </CollapsibleTrigger>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => startEditModule(module)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteModule(module.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Module Lessons */}
                    <CollapsibleContent>
                      <div className="bg-muted/30 border-t border-border">
                        {/* Lessons List */}
                        {module.lessons.map((lesson, lessonIndex) => (
                          <div
                            key={lesson.id}
                            className="flex items-center gap-3 p-3 border-b border-border/50 last:border-b-0"
                          >
                            <div className="flex flex-col gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5"
                                onClick={() => handleMoveLesson(module.id, lessonIndex, 'up')}
                                disabled={lessonIndex === 0}
                              >
                                <ArrowUp className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5"
                                onClick={() => handleMoveLesson(module.id, lessonIndex, 'down')}
                                disabled={lessonIndex === module.lessons.length - 1}
                              >
                                <ArrowDown className="h-3 w-3" />
                              </Button>
                            </div>

                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                {lesson.video_url ? (
                                  <Video className="h-4 w-4 text-primary" />
                                ) : (
                                  <FileText className="h-4 w-4 text-muted-foreground" />
                                )}
                                <span className="text-sm font-medium">{lesson.title}</span>
                                {lesson.is_free && (
                                  <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">
                                    Gratuita
                                  </span>
                                )}
                                {!lesson.is_active && (
                                  <EyeOff className="h-3 w-3 text-muted-foreground" />
                                )}
                              </div>
                              {lesson.duration_minutes && (
                                <span className="text-xs text-muted-foreground">
                                  {lesson.duration_minutes} min
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => startEditLesson(lesson, module.id)}
                              >
                                <Edit2 className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleDeleteLesson(lesson.id)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}

                      {/* Add Lesson Button or Form */}
                      {isCreatingLesson === module.id || (editingLesson && editingLesson.moduleId === module.id) ? (
                        <div className="p-4 space-y-4 bg-background/50 max-h-[400px] overflow-y-auto">
                            <h4 className="font-medium text-sm">
                              {editingLesson ? 'Editar Aula' : 'Nova Aula'}
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <Label htmlFor="lessonTitle">Título da Aula</Label>
                                <Input
                                  id="lessonTitle"
                                  value={lessonForm.title}
                                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                                  placeholder="Ex: Boas-vindas"
                                />
                              </div>
                              <div>
                                <Label htmlFor="lessonDuration">Duração (minutos)</Label>
                                <Input
                                  id="lessonDuration"
                                  type="number"
                                  value={lessonForm.duration_minutes}
                                  onChange={(e) => setLessonForm({ ...lessonForm, duration_minutes: e.target.value })}
                                  placeholder="Ex: 10"
                                />
                              </div>
                            </div>
                            <div>
                              <Label htmlFor="lessonDesc">Descrição</Label>
                              <Textarea
                                id="lessonDesc"
                                value={lessonForm.description}
                                onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                                placeholder="Descreva o conteúdo desta aula..."
                                rows={2}
                              />
                            </div>
                            <div>
                              <Label htmlFor="lessonVideo">URL do Vídeo (YouTube, Vimeo ou direto)</Label>
                              <Input
                                id="lessonVideo"
                                value={lessonForm.video_url}
                                onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })}
                                placeholder="https://www.youtube.com/watch?v=..."
                              />
                            </div>
                            <div>
                              <Label htmlFor="lessonContent">Material Complementar (opcional)</Label>
                              <Textarea
                                id="lessonContent"
                                value={lessonForm.content}
                                onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                                placeholder="Texto adicional, links úteis, exercícios..."
                                rows={3}
                              />
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="flex items-center gap-2">
                                <Switch
                                  checked={lessonForm.is_active}
                                  onCheckedChange={(checked) => setLessonForm({ ...lessonForm, is_active: checked })}
                                />
                                <Label>Ativa</Label>
                              </div>
                              <div className="flex items-center gap-2">
                                <Switch
                                  checked={lessonForm.is_free}
                                  onCheckedChange={(checked) => setLessonForm({ ...lessonForm, is_free: checked })}
                                />
                                <Label>Aula gratuita (preview)</Label>
                              </div>
                            </div>
                          <div className="flex gap-2 sticky bottom-0 bg-background/50 pt-2 pb-1">
                            <Button
                              onClick={editingLesson ? handleUpdateLesson : () => handleCreateLesson(module.id)}
                              disabled={loading || !lessonForm.title.trim()}
                              size="sm"
                            >
                              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                              {editingLesson ? 'Salvar' : 'Criar Aula'}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setIsCreatingLesson(null);
                                setEditingLesson(null);
                                resetLessonForm();
                              }}
                            >
                              Cancelar
                            </Button>
                          </div>
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            className="w-full justify-start text-muted-foreground hover:text-foreground"
                            onClick={() => {
                              setIsCreatingLesson(module.id);
                              resetLessonForm();
                            }}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Adicionar Aula
                          </Button>
                        )}
                      </div>
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              ))}

              {modules.length === 0 && !isCreatingModule && (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhum módulo criado ainda.</p>
                  <p className="text-sm">Clique em "Adicionar Módulo" para começar.</p>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
