import { useState, useEffect } from 'react';
import nexusHubLogo from '@/assets/nexus-hub-logo.png';

export function useNotificationPermission() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    // Check if browser supports notifications
    if ('Notification' in window) {
      setSupported(true);
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = async (): Promise<NotificationPermission> => {
    if (!supported) {
      return 'denied';
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return 'denied';
    }
  };

  const showNotification = (title: string, options?: NotificationOptions) => {
    if (permission === 'granted' && supported) {
      return new Notification(title, {
        ...options,
        icon: nexusHubLogo,
        badge: nexusHubLogo,
      });
    }
    return null;
  };

  return {
    permission,
    supported,
    requestPermission,
    showNotification,
    canShowNotifications: permission === 'granted' && supported,
  };
}