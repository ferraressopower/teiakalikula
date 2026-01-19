import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { Plus, Trash2, GripVertical } from 'lucide-react';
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
    setCourses(data);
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
              
              <Button onClick={handleCreateCourse} disabled={!newCourse.title}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Curso
              </Button>
            </div>
          </Card>

          {/* Existing Courses */}
          <div className="space-y-3">
            <h3 className="font-medium">Cursos Existentes</h3>
            {loading ? (
              <p className="text-muted-foreground text-sm">Carregando...</p>
            ) : courses.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhum curso criado ainda</p>
            ) : (
              courses.map((course) => (
                <Card key={course.id} className="p-4">
                  <div className="flex items-start gap-4">
                    <GripVertical className="h-5 w-5 text-muted-foreground mt-1 cursor-move" />
                    
                    <div className="flex-1 space-y-2">
                      <Input
                        value={course.title}
                        onChange={(e) => handleUpdateCourse(course.id, { title: e.target.value })}
                        placeholder="Título"
                      />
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
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={course.is_active}
                            onCheckedChange={(checked) => handleUpdateCourse(course.id, { is_active: checked })}
                          />
                          <span className="text-sm text-muted-foreground">
                            {course.is_active ? 'Ativo' : 'Inativo'}
                          </span>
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
