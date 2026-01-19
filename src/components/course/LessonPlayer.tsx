import { CourseLesson } from '@/hooks/useCourseDetail';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, CheckCircle, ChevronLeft, ChevronRight, FileText } from 'lucide-react';

// Converts YouTube/Vimeo URLs to embed format
function getEmbedUrl(url: string): string {
  // YouTube: watch?v=, youtu.be/, embed/
  const youtubeMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (youtubeMatch) {
    return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
  }
  
  // Vimeo: vimeo.com/VIDEO_ID ou player.vimeo.com/video/
  const vimeoMatch = url.match(/(?:vimeo\.com\/|player\.vimeo\.com\/video\/)(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }
  
  // Return as-is for other URLs
  return url;
}

interface LessonPlayerProps {
  lesson: CourseLesson | null;
  onComplete: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export function LessonPlayer({ lesson, onComplete, onNext, onPrev }: LessonPlayerProps) {
  if (!lesson) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="flex items-center justify-center aspect-video">
          <div className="text-center text-muted-foreground">
            <Play className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Selecione uma aula para começar</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border overflow-hidden">
      {/* Video Player Area */}
      <div className="aspect-video bg-black relative">
        {lesson.video_url ? (
          <iframe
            src={getEmbedUrl(lesson.video_url)}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
            <div className="text-center text-muted-foreground">
              <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>Esta aula não possui vídeo</p>
            </div>
          </div>
        )}
      </div>

      {/* Lesson Info */}
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-foreground mb-2">
              {lesson.title}
            </h2>
            {lesson.description && (
              <p className="text-muted-foreground">{lesson.description}</p>
            )}
          </div>

          <Button
            onClick={onComplete}
            variant={lesson.completed ? "secondary" : "default"}
            className="flex-shrink-0"
          >
            <CheckCircle className={`h-4 w-4 mr-2 ${lesson.completed ? 'text-primary' : ''}`} />
            {lesson.completed ? 'Concluída' : 'Marcar como Concluída'}
          </Button>
        </div>

        {/* Additional Content */}
        {lesson.content && (
          <div className="mt-6 p-4 bg-muted/30 rounded-lg">
            <h3 className="font-medium mb-2">Material Complementar</h3>
            <div className="text-sm text-muted-foreground whitespace-pre-wrap">
              {lesson.content}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-6 pt-6 border-t border-border">
          <Button variant="outline" onClick={onPrev}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Aula Anterior
          </Button>
          <Button onClick={onNext}>
            Próxima Aula
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
