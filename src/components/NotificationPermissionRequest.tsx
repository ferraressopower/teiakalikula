import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bell, BellOff } from 'lucide-react';
import { useNotificationPermission } from '@/hooks/useNotificationPermission';
import { toast } from 'sonner';

export function NotificationPermissionRequest() {
  const { permission, supported, requestPermission } = useNotificationPermission();
  const [hasAsked, setHasAsked] = useState(false);

  useEffect(() => {
    // Auto-request permission if supported and not yet decided
    if (supported && permission === 'default' && !hasAsked) {
      // Wait a bit before asking to not overwhelm user on first visit
      const timer = setTimeout(() => {
        handleRequestPermission();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [supported, permission, hasAsked]);

  const handleRequestPermission = async () => {
    setHasAsked(true);
    try {
      const result = await requestPermission();
      if (result === 'granted') {
        toast.success('Notificações ativadas! Você receberá notificações de menções e comentários.');
      } else if (result === 'denied') {
        toast.error('Notificações bloqueadas. Você pode ativá-las nas configurações do navegador.');
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
    }
  };

  // Don't show anything if permission is already granted or not supported
  if (!supported || permission === 'granted' || permission === 'denied') {
    return null;
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleRequestPermission}
      className="text-muted-foreground hover:text-foreground"
    >
      <Bell className="h-4 w-4 mr-2" />
      Ativar notificações
    </Button>
  );
}