import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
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

  // Fetch groups from Supabase
  const fetchGroups = async () => {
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
        category: 'Tecnologia', // Default category - you can add real category later
        thumbnail: group.cover_image || "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&h=400&fit=crop",
        isPrivate: false, // Default - you can add real privacy setting later
        isJoined: userMemberships.includes(group.id),
        isAdmin: group.created_by === user?.id
      }));

      setGroups(convertedGroups);
    } catch (error) {
      console.error('Error fetching groups:', error);
      toast.error('Erro ao carregar grupos');
    }
  };

  // Fetch groups when component mounts, user changes, or member counts change
  useEffect(() => {
    fetchGroups();
  }, [user, getMemberCount]);

  const joinGroup = (groupId: string) => {
    if (!user) {
      toast.error('Você precisa estar logado para entrar em um grupo');
      return;
    }

    // Insert group membership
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
          // Update local state
          setGroups(prev => prev.map(group => 
            group.id === groupId 
              ? { ...group, isJoined: true, members: group.members + 1 }
              : group
          ));
        }
      });
  };

  const leaveGroup = (groupId: string) => {
    if (!user) {
      toast.error('Você precisa estar logado para sair de um grupo');
      return;
    }

    // Remove group membership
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
          // Update local state
          setGroups(prev => prev.map(group => 
            group.id === groupId 
              ? { ...group, isJoined: false, members: Math.max(0, group.members - 1) }
              : group
          ));
        }
      });
  };

  const getGroupById = (id: string): Group | undefined => {
    return groups.find(group => group.id === id);
  };

  const updateGroupCoverImage = async (groupId: string, imageFile: File | null): Promise<void> => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    try {
      let coverImageUrl = null;
      
      if (imageFile) {
        // Upload to Supabase Storage
        const fileName = `${groupId}-${Date.now()}.${imageFile.name.split('.').pop()}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('groups')
          .upload(`covers/${fileName}`, imageFile);

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('groups')
          .getPublicUrl(`covers/${fileName}`);
        
        coverImageUrl = urlData.publicUrl;
      }

      // Update group cover image in database
      const { error: updateError } = await supabase
        .from('groups')
        .update({ cover_image: coverImageUrl })
        .eq('id', groupId)
        .eq('created_by', user.id);

      if (updateError) throw updateError;

      // Update local state
      setGroups(prev => prev.map(group => 
        group.id === groupId 
          ? { ...group, thumbnail: coverImageUrl || group.thumbnail }
          : group
      ));

    } catch (error) {
      console.error('Error updating group cover image:', error);
      throw error;
    }
  };

  return (
    <GroupContext.Provider value={{
      groups,
      setGroups,
      joinGroup,
      leaveGroup,
      getGroupById,
      updateGroupCoverImage,
    }}>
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