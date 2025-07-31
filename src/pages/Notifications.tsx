import { useState } from "react";
import { 
  Bell, 
  Heart, 
  MessageCircle, 
  Trophy, 
  UserPlus, 
  Users, 
  CheckCheck,
  Filter,
  Search,
  ExternalLink 
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";

interface Notification {
  id: string;
  type: 'like' | 'comment' | 'achievement' | 'group_invite' | 'mention' | 'follow';
  title: string;
  message: string;
  time: string;
  date: string;
  isRead: boolean;
  link?: string;
}

export default function Notifications() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'like',
      title: 'Maria Silva',
      message: 'curtiu o seu post sobre React 18',
      time: '2 min atrás',
      date: 'Hoje',
      isRead: false,
      link: '/post/123'
    },
    {
      id: '2',
      type: 'comment',
      title: 'João Santos',
      message: 'comentou: "Excelente tutorial! Muito útil para iniciantes."',
      time: '15 min atrás',
      date: 'Hoje',
      isRead: false,
      link: '/post/456'
    },
    {
      id: '3',
      type: 'achievement',
      title: 'Nova Conquista!',
      message: 'Você desbloqueou a conquista "Primeiro Post Popular"',
      time: '1 hora atrás',
      date: 'Hoje',
      isRead: false,
      link: '/achievements'
    },
    // Adicionar mais notificações de exemplo...
    {
      id: '4',
      type: 'group_invite',
      title: 'Convite para Grupo',
      message: 'Você foi convidado para o grupo "React Developers Brasil"',
      time: '2 horas atrás',
      date: 'Hoje',
      isRead: true,
      link: '/groups/react-brasil'
    },
    {
      id: '5',
      type: 'mention',
      title: 'Ana Costa',
      message: 'mencionou você em uma discussão sobre TypeScript',
      time: '3 horas atrás',
      date: 'Ontem',
      isRead: true,
      link: '/post/789'
    },
    {
      id: '6',
      type: 'follow',
      title: 'Pedro Lima',
      message: 'começou a seguir você',
      time: '1 dia atrás',
      date: 'Ontem',
      isRead: true,
      link: '/profile/pedro-lima'
    }
  ]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getNotificationIcon = (type: Notification['type']) => {
    const iconProps = { className: "h-5 w-5" };
    
    switch (type) {
      case 'like':
        return <Heart {...iconProps} className="h-5 w-5 text-red-500" />;
      case 'comment':
        return <MessageCircle {...iconProps} className="h-5 w-5 text-blue-500" />;
      case 'achievement':
        return <Trophy {...iconProps} className="h-5 w-5 text-yellow-500" />;
      case 'group_invite':
        return <Users {...iconProps} className="h-5 w-5 text-purple-500" />;
      case 'mention':
        return <MessageCircle {...iconProps} className="h-5 w-5 text-green-500" />;
      case 'follow':
        return <UserPlus {...iconProps} className="h-5 w-5 text-blue-500" />;
      default:
        return <Bell {...iconProps} />;
    }
  };

  const getTypeLabel = (type: Notification['type']) => {
    switch (type) {
      case 'like': return 'Curtidas';
      case 'comment': return 'Comentários';
      case 'achievement': return 'Conquistas';
      case 'group_invite': return 'Convites';
      case 'mention': return 'Menções';
      case 'follow': return 'Seguidores';
      default: return 'Outras';
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    // Marcar como lida
    if (!notification.isRead) {
      setNotifications(prev => 
        prev.map(n => 
          n.id === notification.id ? { ...n, isRead: true } : n
        )
      );
    }

    // Navegar para o link se existir
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(n => ({ ...n, isRead: true }))
    );
  };

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = 
      notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === "all" || notification.type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const unreadNotifications = filteredNotifications.filter(n => !n.isRead);
  const readNotifications = filteredNotifications.filter(n => n.isRead);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 lg:ml-64">
          <div className="container mx-auto px-4 py-6 max-w-4xl">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Notificações</h1>
                <p className="text-muted-foreground">
                  Acompanhe todas as suas interações e atualizações
                </p>
              </div>
              
              {unreadCount > 0 && (
                <Button onClick={markAllAsRead} className="self-start sm:self-auto">
                  <CheckCheck className="mr-2 h-4 w-4" />
                  Marcar todas como lidas ({unreadCount})
                </Button>
              )}
            </div>

            {/* Filters */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar notificações..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-full sm:w-48">
                      <Filter className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="Filtrar por tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os tipos</SelectItem>
                      <SelectItem value="like">Curtidas</SelectItem>
                      <SelectItem value="comment">Comentários</SelectItem>
                      <SelectItem value="achievement">Conquistas</SelectItem>
                      <SelectItem value="group_invite">Convites</SelectItem>
                      <SelectItem value="mention">Menções</SelectItem>
                      <SelectItem value="follow">Seguidores</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Notifications Tabs */}
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="all">
                  Todas ({filteredNotifications.length})
                </TabsTrigger>
                <TabsTrigger value="unread">
                  Não lidas ({unreadNotifications.length})
                </TabsTrigger>
                <TabsTrigger value="read">
                  Lidas ({readNotifications.length})
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="all" className="mt-6">
                <NotificationsList 
                  notifications={filteredNotifications}
                  onNotificationClick={handleNotificationClick}
                  getNotificationIcon={getNotificationIcon}
                  getTypeLabel={getTypeLabel}
                />
              </TabsContent>
              
              <TabsContent value="unread" className="mt-6">
                <NotificationsList 
                  notifications={unreadNotifications}
                  onNotificationClick={handleNotificationClick}
                  getNotificationIcon={getNotificationIcon}
                  getTypeLabel={getTypeLabel}
                />
              </TabsContent>
              
              <TabsContent value="read" className="mt-6">
                <NotificationsList 
                  notifications={readNotifications}
                  onNotificationClick={handleNotificationClick}
                  getNotificationIcon={getNotificationIcon}
                  getTypeLabel={getTypeLabel}
                />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}

interface NotificationsListProps {
  notifications: Notification[];
  onNotificationClick: (notification: Notification) => void;
  getNotificationIcon: (type: Notification['type']) => JSX.Element;
  getTypeLabel: (type: Notification['type']) => string;
}

function NotificationsList({ 
  notifications, 
  onNotificationClick, 
  getNotificationIcon, 
  getTypeLabel 
}: NotificationsListProps) {
  if (notifications.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            Nenhuma notificação encontrada
          </h3>
          <p className="text-muted-foreground">
            Quando você receber notificações, elas aparecerão aqui.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {notifications.map((notification) => (
        <Card 
          key={notification.id}
          className={`
            transition-all duration-200 cursor-pointer hover:bg-gaming-surface/50
            ${!notification.isRead ? 'border-l-4 border-l-primary bg-gaming-surface/30' : ''}
          `}
          onClick={() => onNotificationClick(notification)}
        >
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 mt-1">
                {getNotificationIcon(notification.type)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className={`text-sm leading-5 mb-1 ${
                      !notification.isRead 
                        ? 'font-medium text-foreground' 
                        : 'text-muted-foreground'
                    }`}>
                      <span className="font-medium text-foreground">
                        {notification.title}
                      </span>{' '}
                      {notification.message}
                    </p>
                    
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{notification.time}</span>
                      <Badge variant="secondary" className="text-xs">
                        {getTypeLabel(notification.type)}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {notification.link && (
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    )}
                    {!notification.isRead && (
                      <div className="h-2 w-2 rounded-full bg-primary"></div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}