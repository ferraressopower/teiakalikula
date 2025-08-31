import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Calendar, Users, Trophy, MapPin, Clock, Check, Loader2 } from "lucide-react";
import { useEventDetails } from "@/hooks/useEventDetails";
import { useEventRegistrations } from "@/hooks/useEvents";
import { useEventRegisteredUsers } from "@/hooks/useEventRegisteredUsers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format, isBefore } from "date-fns";
import { ptBR } from "date-fns/locale";


const Destaque = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const { event, loading: eventLoading } = useEventDetails(slug || '');
  const { registrations, isRegistered, registerForEvent, unregisterFromEvent, refetch: refetchRegistrations } = useEventRegistrations(event?.id);
  const { registeredUsers, loading: usersLoading, refetch: refetchUsers } = useEventRegisteredUsers(event?.id);
  
  if (eventLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={toggleSidebar} />
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={toggleSidebar} />
        {isMobile ? (
          // Layout Mobile
          <div className="flex flex-col w-full">
            {/* Overlay do Sidebar Mobile */}
            {sidebarOpen && (
              <div 
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}
            
            {/* Sidebar Mobile */}
            <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } w-64 lg:hidden`}>
              <Sidebar />
            </div>

            {/* Conteúdo Principal Mobile */}
            <div className="flex-1 p-4">
              <div className="text-center py-12">
                <h1 className="text-2xl font-bold mb-4">Evento não encontrado</h1>
                <Button onClick={() => navigate('/')}>Voltar para o início</Button>
              </div>
            </div>
          </div>
        ) : (
          // Layout Desktop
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

  const getTypeColor = () => {
    return 'bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30';
  };

  const getTypeLabel = () => {
    return 'Evento';
  };

  const formatEventDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
    } catch {
      return dateString;
    }
  };

  const formatEventTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, "HH:mm", { locale: ptBR });
    } catch {
      return '';
    }
  };

  const isEventPast = () => {
    if (!event?.date_time) return false;
    try {
      const eventDate = new Date(event.date_time);
      return isBefore(eventDate, new Date());
    } catch {
      return false;
    }
  };

  const handleRegistration = async () => {
    if (isLoading || isEventPast()) return;
    
    setIsLoading(true);
    
    try {
      if (isRegistered) {
        await unregisterFromEvent();
        toast({
          title: "Inscrição cancelada",
          description: `Você cancelou sua inscrição no evento "${event?.title}".`,
        });
      } else {
        await registerForEvent();
        toast({
          title: "Inscrição realizada com sucesso!",
          description: `Você está inscrito no evento "${event?.title}". Verifique seu email para mais detalhes.`,
          className: "bg-gaming-surface border-gaming-neon-green/30 text-foreground",
        });
      }
      
      // Refresh both registrations and user list
      await refetchRegistrations();
      await refetchUsers();
    } catch (error) {
      toast({
        title: "Erro na inscrição",
        description: "Não foi possível realizar a inscrição. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getButtonText = () => {
    if (isLoading) return '';
    if (isEventPast()) return 'Evento finalizado';
    if (isRegistered) return 'Cancelar inscrição';
    if (event?.max_participants && registrations.length >= event.max_participants) return 'Esgotado';
    return 'Inscrever-se';
  };

  const isButtonDisabled = () => {
    return isLoading || 
           isEventPast() ||
           (event?.max_participants && registrations.length >= event.max_participants && !isRegistered);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={toggleSidebar} />
      
      {isMobile ? (
        // Layout Mobile
        <div className="flex flex-col w-full">
          {/* Overlay do Sidebar Mobile */}
          {sidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          
          {/* Sidebar Mobile */}
          <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } w-64 lg:hidden`}>
            <Sidebar />
          </div>

          {/* Conteúdo Principal Mobile */}
          <div className="flex-1 p-4 space-y-6">
            
            {/* Back Button */}
            <Button 
              variant="ghost" 
              onClick={() => navigate('/')}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>

            {/* Header */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Badge className={`border ${getTypeColor()}`}>
                  {getTypeLabel()}
                </Badge>
                <span className="text-sm text-muted-foreground flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {formatEventDate(event.date_time)}
                </span>
              </div>
              
              <h1 className="text-4xl font-bold bg-gradient-neon bg-clip-text text-transparent">
                {event.title}
              </h1>
            </div>

            <div className="space-y-6">
              
              {/* Stats Card */}
              <Card className="bg-gaming-surface border-border/50">
                <CardContent className="p-6 space-y-4">
                  
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Horário</p>
                      <p className="text-sm text-muted-foreground">{formatEventTime(event.date_time)}</p>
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
                    <div className="flex-1">
                      <p className="font-medium">Participantes</p>
                      {isRegistered ? (
                        <div className="flex items-center gap-2 mt-1">
                          <TooltipProvider>
                            <div className="flex items-center -space-x-2">
                              {registeredUsers.slice(0, 5).map((user) => (
                                <Tooltip key={user.user_id}>
                                  <TooltipTrigger asChild>
                                    <Avatar className="h-6 w-6 border-2 border-background z-10 hover:z-20 transition-all duration-200 hover:scale-110 cursor-pointer flex-shrink-0">
                                      <AvatarImage src={user.avatar_url || undefined} />
                                      <AvatarFallback className="text-xs bg-primary/10">
                                        {user.display_name.charAt(0).toUpperCase()}
                                      </AvatarFallback>
                                    </Avatar>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>{user.display_name}</p>
                                  </TooltipContent>
                                </Tooltip>
                              ))}
                              {registeredUsers.length > 5 && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="h-6 w-6 rounded-full bg-muted border-2 border-background flex items-center justify-center z-10 cursor-pointer flex-shrink-0">
                                      <span className="text-xs font-medium text-muted-foreground">
                                        +{registeredUsers.length - 5}
                                      </span>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>+{registeredUsers.length - 5} participantes</p>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </TooltipProvider>
                          <span className="text-xs text-muted-foreground ml-2">
                            {registrations.length}{event.max_participants ? `/${event.max_participants}` : ''}
                          </span>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          {registrations.length} participantes{event.max_participants ? ` (máx: ${event.max_participants})` : ''}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Registered Users Avatars */}
                  {registeredUsers.length > 0 && (
                    <div className="pt-3 border-t border-border/30">
                      <TooltipProvider>
                        <div className="flex items-center -space-x-2 overflow-x-auto">
                          {registeredUsers.slice(0, 5).map((user, index) => (
                            <Tooltip key={user.user_id}>
                              <TooltipTrigger asChild>
                                <Avatar className="h-8 w-8 border-2 border-background z-10 hover:z-20 transition-all duration-200 hover:scale-110 cursor-pointer flex-shrink-0">
                                  <AvatarImage src={user.avatar_url || undefined} />
                                  <AvatarFallback className="text-xs bg-primary/10">
                                    {user.display_name.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{user.display_name}</p>
                              </TooltipContent>
                            </Tooltip>
                          ))}
                          {registeredUsers.length > 5 && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="h-8 w-8 rounded-full bg-muted border-2 border-background flex items-center justify-center z-10 cursor-pointer flex-shrink-0">
                                  <span className="text-xs font-medium text-muted-foreground">
                                    +{registeredUsers.length - 5}
                                  </span>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>+{registeredUsers.length - 5} participantes</p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      </TooltipProvider>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Action Button */}
              <div className="flex justify-center">
                <Button 
                  className={`w-full relative transition-all duration-300`}
                  variant={isRegistered ? "secondary" : isEventPast() ? "outline" : "gaming"}
                  disabled={isButtonDisabled()}
                  onClick={handleRegistration}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processando...
                    </>
                  ) : isRegistered && !isEventPast() ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      {getButtonText()}
                    </>
                  ) : (
                    getButtonText()
                  )}
                </Button>
              </div>
              
              {/* Description */}
              <Card className="bg-gaming-surface border-border/50">
                <CardHeader>
                  <CardTitle>Sobre o evento</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    {event.description}
                  </p>
                  
                    {event.details && Array.isArray(event.details) && (
                      <div>
                        <h4 className="font-semibold mb-3">Programação:</h4>
                        <ul className="space-y-2">
                          {event.details.map((detail: string, index: number) => (
                            <li key={index} className="flex items-start">
                              <span className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                              <span className="text-sm text-muted-foreground">{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {/* Registered Users */}
                    {registeredUsers.length > 0 && (
                      <div className="pt-4 border-t border-border/30">
                        <h4 className="font-semibold mb-3">Participantes inscritos</h4>
                        <TooltipProvider>
                          <div className="flex flex-wrap gap-2">
                            {registeredUsers.map((user) => (
                              <Tooltip key={user.user_id}>
                                <TooltipTrigger asChild>
                                  <Avatar className="h-8 w-8 cursor-pointer hover:scale-110 transition-all duration-200">
                                    <AvatarImage src={user.avatar_url || undefined} />
                                    <AvatarFallback className="text-xs">
                                      {user.display_name.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{user.display_name}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </div>
                        </TooltipProvider>
                      </div>
                    )}
                </CardContent>
              </Card>

              {/* Additional Info */}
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
            
            {/* Back Button */}
            <Button 
              variant="ghost" 
              onClick={() => navigate('/')}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>

            {/* Header */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Badge className={`border ${getTypeColor()}`}>
                  {getTypeLabel()}
                </Badge>
                <span className="text-sm text-muted-foreground flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {formatEventDate(event.date_time)}
                </span>
              </div>
              
              <h1 className="text-4xl font-bold bg-gradient-neon bg-clip-text text-transparent">
                {event.title}
              </h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Description */}
                <Card className="bg-gaming-surface border-border/50">
                  <CardHeader>
                    <CardTitle>Sobre o evento</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      {event.description}
                    </p>
                    
                    {event.details && Array.isArray(event.details) && (
                      <div>
                        <h4 className="font-semibold mb-3">Programação:</h4>
                        <ul className="space-y-2">
                          {event.details.map((detail: string, index: number) => (
                            <li key={index} className="flex items-start">
                              <span className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                              <span className="text-sm text-muted-foreground">{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {/* Registered Users */}
                    {registeredUsers.length > 0 && (
                      <div className="pt-4 border-t border-border/30">
                        <h4 className="font-semibold mb-3">Participantes inscritos</h4>
                        <TooltipProvider>
                          <div className="flex flex-wrap gap-2">
                            {registeredUsers.map((user) => (
                              <Tooltip key={user.user_id}>
                                <TooltipTrigger asChild>
                                  <Avatar className="h-8 w-8 cursor-pointer hover:scale-110 transition-all duration-200">
                                    <AvatarImage src={user.avatar_url || undefined} />
                                    <AvatarFallback className="text-xs">
                                      {user.display_name.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{user.display_name}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </div>
                        </TooltipProvider>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Additional Info */}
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

              {/* Sidebar */}
              <div className="space-y-4">
                
                {/* Stats Card */}
                <Card className="bg-gaming-surface border-border/50">
                  <CardContent className="p-6 space-y-4">
                    
                    <div className="flex items-center space-x-3">
                      <Clock className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Horário</p>
                        <p className="text-sm text-muted-foreground">{formatEventTime(event.date_time)}</p>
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
                      <div className="flex-1">
                        <p className="font-medium">Participantes</p>
                        {isRegistered ? (
                          <div className="flex items-center gap-2 mt-1">
                            <TooltipProvider>
                              <div className="flex items-center -space-x-2">
                                {registeredUsers.slice(0, 5).map((user) => (
                                  <Tooltip key={user.user_id}>
                                    <TooltipTrigger asChild>
                                      <Avatar className="h-6 w-6 border-2 border-background z-10 hover:z-20 transition-all duration-200 hover:scale-110 cursor-pointer flex-shrink-0">
                                        <AvatarImage src={user.avatar_url || undefined} />
                                        <AvatarFallback className="text-xs bg-primary/10">
                                          {user.display_name.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                      </Avatar>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>{user.display_name}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                ))}
                                {registeredUsers.length > 5 && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <div className="h-6 w-6 rounded-full bg-muted border-2 border-background flex items-center justify-center z-10 cursor-pointer flex-shrink-0">
                                        <span className="text-xs font-medium text-muted-foreground">
                                          +{registeredUsers.length - 5}
                                        </span>
                                      </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>+{registeredUsers.length - 5} participantes</p>
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                              </div>
                            </TooltipProvider>
                            <span className="text-xs text-muted-foreground ml-2">
                              {registrations.length}{event.max_participants ? `/${event.max_participants}` : ''}
                            </span>
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            {registrations.length} participantes{event.max_participants ? ` (máx: ${event.max_participants})` : ''}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Registered Users Avatars */}
                    {registeredUsers.length > 0 && (
                      <div className="pt-3 border-t border-border/30">
                        <TooltipProvider>
                          <div className="flex items-center -space-x-2 overflow-x-auto">
                            {registeredUsers.slice(0, 6).map((user, index) => (
                              <Tooltip key={user.user_id}>
                                <TooltipTrigger asChild>
                                  <Avatar className="h-8 w-8 border-2 border-background z-10 hover:z-20 transition-all duration-200 hover:scale-110 cursor-pointer flex-shrink-0">
                                    <AvatarImage src={user.avatar_url || undefined} />
                                    <AvatarFallback className="text-xs bg-primary/10">
                                      {user.display_name.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{user.display_name}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                            {registeredUsers.length > 6 && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="h-8 w-8 rounded-full bg-muted border-2 border-background flex items-center justify-center z-10 cursor-pointer flex-shrink-0">
                                    <span className="text-xs font-medium text-muted-foreground">
                                      +{registeredUsers.length - 6}
                                    </span>
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>+{registeredUsers.length - 6} participantes</p>
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TooltipProvider>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Action Button */}
                <div className="flex justify-center">
                  <Button 
                    className={`w-full relative transition-all duration-300 ${
                      isRegistered ? 'hover:scale-100' : ''
                    }`}
                    variant={isRegistered ? "secondary" : isEventPast() ? "outline" : "gaming"}
                    disabled={isButtonDisabled()}
                    onClick={handleRegistration}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processando...
                      </>
                    ) : isRegistered && !isEventPast() ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        {getButtonText()}
                      </>
                    ) : (
                      getButtonText()
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <RightSidebar />
        </div>
      )}
    </div>
  );
};

export default Destaque;