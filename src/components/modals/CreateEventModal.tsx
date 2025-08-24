import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar, MapPin, Users, Clock } from "lucide-react";
import { Event } from "@/hooks/useEvents";

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: Omit<Event, 'id' | 'created_by' | 'created_at' | 'updated_at'>) => Promise<void>;
  initialData?: Event | null;
  isEditing?: boolean;
}

export function CreateEventModal({ isOpen, onClose, onSave, initialData = null, isEditing = false }: CreateEventModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    date_time: "",
    max_participants: "",
    cover_image: "",
    requirements: "",
    speaker: "",
    slug: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  // Load initial data when editing
  useEffect(() => {
    if (isEditing && initialData) {
      setFormData({
        title: initialData.title || "",
        description: initialData.description || "",
        location: initialData.location || "",
        date_time: initialData.date_time || "",
        max_participants: initialData.max_participants?.toString() || "",
        cover_image: initialData.cover_image || "",
        requirements: initialData.requirements || "",
        speaker: initialData.speaker || "",
        slug: initialData.slug || "",
      });
    } else if (!isEditing) {
      // Reset form when creating new event
      setFormData({
        title: "",
        description: "",
        location: "",
        date_time: "",
        max_participants: "",
        cover_image: "",
        requirements: "",
        speaker: "",
        slug: "",
      });
    }
  }, [isEditing, initialData, isOpen]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Auto-generate slug from title
      if (field === 'title') {
        updated.slug = value
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '') // Remove accents
          .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
          .replace(/\s+/g, '-') // Replace spaces with hyphens
          .replace(/-+/g, '-') // Replace multiple hyphens with single
          .trim();
      }
      
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.location || !formData.date_time) {
      return;
    }

    const currentDate = new Date().toISOString();
    const selectedDate = new Date(formData.date_time).toISOString();
    
    if (selectedDate <= currentDate) {
      alert("A data do evento deve ser futura.");
      return;
    }

    setIsLoading(true);

    try {
      await onSave({
        title: formData.title,
        description: formData.description,
        location: formData.location,
        date_time: formData.date_time,
        max_participants: formData.max_participants ? parseInt(formData.max_participants) : undefined,
        cover_image: formData.cover_image || undefined,
        requirements: formData.requirements || undefined,
        speaker: formData.speaker || undefined,
        slug: formData.slug,
        details: null,
      });

      // Reset form
      setFormData({
        title: "",
        description: "",
        location: "",
        date_time: "",
        max_participants: "",
        cover_image: "",
        requirements: "",
        speaker: "",
        slug: "",
      });
      
      onClose();
    } catch (error) {
      console.error('Error creating event:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] bg-gaming-surface border-gaming-neon-purple/30">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold bg-gradient-neon bg-clip-text text-transparent">
            {isEditing ? "Editar Evento" : "Criar Novo Evento"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="space-y-2">
            <Label htmlFor="title">Título *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Ex: Meetup React SP"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Descreva seu evento..."
              className="min-h-[100px]"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date_time" className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                Data e Hora *
              </Label>
              <Input
                id="date_time"
                type="datetime-local"
                value={formData.date_time}
                onChange={(e) => handleInputChange('date_time', e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_participants" className="flex items-center">
                <Users className="h-4 w-4 mr-1" />
                Máx. Participantes
              </Label>
              <Input
                id="max_participants"
                type="number"
                value={formData.max_participants}
                onChange={(e) => handleInputChange('max_participants', e.target.value)}
                placeholder="Ex: 100"
                min="1"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="flex items-center">
              <MapPin className="h-4 w-4 mr-1" />
              Local *
            </Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              placeholder="Ex: São Paulo, SP"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="speaker">Palestrante/Instrutor</Label>
            <Input
              id="speaker"
              value={formData.speaker}
              onChange={(e) => handleInputChange('speaker', e.target.value)}
              placeholder="Ex: Ana Silva - Senior Developer"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="requirements">Pré-requisitos</Label>
            <Textarea
              id="requirements"
              value={formData.requirements}
              onChange={(e) => handleInputChange('requirements', e.target.value)}
              placeholder="Ex: Conhecimento básico de JavaScript"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cover_image">URL da Imagem de Capa</Label>
            <Input
              id="cover_image"
              value={formData.cover_image}
              onChange={(e) => handleInputChange('cover_image', e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-gaming-neon-purple/20 hover:bg-gaming-neon-purple/30 text-gaming-neon-purple border border-gaming-neon-purple/30"
            >
              {isLoading ? (isEditing ? "Salvando..." : "Criando...") : (isEditing ? "Salvar Evento" : "Criar Evento")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}