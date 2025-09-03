import { useEffect } from 'react';
import { Bell, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useUserSettings } from '@/hooks/useUserSettings';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export function NotificationsTab() {
  const { 
    settings, 
    loading, 
    updateSettings,
    canReceivePushNotifications,
    requestNotificationPermission 
  } = useUserSettings();
  const { toast } = useToast();

  const handleToggle = async (field: string, value: boolean) => {
    if (!settings) return;

    // If enabling push notifications, request permission first
    if (field === 'push_notifications' && value) {
      const hasPermission = await requestNotificationPermission();
      if (!hasPermission) {
        toast({
          title: "Permissão negada",
          description: "Para receber notificações, permita o acesso nas configurações do navegador.",
          variant: "destructive",
        });
        return;
      }
    }

    try {
      await updateSettings({ [field]: value });
      toast({
        title: "Configuração atualizada",
        description: "Suas preferências de notificação foram salvas.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar as configurações.",
        variant: "destructive",
      });
    }
  };

  const getNotificationStatus = () => {
    if (!('Notification' in window)) {
      return { status: 'unsupported', text: 'Não suportado', color: 'destructive' };
    }
    
    switch (Notification.permission) {
      case 'granted':
        return { status: 'granted', text: 'Permitido', color: 'default' };
      case 'denied':
        return { status: 'denied', text: 'Negado', color: 'destructive' };
      default:
        return { status: 'default', text: 'Pendente', color: 'secondary' };
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-muted/20 rounded-lg animate-pulse" />
        <div className="h-24 bg-muted/20 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!settings) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">
            Erro ao carregar configurações de notificação.
          </p>
        </CardContent>
      </Card>
    );
  }

  const notificationStatus = getNotificationStatus();

  return (
    <div className="space-y-6">
      {/* Push Notifications Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Status das Notificações Push
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Notificações no Navegador</Label>
              <p className="text-sm text-muted-foreground">
                Receba notificações em tempo real, mesmo em outras abas
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={notificationStatus.color as any}>
                {notificationStatus.status === 'granted' && <Check className="h-3 w-3 mr-1" />}
                {notificationStatus.status === 'denied' && <X className="h-3 w-3 mr-1" />}
                {notificationStatus.text}
              </Badge>
              <Switch
                checked={settings.push_notifications && canReceivePushNotifications()}
                onCheckedChange={(checked) => handleToggle('push_notifications', checked)}
              />
            </div>
          </div>

          {notificationStatus.status === 'denied' && (
            <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
              <p className="text-sm text-destructive">
                Notificações foram negadas. Para habilitar, acesse as configurações do navegador e permita notificações para este site.
              </p>
            </div>
          )}

          {notificationStatus.status === 'unsupported' && (
            <div className="p-3 bg-muted/20 rounded-lg border">
              <p className="text-sm text-muted-foreground">
                Seu navegador não suporta notificações push.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notification Types */}
      <Card>
        <CardHeader>
          <CardTitle>Tipos de Notificações</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Comentários nos meus posts</Label>
              <p className="text-sm text-muted-foreground">
                Receba notificações quando alguém comentar em suas publicações
              </p>
            </div>
            <Switch
              checked={settings.notification_comments}
              onCheckedChange={(checked) => handleToggle('notification_comments', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Menções (@você)</Label>
              <p className="text-sm text-muted-foreground">
                Receba notificações quando alguém mencionar você em posts ou comentários
              </p>
            </div>
            <Switch
              checked={settings.notification_mentions}
              onCheckedChange={(checked) => handleToggle('notification_mentions', checked)}
            />
          </div>

          {!settings.push_notifications && (
            <div className="p-3 bg-warning/10 rounded-lg border border-warning/20">
              <p className="text-sm text-warning">
                As notificações push estão desabilitadas. Habilite-as acima para receber notificações em tempo real.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Notification */}
      {settings.push_notifications && canReceivePushNotifications() && (
        <Card>
          <CardHeader>
            <CardTitle>Testar Notificações</CardTitle>
          </CardHeader>
          <CardContent>
            <Button 
              variant="outline" 
              onClick={() => {
                new Notification('🎉 Teste de Notificação', {
                  body: 'Suas notificações estão funcionando perfeitamente!',
                  icon: '/favicon.ico',
                });
                toast({
                  title: "Notificação enviada",
                  description: "Verifique se a notificação apareceu no seu navegador.",
                });
              }}
            >
              Enviar Notificação de Teste
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}