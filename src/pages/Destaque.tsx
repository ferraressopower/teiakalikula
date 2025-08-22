import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Calendar, Users, MapPin, Clock, Check, Loader2 } from "lucide-react";
import { useEventDetails } from "@/hooks/useEventDetails";
import { EventParticipantsModal } from "@/components/modals/EventParticipantsModal";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const Destaque = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showParticipantsModal, setShowParticipantsModal] = useState(false);

  const normalizedSlug = slug ? decodeURIComponent(slug) : '';
  console.log('Destaque page loaded with slug:', normalizedSlug);

  const { 
    event, 
    participants, 
    loading: eventLoading, 
    registerForEvent, 
    unregisterFromEvent 
  } = useEventDetails(normalizedSlug);

  console.log('Event state:', { event, participants, eventLoading });

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  if (eventLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={toggleSidebar} />
        <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={toggleSidebar} />
        {isMobile ? (
          <div className="flex flex-col w-full">
            {sidebarOpen && (
              <div 
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}
            
            <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } w-64 lg:hidden`}>
              <Sidebar />
            </div>

            <div className="flex-1 p-4">
              <div className="text-center py-12">
                <h1 className="text-2xl font-bold mb-4">Evento não encontrado</h1>
                <Button onClick={() => navigate('/')}>Voltar para o início</Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex w-full">
            <Sidebar />
            <div className="flex-1 max-w-4xl mx-auto p-6">
              <div className="text-center py-12">
                <h1 className="text-2xl font-bold mb-4">Evento não encontrado</h1>
                <Button onClick={() => navigate('/')}>Voltar para o início</Button>
              </div>
            </div>
            <RightSidebar />
          </div>
        )}
      </div>
    );
  }

  const handleRegistration = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    
    try {
      let success = false;
      
      if (event.is_registered) {
        success = await unregisterFromEvent();
        if (success) {
          toast({
            title: "Inscrição cancelada",
            description: "Sua inscrição foi cancelada com sucesso.",
          });
        }
      } else {
        success = await registerForEvent();
        if (success) {
          toast({
            title: "Inscrição realizada com sucesso!",
            description: `Você está inscrito no ${event.title}. Verifique seu email para mais detalhes.`,
            className: "bg-gaming-surface border-gaming-neon-green/30 text-foreground",
          });
        }
      }
    } catch (error) {
      toast({
        title: "Erro na operação",
        description: "Não foi possível processar sua solicitação. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getButtonText = () => {
    if (isLoading) return '';
    if (event.is_registered) return 'Cancelar Inscrição';
    if (event.max_participants && event.participants_count >= event.max_participants) {
      return 'Esgotado';
    }
    return 'Inscrever-se';
  };

  const isButtonDisabled = () => {
    return isLoading || 
           (event.max_participants && 
            event.participants_count >= event.max_participants && 
            !event.is_registered);
  };

  const displayedParticipants = participants.slice(0, 5);
  const remainingCount = Math.max(0, participants.length - 5);

  const eventDate = new Date(event.date_time);
  const isEventPast = eventDate < new Date();

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={toggleSidebar} />
      
      {isMobile ? (
        // Layout Mobile
        <div className="flex flex-col w-full">
          {sidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          
          <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } w-64 lg:hidden`}>
            <Sidebar />
          </div>

          <div className="flex-1 p-4 space-y-6">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/')}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Badge className="border bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30">
                  Evento
                </Badge>
                <span className="text-sm text-muted-foreground flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {format(eventDate, "dd MMM yyyy", { locale: ptBR })}
                </span>
              </div>
              
              <h1 className="text-4xl font-bold bg-gradient-neon bg-clip-text text-transparent">
                {event.title}
              </h1>
            </div>

            <div className="space-y-6">
              <Card className="bg-gaming-surface border-border/50">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Horário</p>
                      <p className="text-sm text-muted-foreground">
                        {format(eventDate, "HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Local</p>
                      <p className="text-sm text-muted-foreground">{event.location}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Users className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Participantes</p>
                      <p className="text-sm text-muted-foreground">
                        {event.participants_count}
                        {event.max_participants && `/${event.max_participants}`}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Participants Avatars */}
              {participants.length > 0 && (
                <Card className="bg-gaming-surface border-border/50">
                  <CardHeader>
                    <CardTitle>Participantes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-3">
                      <div className="flex -space-x-2">
                        {displayedParticipants.map((participant) => (
                          <Avatar key={participant.user_id} className="h-8 w-8 border-2 border-background">
                            <AvatarImage src={participant.avatar_url} />
                            <AvatarFallback className="text-xs bg-primary/20 text-primary">
                              {participant.display_name?.charAt(0).toUpperCase() || 'U'}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                        {remainingCount > 0 && (
                          <button
                            onClick={() => setShowParticipantsModal(true)}
                            className="h-8 w-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs font-medium hover:bg-muted/80 transition-colors"
                          >
                            +{remainingCount}
                          </button>
                        )}
                      </div>
                      {participants.length > 5 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowParticipantsModal(true)}
                          className="text-xs"
                        >
                          Ver todos
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Action Button */}
              {!isEventPast && (
                <div className="flex justify-center">
                  <Button 
                    className={`w-full relative transition-all duration-300 ${
                      event.is_registered ? 'hover:scale-100' : ''
                    }`}
                    variant={event.is_registered ? "destructive" : "gaming"}
                    disabled={isButtonDisabled()}
                    onClick={handleRegistration}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processando...
                      </>
                    ) : event.is_registered ? (
                      getButtonText()
                    ) : (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        {getButtonText()}
                      </>
                    )}
                  </Button>
                </div>
              )}
              
              <Card className="bg-gaming-surface border-border/50">
                <CardHeader>
                  <CardTitle>Sobre o evento</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    {event.description}
                  </p>
                  
                  {event.details && Array.isArray(event.details) && event.details.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3">Programação:</h4>
                      <ul className="space-y-2">
                        {event.details.map((detail, index) => (
                          <li key={index} className="flex items-start">
                            <span className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                            <span className="text-sm text-muted-foreground">{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>

              {(event.speaker || event.requirements) && (
                <Card className="bg-gaming-surface border-border/50">
                  <CardHeader>
                    <CardTitle>Informações adicionais</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {event.speaker && (
                      <div>
                        <span className="font-medium">Palestrante: </span>
                        <span className="text-muted-foreground">{event.speaker}</span>
                      </div>
                    )}
                    
                    {event.requirements && (
                      <div>
                        <span className="font-medium">Pré-requisitos: </span>
                        <span className="text-muted-foreground">{event.requirements}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      ) : (
        // Layout Desktop
        <div className="flex w-full">
          <Sidebar />
          <div className="flex-1 max-w-4xl mx-auto p-6 space-y-6">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/')}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Badge className="border bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30">
                  Evento
                </Badge>
                <span className="text-sm text-muted-foreground flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {format(eventDate, "dd MMM yyyy", { locale: ptBR })}
                </span>
              </div>
              
              <h1 className="text-4xl font-bold bg-gradient-neon bg-clip-text text-transparent">
                {event.title}
              </h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card className="bg-gaming-surface border-border/50">
                  <CardHeader>
                    <CardTitle>Sobre o evento</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      {event.description}
                    </p>
                    
                    {event.details && Array.isArray(event.details) && event.details.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-3">Programação:</h4>
                        <ul className="space-y-2">
                          {event.details.map((detail, index) => (
                            <li key={index} className="flex items-start">
                              <span className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                              <span className="text-sm text-muted-foreground">{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {(event.speaker || event.requirements) && (
                  <Card className="bg-gaming-surface border-border/50">
                    <CardHeader>
                      <CardTitle>Informações adicionais</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {event.speaker && (
                        <div>
                          <span className="font-medium">Palestrante: </span>
                          <span className="text-muted-foreground">{event.speaker}</span>
                        </div>
                      )}
                      
                      {event.requirements && (
                        <div>
                          <span className="font-medium">Pré-requisitos: </span>
                          <span className="text-muted-foreground">{event.requirements}</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>

              <div className="space-y-6">
                <Card className="bg-gaming-surface border-border/50">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center space-x-3">
                      <Clock className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Horário</p>
                        <p className="text-sm text-muted-foreground">
                          {format(eventDate, "HH:mm", { locale: ptBR })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <MapPin className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Local</p>
                        <p className="text-sm text-muted-foreground">{event.location}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Participantes</p>
                        <p className="text-sm text-muted-foreground">
                          {event.participants_count}
                          {event.max_participants && `/${event.max_participants}`}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Participants Avatars */}
                {participants.length > 0 && (
                  <Card className="bg-gaming-surface border-border/50">
                    <CardHeader>
                      <CardTitle>Participantes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-2">
                          {displayedParticipants.map((participant) => (
                            <Avatar key={participant.user_id} className="h-10 w-10">
                              <AvatarImage src={participant.avatar_url} />
                              <AvatarFallback className="bg-primary/20 text-primary">
                                {participant.display_name?.charAt(0).toUpperCase() || 'U'}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                          {remainingCount > 0 && (
                            <button
                              onClick={() => setShowParticipantsModal(true)}
                              className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-sm font-medium hover:bg-muted/80 transition-colors"
                            >
                              +{remainingCount}
                            </button>
                          )}
                        </div>
                        {participants.length > 5 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowParticipantsModal(true)}
                            className="w-full"
                          >
                            Ver todos os participantes
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Action Button */}
                {!isEventPast && (
                  <Button 
                    className={`w-full relative transition-all duration-300 ${
                      event.is_registered ? 'hover:scale-100' : ''
                    }`}
                    variant={event.is_registered ? "destructive" : "gaming"}
                    disabled={isButtonDisabled()}
                    onClick={handleRegistration}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processando...
                      </>
                    ) : event.is_registered ? (
                      getButtonText()
                    ) : (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        {getButtonText()}
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>
          <RightSidebar />
        </div>
      )}

      {/* Participants Modal */}
      <EventParticipantsModal
        isOpen={showParticipantsModal}
        onClose={() => setShowParticipantsModal(false)}
        participants={participants}
        eventTitle={event.title}
      />
    </div>
  );
};

export default Destaque;