import { useState, useEffect } from 'react';

export interface UserPermissions {
  canCreateGroups: boolean;
  canModerateGroups: boolean;
  canManageUsers: boolean;
  isAdmin: boolean;
  isModerator: boolean;
}

// Mock user data - em uma aplicação real, isso viria de um sistema de autenticação
const mockUser = {
  id: "1",
  name: "Você",
  email: "admin@example.com",
  role: "admin", // "admin", "moderator", "user"
};

export function useUserPermissions() {
  const [permissions, setPermissions] = useState<UserPermissions>({
    canCreateGroups: false,
    canModerateGroups: false,
    canManageUsers: false,
    isAdmin: false,
    isModerator: false,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simula carregamento de permissões do usuário
    const loadPermissions = () => {
      const userRole = mockUser.role;
      
      const newPermissions: UserPermissions = {
        isAdmin: userRole === "admin",
        isModerator: userRole === "moderator" || userRole === "admin",
        canCreateGroups: userRole === "admin" || userRole === "moderator",
        canModerateGroups: userRole === "admin" || userRole === "moderator",
        canManageUsers: userRole === "admin",
      };

      setPermissions(newPermissions);
      setLoading(false);
    };

    // Simula delay de rede
    const timer = setTimeout(loadPermissions, 100);
    
    return () => clearTimeout(timer);
  }, []);

  return { permissions, loading, user: mockUser };
}