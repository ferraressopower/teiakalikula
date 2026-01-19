import { useState } from 'react';
import { CourseModule, CourseLesson } from '@/hooks/useCourseDetail';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronRight, Play, CheckCircle2, Lock, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ModuleListProps {
  modules: CourseModule[];
  currentLessonId: string | undefined;
  onSelectLesson: (lesson: CourseLesson) => void;
}

export function ModuleList({ modules, currentLessonId, onSelectLesson }: ModuleListProps) {
  const [openModules, setOpenModules] = useState<string[]>(
    modules.length > 0 ? [modules[0].id] : []
  );

  const toggleModule = (moduleId: string) => {
    setOpenModules(prev =>
      prev.includes(moduleId)
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  return (
    <Card className="bg-card border-border sticky top-20">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Conteúdo do Curso</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-20rem)]">
          <div className="space-y-1 px-4 pb-4">
            {modules.map((module, moduleIndex) => {
              const isOpen = openModules.includes(module.id);
              const completedLessons = module.lessons.filter(l => l.completed).length;
              const totalLessons = module.lessons.length;

              return (
                <Collapsible
                  key={module.id}
                  open={isOpen}
                  onOpenChange={() => toggleModule(module.id)}
                >
                  <CollapsibleTrigger className="w-full">
                    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      )}
                      <div className="flex-1 text-left">
                        <p className="font-medium text-sm">{module.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {completedLessons}/{totalLessons} aulas
                        </p>
                      </div>
                      {completedLessons === totalLessons && totalLessons > 0 && (
                        <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                      )}
                    </div>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <div className="ml-7 space-y-1 border-l border-border pl-4">
                      {module.lessons.map((lesson, lessonIndex) => {
                        const isCurrentLesson = lesson.id === currentLessonId;
                        const isCompleted = lesson.completed;

                        return (
                          <button
                            key={lesson.id}
                            onClick={() => onSelectLesson(lesson)}
                            className={cn(
                              "w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors",
                              isCurrentLesson
                                ? "bg-primary/10 text-primary"
                                : "hover:bg-muted/50"
                            )}
                          >
                            <div className="flex-shrink-0">
                              {isCompleted ? (
                                <CheckCircle2 className="h-4 w-4 text-primary" />
                              ) : isCurrentLesson ? (
                                <Play className="h-4 w-4 text-primary fill-primary" />
                              ) : (
                                <Play className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={cn(
                                "text-sm truncate",
                                isCompleted && "text-muted-foreground line-through"
                              )}>
                                {lesson.title}
                              </p>
                              {lesson.duration_minutes && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {lesson.duration_minutes} min
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}

            {modules.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>Nenhum módulo disponível ainda.</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
