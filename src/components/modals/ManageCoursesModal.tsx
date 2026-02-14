import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, ChevronUp, ChevronDown, Gift, Layers } from 'lucide-react';
import { useMemberArea, Course, CoursePhase } from '@/hooks/useMemberArea';
import { ImageUploadField } from '@/components/ImageUploadField';
import { COURSE_DIMENSIONS } from '@/utils/imageUpload';

interface ManageCoursesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ManageCoursesModal({ isOpen, onClose }: ManageCoursesModalProps) {
  const {
    fetchAllCoursesAdmin, fetchAllPhasesAdmin,
    createCourse, updateCourse, deleteCourse,
    createPhase, updatePhase, deletePhase
  } = useMemberArea();

  const [courses, setCourses] = useState<Course[]>([]);
  const [phases, setPhases] = useState<CoursePhase[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPhaseTitle, setNewPhaseTitle] = useState('');
  const [editingPhaseTitles, setEditingPhaseTitles] = useState<Record<string, string>>({});
  const [editingCourseTitles, setEditingCourseTitles] = useState<Record<string, string>>({});
  const [editingCourseDescriptions, setEditingCourseDescriptions] = useState<Record<string, string>>({});
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    cover_image: '',
    is_active: true,
    is_free: false,
    display_order: 0,
    phase_id: '' as string | null
  });

  useEffect(() => {
    if (isOpen) loadData();
  }, [isOpen]);

  const loadData = async () => {
    setLoading(true);
    const [coursesData, phasesData] = await Promise.all([
      fetchAllCoursesAdmin(),
      fetchAllPhasesAdmin()
    ]);
    const sortedCourses = coursesData.sort((a, b) => a.display_order - b.display_order);
    const sortedPhases = phasesData.sort((a, b) => a.display_order - b.display_order);
    setCourses(sortedCourses);
    setPhases(sortedPhases);
    const titles: Record<string, string> = {};
    sortedPhases.forEach(p => { titles[p.id] = p.title; });
    setEditingPhaseTitles(titles);
    const cTitles: Record<string, string> = {};
    const cDescs: Record<string, string> = {};
    sortedCourses.forEach(c => { cTitles[c.id] = c.title; cDescs[c.id] = c.description || ''; });
    setEditingCourseTitles(cTitles);
    setEditingCourseDescriptions(cDescs);
    if (phasesData.length > 0 && !newCourse.phase_id) {
      setNewCourse(prev => ({ ...prev, phase_id: phasesData[0].id }));
    }
    setLoading(false);
  };

  // Phase handlers
  const handleCreatePhase = async () => {
    if (!newPhaseTitle.trim()) return;
    await createPhase(newPhaseTitle.trim());
    setNewPhaseTitle('');
    loadData();
  };

  const handleDeletePhase = async (id: string) => {
    if (confirm('Excluir esta fase? Os cursos serão desvinculados.')) {
      await deletePhase(id);
      loadData();
    }
  };

  const handleReorderPhase = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= phases.length) return;
    const current = phases[index];
    const swap = phases[newIndex];
    await Promise.all([
      updatePhase(current.id, { display_order: swap.display_order }),
      updatePhase(swap.id, { display_order: current.display_order })
    ]);
    loadData();
  };

  // Course handlers
  const handleCreateCourse = async () => {
    if (!newCourse.title) return;
    const phaseId = newCourse.phase_id || (phases.length > 0 ? phases[0].id : null);
    await createCourse({
      ...newCourse,
      phase_id: phaseId,
      display_order: courses.length + 1
    });
    setNewCourse({
      title: '', description: '', cover_image: '',
      is_active: true, is_free: false, display_order: 0,
      phase_id: phases.length > 0 ? phases[0].id : null
    });
    loadData();
  };

  const handleUpdateCourse = async (id: string, updates: Partial<Course>) => {
    await updateCourse(id, updates);
    loadData();
  };

  const handleDeleteCourse = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este curso?')) {
      await deleteCourse(id);
      loadData();
    }
  };

  const handleReorderCourse = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= courses.length) return;
    const current = courses[index];
    const swap = courses[newIndex];
    await Promise.all([
      updateCourse(current.id, { display_order: swap.display_order }),
      updateCourse(swap.id, { display_order: current.display_order })
    ]);
    loadData();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gerenciar Cursos</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Phases Management */}
          <Card className="p-4">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <Layers className="h-4 w-4" />
              Fases de Cursos
            </h3>
            <div className="flex gap-2 mb-3">
              <Input
                value={newPhaseTitle}
                onChange={(e) => setNewPhaseTitle(e.target.value)}
                placeholder="Título da nova fase"
                className="flex-1"
              />
              <Button onClick={handleCreatePhase} disabled={!newPhaseTitle.trim()} size="sm">
                <Plus className="h-4 w-4 mr-1" /> Criar
              </Button>
            </div>
            {phases.length > 0 && (
              <div className="space-y-2">
                {phases.map((phase, index) => (
                  <div key={phase.id} className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
                    <div className="flex flex-col gap-0.5">
                      <Button variant="ghost" size="icon" className="h-6 w-6"
                        onClick={() => handleReorderPhase(index, 'up')} disabled={index === 0}>
                        <ChevronUp className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-6 w-6"
                        onClick={() => handleReorderPhase(index, 'down')} disabled={index === phases.length - 1}>
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                    </div>
                    <Input
                      value={editingPhaseTitles[phase.id] ?? phase.title}
                      onChange={(e) => setEditingPhaseTitles(prev => ({ ...prev, [phase.id]: e.target.value }))}
                      onBlur={() => {
                        const newTitle = editingPhaseTitles[phase.id];
                        if (newTitle && newTitle !== phase.title) {
                          updatePhase(phase.id, { title: newTitle });
                        }
                      }}
                      className="flex-1 h-8 text-sm"
                    />
                    <div className="flex items-center gap-1">
                      <Switch
                        checked={phase.is_active}
                        onCheckedChange={(checked) => updatePhase(phase.id, { is_active: checked })}
                      />
                      <span className="text-xs text-muted-foreground w-12">
                        {phase.is_active ? 'Ativa' : 'Inativa'}
                      </span>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"
                      onClick={() => handleDeletePhase(phase.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* New Course Form */}
          <Card className="p-4">
            <h3 className="font-medium mb-3">Adicionar Novo Curso</h3>
            <div className="space-y-4">
              <div>
                <Label>Título</Label>
                <Input
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                  placeholder="Título do curso"
                />
              </div>
              <div>
                <Label>Fase</Label>
                <Select
                  value={newCourse.phase_id || ''}
                  onValueChange={(value) => setNewCourse({ ...newCourse, phase_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a fase" />
                  </SelectTrigger>
                  <SelectContent className="z-[10000]">
                    {phases.map((phase) => (
                      <SelectItem key={phase.id} value={phase.id}>
                        {phase.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Descrição</Label>
                <Textarea
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  placeholder="Descrição do curso"
                  rows={2}
                />
              </div>

              <ImageUploadField
                label="Capa do Curso"
                dimensions={COURSE_DIMENSIONS}
                folder="courses"
                value={newCourse.cover_image}
                onChange={(url) => setNewCourse({ ...newCourse, cover_image: url })}
              />

              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Gift className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">Curso Gratuito</span>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={newCourse.is_free}
                    onCheckedChange={(checked) => setNewCourse({ ...newCourse, is_free: checked })}
                  />
                  <span className="text-sm text-muted-foreground">
                    {newCourse.is_free ? 'Gratuito' : 'Premium'}
                  </span>
                </div>
              </div>
              {newCourse.is_free && (
                <p className="text-xs text-green-600 bg-green-50 dark:bg-green-900/20 p-2 rounded">
                  Este curso ficará visível e acessível para todos os usuários, incluindo não-assinantes.
                </p>
              )}

              <Button onClick={handleCreateCourse} disabled={!newCourse.title}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Curso
              </Button>
            </div>
          </Card>

          {/* Existing Courses */}
          <div className="space-y-3">
            <h3 className="font-medium">Cursos Existentes</h3>
            <p className="text-xs text-muted-foreground">
              Use as setas para reordenar os cursos na página
            </p>
            {loading ? (
              <p className="text-muted-foreground text-sm">Carregando...</p>
            ) : courses.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhum curso criado ainda</p>
            ) : (
              courses.map((course, index) => (
                <Card key={course.id} className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8"
                        onClick={() => handleReorderCourse(index, 'up')} disabled={index === 0}>
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8"
                        onClick={() => handleReorderCourse(index, 'down')} disabled={index === courses.length - 1}>
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2">
                        <Input
                          value={editingCourseTitles[course.id] ?? course.title}
                          onChange={(e) => setEditingCourseTitles(prev => ({ ...prev, [course.id]: e.target.value }))}
                          onBlur={() => {
                            const val = editingCourseTitles[course.id];
                            if (val !== undefined && val !== course.title) {
                              handleUpdateCourse(course.id, { title: val });
                            }
                          }}
                          placeholder="Título"
                          className="flex-1"
                        />
                        {course.is_free && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            <Gift className="h-3 w-3 mr-1" />
                            Gratuito
                          </Badge>
                        )}
                      </div>
                      <div>
                        <Label className="text-xs">Fase</Label>
                        <Select
                          value={course.phase_id || ''}
                          onValueChange={(value) => handleUpdateCourse(course.id, { phase_id: value })}
                        >
                          <SelectTrigger className="h-8 text-sm">
                            <SelectValue placeholder="Sem fase" />
                          </SelectTrigger>
                          <SelectContent className="z-[10000]">
                            {phases.map((phase) => (
                              <SelectItem key={phase.id} value={phase.id}>
                                {phase.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Textarea
                        value={editingCourseDescriptions[course.id] ?? course.description ?? ''}
                        onChange={(e) => setEditingCourseDescriptions(prev => ({ ...prev, [course.id]: e.target.value }))}
                        onBlur={() => {
                          const val = editingCourseDescriptions[course.id];
                          if (val !== undefined && val !== (course.description || '')) {
                            handleUpdateCourse(course.id, { description: val });
                          }
                        }}
                        placeholder="Descrição"
                        rows={2}
                      />
                      <Input
                        value={course.cover_image || ''}
                        onChange={(e) => handleUpdateCourse(course.id, { cover_image: e.target.value })}
                        placeholder="URL da capa"
                      />

                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={course.is_active}
                              onCheckedChange={(checked) => handleUpdateCourse(course.id, { is_active: checked })}
                            />
                            <span className="text-sm text-muted-foreground">
                              {course.is_active ? 'Ativo' : 'Inativo'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={course.is_free}
                              onCheckedChange={(checked) => handleUpdateCourse(course.id, { is_free: checked })}
                            />
                            <span className="text-sm text-muted-foreground">
                              {course.is_free ? 'Gratuito' : 'Premium'}
                            </span>
                          </div>
                        </div>
                        <Button variant="destructive" size="sm" onClick={() => handleDeleteCourse(course.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="w-24 h-16 rounded overflow-hidden bg-muted flex-shrink-0">
                      {course.cover_image && (
                        <img src={course.cover_image} alt={course.title} className="w-full h-full object-cover" />
                      )}
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
