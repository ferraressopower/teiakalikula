import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, ChevronUp, ChevronDown, Gift } from 'lucide-react';
import { useMemberArea, Course } from '@/hooks/useMemberArea';
import { ImageUploadField } from '@/components/ImageUploadField';
import { COURSE_DIMENSIONS } from '@/utils/imageUpload';

interface ManageCoursesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ManageCoursesModal({ isOpen, onClose }: ManageCoursesModalProps) {
  const { fetchAllCoursesAdmin, createCourse, updateCourse, deleteCourse } = useMemberArea();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    cover_image: '',
    is_active: true,
    is_free: false,
    display_order: 0
  });

  useEffect(() => {
    if (isOpen) {
      loadCourses();
    }
  }, [isOpen]);

  const loadCourses = async () => {
    setLoading(true);
    const data = await fetchAllCoursesAdmin();
    setCourses(data.sort((a, b) => a.display_order - b.display_order));
    setLoading(false);
  };

  const handleCreateCourse = async () => {
    if (!newCourse.title) return;

    await createCourse({
      ...newCourse,
      display_order: courses.length + 1
    });

    setNewCourse({
      title: '',
      description: '',
      cover_image: '',
      is_active: true,
      is_free: false,
      display_order: 0
    });

    loadCourses();
  };

  const handleUpdateCourse = async (id: string, updates: Partial<Course>) => {
    await updateCourse(id, updates);
    loadCourses();
  };

  const handleDeleteCourse = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este curso?')) {
      await deleteCourse(id);
      loadCourses();
    }
  };

  const handleReorder = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= courses.length) return;

    const currentCourse = courses[index];
    const swapCourse = courses[newIndex];

    // Swap display_order values
    await Promise.all([
      updateCourse(currentCourse.id, { display_order: swapCourse.display_order }),
      updateCourse(swapCourse.id, { display_order: currentCourse.display_order })
    ]);

    loadCourses();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gerenciar Cursos</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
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
                    {/* Reorder buttons */}
                    <div className="flex flex-col gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleReorder(index, 'up')}
                        disabled={index === 0}
                      >
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleReorder(index, 'down')}
                        disabled={index === courses.length - 1}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2">
                        <Input
                          value={course.title}
                          onChange={(e) => handleUpdateCourse(course.id, { title: e.target.value })}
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
                      <Textarea
                        value={course.description || ''}
                        onChange={(e) => handleUpdateCourse(course.id, { description: e.target.value })}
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
                        
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteCourse(course.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Preview */}
                    <div className="w-24 h-16 rounded overflow-hidden bg-muted flex-shrink-0">
                      {course.cover_image && (
                        <img
                          src={course.cover_image}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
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
