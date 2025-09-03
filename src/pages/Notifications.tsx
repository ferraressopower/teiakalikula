import React, { useState } from 'react';
import { Bell, Heart, MessageCircle, Trophy, Search, Filter } from 'lucide-react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNavigate } from 'react-router-dom';
import { useNotifications, Notification } from '@/hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';

export default function Notifications() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const { notifications, loading, markAsRead, markAllAsRead } = useNotifications();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="h-5 w-5 text-red-500" />;
      case 'comment':
        return <MessageCircle className="h-5 w-5 text-blue-500" />;
      case 'quiz_achievement':
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.read) {
      await markAsRead(notification.id);
    }
    if (notification.link) {
      navigate(notification.link);
    } else if (notification.related_post_id) {
      // Fallback for notifications without link - navigate to home with post parameter
      navigate(`/?post=${notification.related_post_id}`);
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = 
      notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || notification.type === filterType;
    return matchesSearch && matchesType;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64">
          <div className="container mx-auto px-4 py-6 max-w-4xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold">Notificações</h1>
                <p className="text-muted-foreground">Acompanhe suas interações</p>
              </div>
              {unreadCount > 0 && (
                <Button onClick={markAllAsRead}>
                  Marcar todas como lidas ({unreadCount})
                </Button>
              )}
            </div>

            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar notificações..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-48">
                      <Filter className="mr-2 h-4 w-4" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="like">Curtidas</SelectItem>
                      <SelectItem value="comment">Comentários</SelectItem>
                      <SelectItem value="quiz_achievement">Conquistas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="all">Todas ({filteredNotifications.length})</TabsTrigger>
                <TabsTrigger value="unread">Não lidas ({filteredNotifications.filter(n => !n.read).length})</TabsTrigger>
                <TabsTrigger value="read">Lidas ({filteredNotifications.filter(n => n.read).length})</TabsTrigger>
              </TabsList>
              
              <TabsContent value="all" className="mt-6">
                {loading ? <LoadingSkeleton /> : (
                  <NotificationsList 
                    notifications={filteredNotifications}
                    onNotificationClick={handleNotificationClick}
                    getNotificationIcon={getNotificationIcon}
                  />
                )}
              </TabsContent>
              
              <TabsContent value="unread" className="mt-6">
                {loading ? <LoadingSkeleton /> : (
                  <NotificationsList 
                    notifications={filteredNotifications.filter(n => !n.read)}
                    onNotificationClick={handleNotificationClick}
                    getNotificationIcon={getNotificationIcon}
                  />
                )}
              </TabsContent>
              
              <TabsContent value="read" className="mt-6">
                {loading ? <LoadingSkeleton /> : (
                  <NotificationsList 
                    notifications={filteredNotifications.filter(n => n.read)}
                    onNotificationClick={handleNotificationClick}
                    getNotificationIcon={getNotificationIcon}
                  />
                )}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(5)].map((_, i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-64" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function NotificationsList({ notifications, onNotificationClick, getNotificationIcon }: {
  notifications: Notification[];
  onNotificationClick: (notification: Notification) => void;
  getNotificationIcon: (type: string) => React.ReactNode;
}) {
  if (notifications.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">Nenhuma notificação encontrada</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {notifications.map((notification) => (
        <Card 
          key={notification.id}
          className={`cursor-pointer transition-colors ${!notification.read ? 'bg-primary/5 border-l-4 border-l-primary' : ''}`}
          onClick={() => onNotificationClick(notification)}
        >
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-1">
                {getNotificationIcon(notification.type)}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{notification.title}</p>
                <p className="text-sm text-muted-foreground">{notification.message}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true, locale: ptBR })}
                </p>
              </div>
              {!notification.read && (
                <div className="w-2 h-2 bg-primary rounded-full"></div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}