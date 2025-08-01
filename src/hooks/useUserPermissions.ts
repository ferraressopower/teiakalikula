import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export interface UserPermissions {
  canCreateGroups: boolean;
  canModerateGroups: boolean;
  canManageUsers: boolean;
  isAdmin: boolean;
  isModerator: boolean;
}

export function useUserPermissions() {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<UserPermissions>({
    canCreateGroups: false,
    canModerateGroups: false,
    canManageUsers: false,
    isAdmin: false,
    isModerator: false,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carrega permissões baseadas no usuário autenticado
    const loadPermissions = () => {
      if (!user) {
        setPermissions({
          canCreateGroups: false,
          canModerateGroups: false,
          canManageUsers: false,
          isAdmin: false,
          isModerator: false,
        });
        setLoading(false);
        return;
      }

      // Check if user is admin based on email
      const isAdmin = user.email === 'powermembros@gmail.com';
      
      const newPermissions: UserPermissions = {
        isAdmin,
        isModerator: isAdmin, // Only admin for now
        canCreateGroups: isAdmin,
        canModerateGroups: isAdmin,
        canManageUsers: isAdmin,
      };

      setPermissions(newPermissions);
      setLoading(false);
    };

    loadPermissions();
  }, [user]);

  return { permissions, loading, user };
}