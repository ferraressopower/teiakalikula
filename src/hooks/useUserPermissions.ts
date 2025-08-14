import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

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
    const loadPermissions = async () => {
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

      try {
        // Get user profile with role from Supabase
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('role')
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error fetching user profile:', error);
          setLoading(false);
          return;
        }

        const isAdmin = profile?.role === 'admin';
        
        const newPermissions: UserPermissions = {
          isAdmin,
          isModerator: isAdmin, // Only admin for now
          canCreateGroups: isAdmin,
          canModerateGroups: isAdmin,
          canManageUsers: isAdmin,
        };

        setPermissions(newPermissions);
      } catch (error) {
        console.error('Error loading permissions:', error);
      } finally {
        setLoading(false);
      }
    };

    loadPermissions();
  }, [user]);

  return { permissions, loading, user };
}