import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Participant } from "@/hooks/useEvents";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface EventParticipantsModalProps {
  isOpen: boolean;
  onClose: () => void;
  participants: Participant[];
  eventTitle: string;
}

export function EventParticipantsModal({ 
  isOpen, 
  onClose, 
  participants, 
  eventTitle 
}: EventParticipantsModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-gaming-surface border-border/50">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Participantes - {eventTitle}
          </DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-96">
          <div className="space-y-3 pr-4">
            {participants.map((participant) => (
              <div 
                key={participant.user_id}
                className="flex items-center space-x-3 p-3 rounded-lg bg-gaming-surface/50 border border-border/30"
              >
                <Avatar className="h-10 w-10">
                  <AvatarImage src={participant.avatar_url} />
                  <AvatarFallback className="bg-primary/20 text-primary">
                    {participant.display_name?.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {participant.display_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Inscrito {formatDistanceToNow(new Date(participant.registered_at), {
                      addSuffix: true,
                      locale: ptBR
                    })}
                  </p>
                </div>
              </div>
            ))}
            
            {participants.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>Nenhum participante inscrito ainda.</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}