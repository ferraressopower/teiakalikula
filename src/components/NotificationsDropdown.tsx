import { 
  Bell, 
  Heart, 
  MessageCircle, 
  Trophy, 
  UserPlus, 
  Users, 
  Eye,
  CheckCheck,
  ExternalLink 
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Notification {
  id: string;
  type: 'like' | 'comment' | 'achievement' | 'group_invite' | 'mention' | 'follow';
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  link?: string;
  avatar?: string;
}

export function NotificationsDropdown() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'like',
      title: 'Maria Silva',
      message: 'curtiu o seu post sobre React 18',
      time: '2 min atrás',
      isRead: false,
      link: '/post/123'
    },
    {
      id: '2',
      type: 'comment',
      title: 'João Santos',
      message: 'comentou: "Excelente tutorial! Muito útil para iniciantes."',
      time: '15 min atrás',
      isRead: false,
      link: '/post/456'
    },
    {
      id: '3',
      type: 'achievement',
      title: 'Nova Conquista!',
      message: 'Você desbloqueou a conquista "Primeiro Post Popular"',
      time: '1 hora atrás',
      isRead: false,
      link: '/achievements'
    },
    {
      id: '4',
      type: 'group_invite',
      title: 'Convite para Grupo',
      message: 'Você foi convidado para o grupo "React Developers Brasil"',
      time: '2 horas atrás',
      isRead: true,
      link: '/groups/react-brasil'
    },
    {
      id: '5',
      type: 'mention',
      title: 'Ana Costa',
      message: 'mencionou você em uma discussão sobre TypeScript',
      time: '3 horas atrás',
      isRead: true,
      link: '/post/789'
    },
    {
      id: '6',
      type: 'follow',
      title: 'Pedro Lima',
      message: 'começou a seguir você',
      time: '1 dia atrás',
      isRead: true,
      link: '/profile/pedro-lima'
    }
  ]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getNotificationIcon = (type: Notification['type']) => {
    const iconProps = { className: "h-4 w-4" };
    
    switch (type) {
      case 'like':
        return <Heart {...iconProps} className="h-4 w-4 text-red-500" />;
      case 'comment':
        return <MessageCircle {...iconProps} className="h-4 w-4 text-blue-500" />;
      case 'achievement':
        return <Trophy {...iconProps} className="h-4 w-4 text-yellow-500" />;
      case 'group_invite':
        return <Users {...iconProps} className="h-4 w-4 text-purple-500" />;
      case 'mention':
        return <MessageCircle {...iconProps} className="h-4 w-4 text-green-500" />;
      case 'follow':
        return <UserPlus {...iconProps} className="h-4 w-4 text-blue-500" />;
      default:
        return <Bell {...iconProps} />;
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

  const handleViewAll = () => {
    navigate('/notifications');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative hover-scale">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-gaming-neon-purple text-gaming-dark text-xs animate-pulse">
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        className="w-80 bg-gaming-surface border-border/50 shadow-xl animate-scale-in" 
        align="end" 
        forceMount
        sideOffset={5}
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              <span className="font-medium text-foreground">Notificações</span>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={markAllAsRead}
                  className="text-xs h-7 px-2 hover:bg-gaming-surface/60"
                >
                  <CheckCheck className="h-3 w-3 mr-1" />
                  Marcar todas como lidas
                </Button>
              )}
            </div>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator className="bg-border/50" />
        
        {notifications.length === 0 ? (
          <div className="p-4 text-center text-muted-foreground">
            <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhuma notificação</p>
          </div>
        ) : (
          <ScrollArea className="h-96">
            <div className="p-1">
              {notifications.map((notification) => (
                <DropdownMenuItem
                  key={notification.id}
                  className={`
                    p-3 cursor-pointer transition-all duration-200
                    hover:bg-gaming-surface/60 focus:bg-gaming-surface/60
                    ${!notification.isRead ? 'bg-gaming-surface/30 border-l-2 border-l-primary' : ''}
                  `}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex gap-3 w-full">
                    <div className="flex-shrink-0 mt-0.5">
                      {getNotificationIcon(notification.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm leading-5 ${
                          !notification.isRead 
                            ? 'font-medium text-foreground' 
                            : 'text-muted-foreground'
                        }`}>
                          <span className="font-medium text-foreground">
                            {notification.title}
                          </span>{' '}
                          {notification.message}
                        </p>
                        {notification.link && (
                          <ExternalLink className="h-3 w-3 text-muted-foreground flex-shrink-0 mt-0.5" />
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">
                          {notification.time}
                        </p>
                        {!notification.isRead && (
                          <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0"></div>
                        )}
                      </div>
                    </div>
                  </div>
                </DropdownMenuItem>
              ))}
            </div>
          </ScrollArea>
        )}
        
        <DropdownMenuSeparator className="bg-border/50" />
        
        <DropdownMenuItem 
          className="hover:bg-gaming-surface/60 focus:bg-gaming-surface/60 cursor-pointer p-3"
          onClick={handleViewAll}
        >
          <div className="flex items-center justify-center w-full gap-2 text-primary">
            <Eye className="h-4 w-4" />
            <span className="font-medium">Ver todas as notificações</span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}