import { useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users, Plus, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEvents } from "@/hooks/useEvents";
import { useEventRegistrations } from "@/hooks/useEvents";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { CreateEventModal } from "./modals/CreateEventModal";
import { useToast } from "@/hooks/use-toast";
import { format, isBefore } from "date-fns";
import { ptBR } from "date-fns/locale";

export function EventsGallery() {
  const { events, loading, createEvent, deleteEvent } = useEvents();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [showArrows, setShowArrows] = useState(false);
  const { permissions } = useUserPermissions();
  const { toast } = useToast();
  const navigate = useNavigate();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleCreateEvent = async (newEvent: any) => {
    try {
      const event = await createEvent(newEvent);
      
      if (event) {
        setIsCreateModalOpen(false);
        
        toast({
          title: "Evento criado com sucesso!",
          description: `O evento "${event.title}" foi criado e está disponível para todos os usuários.`,
        });
      }
    } catch (error) {
      console.error('Erro ao criar evento:', error);
      toast({
        title: "Erro ao criar evento",
        description: "Ocorreu um erro ao salvar o evento. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteEvent = async (eventId: string, eventTitle: string) => {
    if (!confirm(`Tem certeza que deseja excluir o evento "${eventTitle}"?`)) {
      return;
    }

    try {
      await deleteEvent(eventId);
      toast({
        title: "Evento excluído",
        description: `O evento "${eventTitle}" foi excluído com sucesso.`,
      });
    } catch (error) {
      console.error('Erro ao excluir evento:', error);
      toast({
        title: "Erro ao excluir evento",
        description: "Ocorreu um erro ao excluir o evento. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const formatEventDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, "dd 'de' MMM", { locale: ptBR });
    } catch {
      return dateString;
    }
  };

  const isEventPast = (dateString: string) => {
    try {
      const eventDate = new Date(dateString);
      return isBefore(eventDate, new Date());
    } catch {
      return false;
    }
  };

  // Show navigation arrows if more than 3 events
  const shouldUseNavigation = events.length > 3;

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -320, // card width + gap
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 320, // card width + gap
        behavior: 'smooth'
      });
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-neon bg-clip-text text-transparent">
              Eventos & Competições
            </h2>
            <p className="text-muted-foreground">
              Participe dos nossos eventos e competições
            </p>
          </div>
          
          {permissions.isAdmin && (
            <Button 
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-gaming-neon-purple/20 hover:bg-gaming-neon-purple/30 text-gaming-neon-purple border border-gaming-neon-purple/30"
            >
              <Plus className="h-4 w-4 mr-2" />
              Criar Evento
            </Button>
          )}
        </div>

        {/* Events Grid/Scroll */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="bg-gaming-surface border-border/50 animate-pulse">
                <CardContent className="p-4">
                  <div className="h-4 bg-muted rounded w-1/3 mb-2"></div>
                  <div className="h-6 bg-muted rounded w-2/3 mb-3"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : events.length > 0 ? (
          <div 
            className={shouldUseNavigation ? "relative group" : ""}
            onMouseEnter={() => setShowArrows(true)}
            onMouseLeave={() => setShowArrows(false)}
          >
            {/* Navigation Arrows */}
            {shouldUseNavigation && showArrows && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={scrollLeft}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white h-10 w-10 p-0 rounded-full opacity-80 hover:opacity-100 transition-all duration-300"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={scrollRight}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white h-10 w-10 p-0 rounded-full opacity-80 hover:opacity-100 transition-all duration-300"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </>
            )}
            
            <div 
              ref={scrollContainerRef}
              className={shouldUseNavigation ? 
                "flex gap-4 overflow-x-auto scrollbar-hide pb-2 scroll-smooth" : 
                "grid grid-cols-1 md:grid-cols-2 gap-4"
              }
              style={shouldUseNavigation ? { 
                scrollbarWidth: 'none', 
                msOverflowStyle: 'none'
              } : undefined}
            >
              {events.map((event) => {
                const isPast = isEventPast(event.date_time);
                
                return (
                  <div 
                    key={event.id} 
                    className={`${shouldUseNavigation ? 'flex-shrink-0 w-80' : ''} p-4 rounded-lg bg-gaming-surface border border-border/50 hover:border-gaming-neon-blue/60 hover:shadow-neon hover:scale-105 transition-all duration-300 cursor-pointer group relative`}
                    onClick={() => navigate(`/destaque/${event.slug}`)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Badge className="bg-gaming-neon-blue/20 text-gaming-neon-blue">
                        Evento
                      </Badge>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {formatEventDate(event.date_time)}
                        </span>
                        {isPast && permissions.isAdmin && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteEvent(event.id, event.title);
                            }}
                            className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    <h4 className="font-semibold mb-1 line-clamp-1">{event.title}</h4>
                    
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <MapPin className="h-3 w-3 mr-1" />
                        <span className="line-clamp-1">{event.location}</span>
                      </div>
                      {isPast && (
                        <div className="text-xs text-muted-foreground/60 font-medium">
                          Evento finalizado
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">Nenhum evento disponível</h3>
            <p className="text-muted-foreground mb-4">
              {permissions.isAdmin 
                ? "Crie o primeiro evento para começar!" 
                : "Aguarde novos eventos serem criados pelos administradores."
              }
            </p>
            {permissions.isAdmin && (
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeiro Evento
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      <CreateEventModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleCreateEvent}
      />
    </>
  );
}