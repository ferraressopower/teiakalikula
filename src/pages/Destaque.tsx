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

// Types
interface BaseDestaque {
  title: string;
  type: string;
  date: string;
  time: string;
  participants: number;
  maxParticipants?: number;
  location: string;
  description: string;
  details?: string[];
  requirements?: string;
}

interface EventDestaque extends BaseDestaque {
  type: 'event';
  speaker?: string;
}

interface CompetitionDestaque extends BaseDestaque {
  type: 'competition';
  prize?: string;
}

interface LearningDestaque extends BaseDestaque {
  type: 'learning';
  instructor?: string;
  spots?: number;
}

type Destaque = EventDestaque | CompetitionDestaque | LearningDestaque;

// Mock data - in a real app this would come from an API
const destaques: Record<string, Destaque> = {
  "meetup-react-sp": {
    title: "Meetup React SP",
    type: "event",
    date: "15 Dez 2024",
    time: "19:00",
    participants: 45,
    maxParticipants: 100,
    location: "São Paulo, SP",
    description: "Junte-se a nós para uma noite incrível de networking e aprendizado sobre React! Teremos palestras de especialistas da comunidade, discussões sobre as últimas tendências e novidades do ecossistema React.",
    details: [
      "Palestra: 'React 18 - Novas funcionalidades e como migrar'",
      "Workshop prático: 'Hooks avançados'", 
      "Mesa redonda: 'O futuro do React'",
      "Networking com pizza e bebidas"
    ],
    speaker: "Ana Silva - Senior React Developer",
    requirements: "Conhecimento básico de JavaScript e React"
  },
  "hackathon-web3": {
    title: "Hackathon Web3",
    type: "competition", 
    date: "20-22 Dez 2024",
    time: "48 horas",
    participants: 120,
    maxParticipants: 200,
    prize: "R$ 10.000",
    location: "Online + Presencial",
    description: "Hackathon focado em soluções Web3 e blockchain. Desenvolva projetos inovadores usando tecnologias descentralizadas e concorra a prêmios incríveis!",
    details: [
      "1º lugar: R$ 10.000 + mentoria",
      "2º lugar: R$ 5.000", 
      "3º lugar: R$ 2.000",
      "Categorias especiais: NFTs, DeFi, Gaming"
    ],
    requirements: "Conhecimento em blockchain, smart contracts ou Web3"
  },
  "workshop-design": {
    title: "Workshop Design",
    type: "learning",
    date: "22 Dez 2024", 
    time: "14:00 - 18:00",
    participants: 8,
    maxParticipants: 12,
    spots: 4,
    location: "São Paulo, SP",
    description: "Workshop intensivo de Design System e UI/UX. Aprenda na prática como criar interfaces consistentes e escaláveis.",
    details: [
      "Fundamentos de Design System",
      "Prática com Figma e componentes",
      "Tokens de design e documentação", 
      "Projeto prático em grupo"
    ],
    instructor: "Maria Santos - Lead UX Designer",
    requirements: "Conhecimento básico de design digital"
  }
};

const Destaque = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  const [isRegistered, setIsRegistered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const destaque = slug ? destaques[slug as keyof typeof destaques] : null;
  
  if (!destaque) {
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
                <h1 className="text-2xl font-bold mb-4">Destaque não encontrado</h1>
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
                <h1 className="text-2xl font-bold mb-4">Destaque não encontrado</h1>
                <Button onClick={() => navigate('/')}>Voltar para o início</Button>
              </div>
            </div>
            <RightSidebar />
          </div>
        )}
      </div>
    );
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'event': return 'bg-gaming-neon-blue/20 text-gaming-neon-blue border-gaming-neon-blue/30';
      case 'competition': return 'bg-gaming-neon-purple/20 text-gaming-neon-purple border-gaming-neon-purple/30';
      case 'learning': return 'bg-gaming-neon-green/20 text-gaming-neon-green border-gaming-neon-green/30';
      default: return 'bg-primary/20 text-primary border-primary/30';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'event': return 'Evento';
      case 'competition': return 'Competição';
      case 'learning': return 'Aprendizado';
      default: return type;
    }
  };

  const handleRegistration = async () => {
    if (isLoading || isRegistered) return;
    
    setIsLoading(true);
    
    try {
      // Simular chamada para API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setIsRegistered(true);
      
      toast({
        title: "Inscrição realizada com sucesso!",
        description: `Você está inscrito no ${destaque?.title}. Verifique seu email para mais detalhes.`,
        className: "bg-gaming-surface border-gaming-neon-green/30 text-foreground",
      });
      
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
    if (isRegistered) {
      return destaque?.type === 'competition' ? 'Você está participando' : 'Inscrito';
    }
    if ('spots' in destaque && destaque.spots === 0) return 'Esgotado';
    return destaque?.type === 'competition' ? 'Participar' : 'Inscrever-se';
  };

  const isButtonDisabled = () => {
    return isLoading || 
           isRegistered || 
           ('spots' in destaque && destaque.spots === 0);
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
                <Badge className={`border ${getTypeColor(destaque.type)}`}>
                  {getTypeLabel(destaque.type)}
                </Badge>
                <span className="text-sm text-muted-foreground flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {destaque.date}
                </span>
              </div>
              
              <h1 className="text-4xl font-bold bg-gradient-neon bg-clip-text text-transparent">
                {destaque.title}
              </h1>
            </div>

            <div className="space-y-6">
              
              {/* Stats Card */}
              <Card className="bg-gaming-surface border-border/50">
                <CardContent className="p-6 space-y-4">
                  
                  {destaque.time && (
                    <div className="flex items-center space-x-3">
                      <Clock className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Horário</p>
                        <p className="text-sm text-muted-foreground">{destaque.time}</p>
                      </div>
                    </div>
                  )}

                  {destaque.location && (
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Local</p>
                        <p className="text-sm text-muted-foreground">{destaque.location}</p>
                      </div>
                    </div>
                  )}

                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">
                          {'spots' in destaque && destaque.spots ? 'Vagas' : 'Participantes'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {'spots' in destaque && destaque.spots 
                            ? `${destaque.spots} restantes`
                            : `${destaque.participants}${destaque.maxParticipants ? `/${destaque.maxParticipants}` : ''}`
                          }
                        </p>
                      </div>
                    </div>

                  {'prize' in destaque && destaque.prize && (
                    <div className="flex items-center space-x-3">
                      <Trophy className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Prêmio</p>
                        <p className="text-sm text-muted-foreground">{destaque.prize}</p>
                      </div>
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
                  variant={isRegistered ? "secondary" : "gaming"}
                  disabled={isButtonDisabled()}
                  onClick={handleRegistration}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processando...
                    </>
                  ) : isRegistered ? (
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
                    {destaque.description}
                  </p>
                  
                  {destaque.details && (
                    <div>
                      <h4 className="font-semibold mb-3">Programação:</h4>
                      <ul className="space-y-2">
                        {destaque.details.map((detail, index) => (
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

              {/* Additional Info */}
              {(('speaker' in destaque && destaque.speaker) || ('instructor' in destaque && destaque.instructor) || destaque.requirements) && (
                <Card className="bg-gaming-surface border-border/50">
                  <CardHeader>
                    <CardTitle>Informações adicionais</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {(('speaker' in destaque && destaque.speaker) || ('instructor' in destaque && destaque.instructor)) && (
                      <div>
                        <span className="font-medium">
                          {destaque.type === 'learning' ? 'Instrutor: ' : 'Palestrante: '}
                        </span>
                        <span className="text-muted-foreground">
                          {'speaker' in destaque ? destaque.speaker : 'instructor' in destaque ? destaque.instructor : ''}
                        </span>
                      </div>
                    )}
                    
                    {destaque.requirements && (
                      <div>
                        <span className="font-medium">Pré-requisitos: </span>
                        <span className="text-muted-foreground">{destaque.requirements}</span>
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
                <Badge className={`border ${getTypeColor(destaque.type)}`}>
                  {getTypeLabel(destaque.type)}
                </Badge>
                <span className="text-sm text-muted-foreground flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {destaque.date}
                </span>
              </div>
              
              <h1 className="text-4xl font-bold bg-gradient-neon bg-clip-text text-transparent">
                {destaque.title}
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
                      {destaque.description}
                    </p>
                    
                    {destaque.details && (
                      <div>
                        <h4 className="font-semibold mb-3">Programação:</h4>
                        <ul className="space-y-2">
                          {destaque.details.map((detail, index) => (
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

                {/* Additional Info */}
                {(('speaker' in destaque && destaque.speaker) || ('instructor' in destaque && destaque.instructor) || destaque.requirements) && (
                  <Card className="bg-gaming-surface border-border/50">
                    <CardHeader>
                      <CardTitle>Informações adicionais</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {(('speaker' in destaque && destaque.speaker) || ('instructor' in destaque && destaque.instructor)) && (
                        <div>
                          <span className="font-medium">
                            {destaque.type === 'learning' ? 'Instrutor: ' : 'Palestrante: '}
                          </span>
                          <span className="text-muted-foreground">
                            {'speaker' in destaque ? destaque.speaker : 'instructor' in destaque ? destaque.instructor : ''}
                          </span>
                        </div>
                      )}
                      
                      {destaque.requirements && (
                        <div>
                          <span className="font-medium">Pré-requisitos: </span>
                          <span className="text-muted-foreground">{destaque.requirements}</span>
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
                    
                    {destaque.time && (
                      <div className="flex items-center space-x-3">
                        <Clock className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium">Horário</p>
                          <p className="text-sm text-muted-foreground">{destaque.time}</p>
                        </div>
                      </div>
                    )}

                    {destaque.location && (
                      <div className="flex items-center space-x-3">
                        <MapPin className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium">Local</p>
                          <p className="text-sm text-muted-foreground">{destaque.location}</p>
                        </div>
                      </div>
                    )}

                      <div className="flex items-center space-x-3">
                        <Users className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium">
                            {'spots' in destaque && destaque.spots ? 'Vagas' : 'Participantes'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {'spots' in destaque && destaque.spots 
                              ? `${destaque.spots} restantes`
                              : `${destaque.participants}${destaque.maxParticipants ? `/${destaque.maxParticipants}` : ''}`
                            }
                          </p>
                        </div>
                      </div>

                    {'prize' in destaque && destaque.prize && (
                      <div className="flex items-center space-x-3">
                        <Trophy className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium">Prêmio</p>
                          <p className="text-sm text-muted-foreground">{destaque.prize}</p>
                        </div>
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
                    variant={isRegistered ? "secondary" : "gaming"}
                    disabled={isButtonDisabled()}
                    onClick={handleRegistration}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processando...
                      </>
                    ) : isRegistered ? (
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