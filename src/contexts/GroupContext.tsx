
import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { generateThumbnail, generateFallbackThumbnail } from '@/utils/imageUtils';
import { useGroupMembers } from '@/hooks/useGroupMembers';

interface Group {
  id: string;
  name: string;
  description: string;
  members: number;
  category: string;
  thumbnail: string;
  isPrivate: boolean;
  isJoined: boolean;
  isAdmin?: boolean;
}

interface GroupContextType {
  groups: Group[];
  setGroups: React.Dispatch<React.SetStateAction<Group[]>>;
  joinGroup: (groupId: string) => void;
  leaveGroup: (groupId: string) => void;
  getGroupById: (id: string) => Group | undefined;
  updateGroupCoverImage: (groupId: string, imageFile: File | null) => Promise<void>;
}

const GroupContext = createContext<GroupContextType | undefined>(undefined);

export function GroupProvider({ children }: { children: ReactNode }) {
  const [groups, setGroups] = useState<Group[]>([]);
  const { user } = useAuth();
  const { getMemberCount } = useGroupMembers();

  // Memoizar o fetch de grupos para evitar chamadas desnecessárias
  const fetchGroups = useCallback(async () => {
    try {
      const { data: groupsData, error: groupsError } = await supabase
        .from('groups')
        .select('*')
        .order('created_at', { ascending: false });

      if (groupsError) throw groupsError;

      if (!groupsData) {
        setGroups([]);
        return;
      }

      // Get user's group memberships if logged in
      let userMemberships: string[] = [];
      if (user) {
        const { data: membershipData, error: membershipError } = await supabase
          .from('group_members')
          .select('group_id')
          .eq('user_id', user.id);

        if (membershipError) {
          console.error('Error fetching user memberships:', membershipError);
        } else {
          userMemberships = membershipData?.map(m => m.group_id) || [];
        }
      }

      // Convert database groups to frontend format
      const convertedGroups: Group[] = groupsData.map(group => ({
        id: group.id,
        name: group.name,
        description: group.description || '',
        members: getMemberCount(group.id),
        category: 'Tecnologia',
        thumbnail: group.cover_image || "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&h=400&fit=crop",
        isPrivate: false,
        isJoined: userMemberships.includes(group.id),
        isAdmin: group.created_by === user?.id
      }));

      // Apenas atualizar se houve mudanças significativas
      setGroups(prevGroups => {
        const hasChanged = JSON.stringify(prevGroups) !== JSON.stringify(convertedGroups);
        return hasChanged ? convertedGroups : prevGroups;
      });
    } catch (error) {
      console.error('Error fetching groups:', error);
      toast.error('Erro ao carregar grupos');
    }
  }, [user, getMemberCount]);

  // Fetch groups quando necessário, mas evitar chamadas excessivas
  useEffect(() => {
    let isMounted = true;
    
    const loadGroups = async () => {
      if (isMounted) {
        await fetchGroups();
      }
    };

    loadGroups();
    
    return () => {
      isMounted = false;
    };
  }, [user?.id]); // Só refetch quando o user.id muda

  const joinGroup = useCallback((groupId: string) => {
    if (!user) {
      toast.error('Você precisa estar logado para entrar em um grupo');
      return;
    }

    supabase
      .from('group_members')
      .insert({
        group_id: groupId,
        user_id: user.id,
        role: 'member'
      })
      .then(({ error }) => {
        if (error) {
          console.error('Error joining group:', error);
          toast.error('Erro ao entrar no grupo');
        } else {
          toast.success('Você entrou no grupo!');
          setGroups(prev => prev.map(group => 
            group.id === groupId 
              ? { ...group, isJoined: true, members: group.members + 1 }
              : group
          ));
        }
      });
  }, [user]);

  const leaveGroup = useCallback((groupId: string) => {
    if (!user) {
      toast.error('Você precisa estar logado para sair de um grupo');
      return;
    }

    supabase
      .from('group_members')
      .delete()
      .eq('group_id', groupId)
      .eq('user_id', user.id)
      .then(({ error }) => {
        if (error) {
          console.error('Error leaving group:', error);
          toast.error('Erro ao sair do grupo');
        } else {
          toast.success('Você saiu do grupo');
          setGroups(prev => prev.map(group => 
            group.id === groupId 
              ? { ...group, isJoined: false, members: Math.max(0, group.members - 1) }
              : group
          ));
        }
      });
  }, [user]);

  // Memoizar getGroupById para evitar re-criação desnecessária
  const getGroupById = useCallback((id: string): Group | undefined => {
    return groups.find(group => group.id === id);
  }, [groups]);

  const updateGroupCoverImage = useCallback(async (groupId: string, imageFile: File | null): Promise<void> => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    try {
      let coverImageUrl = null;
      
      if (imageFile) {
        const fileName = `${groupId}-${Date.now()}.${imageFile.name.split('.').pop()}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('groups')
          .upload(`covers/${fileName}`, imageFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('groups')
          .getPublicUrl(`covers/${fileName}`);
        
        coverImageUrl = urlData.publicUrl;
      }

      const { error: updateError } = await supabase
        .from('groups')
        .update({ cover_image: coverImageUrl })
        .eq('id', groupId)
        .eq('created_by', user.id);

      if (updateError) throw updateError;

      setGroups(prev => prev.map(group => 
        group.id === groupId 
          ? { ...group, thumbnail: coverImageUrl || group.thumbnail }
          : group
      ));

    } catch (error) {
      console.error('Error updating group cover image:', error);
      throw error;
    }
  }, [user]);

  // Memoizar o context value para evitar re-renders desnecessários
  const contextValue = useMemo(() => ({
    groups,
    setGroups,
    joinGroup,
    leaveGroup,
    getGroupById,
    updateGroupCoverImage,
  }), [groups, joinGroup, leaveGroup, getGroupById, updateGroupCoverImage]);

  return (
    <GroupContext.Provider value={contextValue}>
      {children}
    </GroupContext.Provider>
  );
}

export function useGroups(): GroupContextType {
  const context = useContext(GroupContext);
  if (context === undefined) {
    throw new Error('useGroups must be used within a GroupProvider');
  }
  return context;
}

export type { Group };
