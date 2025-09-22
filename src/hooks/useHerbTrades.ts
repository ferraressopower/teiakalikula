import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface HerbTrade {
  id: string;
  user_id: string;
  has_herb: string;
  wants_herb: string;
  location: string;
  latitude: number;
  longitude: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  profiles?: {
    display_name: string;
    avatar_url?: string;
  } | null;
}

export interface TradeChat {
  id: string;
  trade_id: string;
  initiator_id: string;
  recipient_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TradeMessage {
  id: string;
  chat_id: string;
  sender_id: string;
  content: string;
  message_type: string;
  file_url?: string;
  created_at: string;
}

export function useHerbTrades() {
  const [trades, setTrades] = useState<HerbTrade[]>([]);
  const [userChats, setUserChats] = useState<TradeChat[]>([]);
  const [activeChatsAll, setActiveChatsAll] = useState<TradeChat[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadMessages, setUnreadMessages] = useState<Map<string, number>>(new Map());
  const { user } = useAuth();

  // Fetch all active trades
  const fetchTrades = async () => {
    try {
      console.log("[useHerbTrades] Fetching trades...");
      const { data, error } = await supabase
        .from('herb_trades')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error("[useHerbTrades] Error fetching trades:", error);
        throw error;
      }

      // Fetch profiles separately (no FK relationship in schema)
      const userIds = (data || []).map((t: any) => t.user_id).filter(Boolean);
      let profileMap = new Map<string, { display_name: string; avatar_url?: string | null }>();
      if (userIds.length) {
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('user_id, display_name, avatar_url')
          .in('user_id', Array.from(new Set(userIds)));
        if (!profilesError && profilesData) {
          profileMap = new Map(
            profilesData.map((p: any) => [p.user_id, { display_name: p.display_name, avatar_url: p.avatar_url }])
          );
        }
      }

      const tradesWithProfiles = (data || []).map((t: any) => ({
        ...t,
        profiles: profileMap.get(t.user_id) || null,
      }));
      console.log("[useHerbTrades] Trades data (with profiles):", tradesWithProfiles);
      setTrades((tradesWithProfiles as unknown as HerbTrade[]) || []);
    } catch (error) {
      console.error('[useHerbTrades] Error fetching trades:', error);
    } finally {
      console.log("[useHerbTrades] Setting loading to false");
      setLoading(false);
    }
  };

  // Fetch user's active chats
  const fetchUserChats = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('trade_chats')
        .select('*')
        .or(`initiator_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .eq('is_active', true)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setUserChats(data || []);
      
      // Count unread messages for each chat
      await fetchUnreadMessageCounts(data || []);
    } catch (error) {
      console.error('Error fetching user chats:', error);
    }
  };
 
  // Fetch all active chats for all trades (to block third parties)
  const fetchActiveChatsAll = async () => {
    try {
      const { data, error } = await supabase
        .from('trade_chats')
        .select('*')
        .eq('is_active', true);
      if (error) throw error;
      setActiveChatsAll(data || []);
    } catch (error) {
      console.error('Error fetching all active chats:', error);
    }
  };
 
  // Count unread messages per chat
  const fetchUnreadMessageCounts = async (chats: TradeChat[]) => {
    if (!user) return;

    const unreadCounts = new Map<string, number>();
    
    for (const chat of chats) {
      try {
        // Count messages from the other user since the chat was created
        const { count } = await supabase
          .from('trade_messages')
          .select('*', { count: 'exact', head: true })
          .eq('chat_id', chat.id)
          .neq('sender_id', user.id);
        
        if (count && count > 0) {
          unreadCounts.set(chat.trade_id, count);
        }
      } catch (error) {
        console.error('Error counting unread messages:', error);
      }
    }
    
    setUnreadMessages(unreadCounts);
  };

  // Check if trade has an active chat (globally)
  const hasActiveChat = (tradeId: string): boolean => {
    return activeChatsAll.some(chat => chat.trade_id === tradeId && chat.is_active);
  };

  // Create a new trade
  const createTrade = async (tradeData: {
    has_herb: string;
    wants_herb: string;
    location: string;
    latitude: number;
    longitude: number;
  }) => {
    if (!user) throw new Error('User not authenticated');

    // Check if user already has an active trade
    const { data: existingTrade } = await supabase
      .from('herb_trades')
      .select('id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .single();

    if (existingTrade) {
      throw new Error('Você já possui uma troca ativa');
    }

    const { data, error } = await supabase
      .from('herb_trades')
      .insert({
        user_id: user.id,
        ...tradeData
      })
      .select()
      .single();

    if (error) throw error;
    
    // Refresh trades list
    fetchTrades();
    return data;
  };

  // Initiate a chat for a trade
  const initiateChat = async (tradeId: string, recipientId: string) => {
    if (!user) throw new Error('User not authenticated');

    // Check if trade already has any active chat
    const { data: anyActiveChat, error: activeChatError } = await supabase
      .from('trade_chats')
      .select('*')
      .eq('trade_id', tradeId)
      .eq('is_active', true)
      .maybeSingle();

    if (activeChatError) {
      console.error('[useHerbTrades] Error checking active chats:', activeChatError);
    }

    // If there is an active chat and the current user is NOT a participant, block initiation
    if (anyActiveChat && anyActiveChat.initiator_id !== user.id && anyActiveChat.recipient_id !== user.id) {
      throw new Error('Esta troca já possui uma conversa ativa. Aguarde a conclusão da negociação atual.');
    }

    // If there is an active chat and the current user is one of the participants, just return it
    if (anyActiveChat && (anyActiveChat.initiator_id === user.id || anyActiveChat.recipient_id === user.id)) {
      return anyActiveChat;
    }

    console.log('[useHerbTrades] Checking for existing chat:', { tradeId, initiatorId: user.id, recipientId });

    // Check if chat already exists (in any direction)
    const { data: existingChat } = await supabase
      .from('trade_chats')
      .select('*')
      .eq('trade_id', tradeId)
      .eq('is_active', true)
      .or(`and(initiator_id.eq.${user.id},recipient_id.eq.${recipientId}),and(initiator_id.eq.${recipientId},recipient_id.eq.${user.id})`)
      .maybeSingle();

    if (existingChat) {
      console.log('[useHerbTrades] Found existing chat:', existingChat);
      return existingChat;
    }

    console.log('[useHerbTrades] Creating new chat...');
    const { data, error } = await supabase
      .from('trade_chats')
      .insert({
        trade_id: tradeId,
        initiator_id: user.id,
        recipient_id: recipientId
      })
      .select()
      .single();

    if (error) {
      console.error('[useHerbTrades] Error creating chat:', error);
      throw error;
    }
    
    console.log('[useHerbTrades] Chat created successfully:', data);
    
    // Refresh user chats
    fetchUserChats();
    return data;
  };

  // Send a message in a chat
  const sendMessage = async (chatId: string, content: string, messageType: 'text' | 'image' | 'video' = 'text', fileUrl?: string) => {
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('trade_messages')
      .insert({
        chat_id: chatId,
        sender_id: user.id,
        content,
        message_type: messageType,
        file_url: fileUrl
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  };

  // Get messages for a specific chat
  const getChatMessages = async (chatId: string): Promise<TradeMessage[]> => {
    const { data, error } = await supabase
      .from('trade_messages')
      .select('*')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data as TradeMessage[]) || [];
  };

  // Confirm a trade
  const confirmTrade = async (chatId: string) => {
    if (!user) throw new Error('User not authenticated');

    // Check if user already confirmed
    const { data: existingConfirmation } = await supabase
      .from('trade_confirmations')
      .select('id')
      .eq('chat_id', chatId)
      .eq('user_id', user.id)
      .single();

    if (existingConfirmation) {
      throw new Error('Trade already confirmed by this user');
    }

    const { error: insertError } = await supabase
      .from('trade_confirmations')
      .insert({
        chat_id: chatId,
        user_id: user.id
      });

    if (insertError) throw insertError;

    // Check if both users have confirmed
    const { data: allConfirmations } = await supabase
      .from('trade_confirmations')
      .select('user_id')
      .eq('chat_id', chatId);

    // Only complete trade if both users confirmed
    if (allConfirmations && allConfirmations.length >= 2) {
      const { data, error: functionError } = await supabase
        .rpc('complete_trade', { p_chat_id: chatId });

      if (functionError) throw functionError;

      // Refresh data
      fetchTrades();
      fetchUserChats();
      
      return data; // returns 'completed_awarded' or 'already_completed'
    }

    return null;
  };

  // Delete a trade (only by owner or admin)
  const deleteTrade = async (tradeId: string, isAdmin: boolean = false) => {
    if (!user) throw new Error('User not authenticated');

    if (isAdmin) {
      // Admin can delete any trade
      const { error } = await supabase
        .from('herb_trades')
        .delete()
        .eq('id', tradeId);

      if (error) throw error;
    } else {
      // Regular user can only delete their own trade
      const { error } = await supabase
        .from('herb_trades')
        .delete()
        .eq('id', tradeId)
        .eq('user_id', user.id);

      if (error) throw error;
    }
    
    // Refresh trades list
    fetchTrades();
  };

  // Subscribe to real-time updates
  useEffect(() => {
    console.log("[useHerbTrades] useEffect triggered, user:", user?.id);
    fetchTrades();
    fetchActiveChatsAll();
    if (user) {
      fetchUserChats();
    }

    // Subscribe to trades changes
    const tradesSubscription = supabase
      .channel('herb_trades_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'herb_trades'
      }, () => {
        fetchTrades();
      })
      .subscribe();

    // Subscribe to chats changes
    const chatsSubscription = supabase
      .channel('trade_chats_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'trade_chats'
      }, () => {
        fetchActiveChatsAll();
        if (user) fetchUserChats();
      })
      .subscribe();

    // Subscribe to message changes for unread count updates
    const messagesSubscription = supabase
      .channel('trade_messages_changes')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'trade_messages'
      }, () => {
        fetchActiveChatsAll();
        if (user) fetchUserChats();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(tradesSubscription);
      supabase.removeChannel(chatsSubscription);
      supabase.removeChannel(messagesSubscription);
    };
  }, [user]);

  return {
    trades,
    userChats,
    loading,
    unreadMessages,
    hasActiveChat,
    createTrade,
    initiateChat,
    sendMessage,
    getChatMessages,
    confirmTrade,
    deleteTrade,
    fetchTrades,
    fetchUserChats
  };
}