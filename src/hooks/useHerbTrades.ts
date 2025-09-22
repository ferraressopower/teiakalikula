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
  const [loading, setLoading] = useState(true);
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
    } catch (error) {
      console.error('Error fetching user chats:', error);
    }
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

    // Check if chat already exists
    const { data: existingChat } = await supabase
      .from('trade_chats')
      .select('id')
      .eq('trade_id', tradeId)
      .eq('initiator_id', user.id)
      .eq('recipient_id', recipientId)
      .eq('is_active', true)
      .single();

    if (existingChat) {
      throw new Error('Chat already exists');
    }

    const { data, error } = await supabase
      .from('trade_chats')
      .insert({
        trade_id: tradeId,
        initiator_id: user.id,
        recipient_id: recipientId
      })
      .select()
      .single();

    if (error) throw error;
    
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

  // Get unread messages count for a chat
  const getUnreadMessagesCount = async (chatId: string): Promise<number> => {
    if (!user) return 0;
    
    const { data, error } = await supabase
      .from('trade_messages')
      .select('id')
      .eq('chat_id', chatId)
      .neq('sender_id', user.id);

    if (error) {
      console.error('Error fetching unread messages:', error);
      return 0;
    }
    
    return data?.length || 0;
  };

  // Get chat by trade ID for current user
  const getChatByTradeId = async (tradeId: string): Promise<TradeChat | null> => {
    if (!user) return null;
    
    const { data, error } = await supabase
      .from('trade_chats')
      .select('*')
      .eq('trade_id', tradeId)
      .or(`initiator_id.eq.${user.id},recipient_id.eq.${user.id}`)
      .eq('is_active', true)
      .single();

    if (error) {
      console.error('Error fetching chat by trade ID:', error);
      return null;
    }
    
    return data as TradeChat;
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

    // Call the complete_trade function
    const { data, error: functionError } = await supabase
      .rpc('complete_trade', { p_chat_id: chatId });

    if (functionError) throw functionError;

    // Refresh data
    fetchTrades();
    fetchUserChats();
    
    return data;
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
        if (user) fetchUserChats();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(tradesSubscription);
      supabase.removeChannel(chatsSubscription);
    };
  }, [user]);

  return {
    trades,
    userChats,
    loading,
    createTrade,
    initiateChat,
    sendMessage,
    getChatMessages,
    getUnreadMessagesCount,
    getChatByTradeId,
    confirmTrade,
    deleteTrade,
    fetchTrades,
    fetchUserChats
  };
}