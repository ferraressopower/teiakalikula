import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/contexts/AuthContext';
import { useHerbTrades, TradeMessage, TradeChat } from '@/hooks/useHerbTrades';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Send, Image, Video, CheckCheck } from 'lucide-react';
import { EmojiPicker } from '@/components/EmojiPicker';
import { useInputEmoji } from '@/hooks/useInputEmoji';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  chat: TradeChat | null;
  trade: any;
}

export const TradeChatModal: React.FC<Props> = ({ isOpen, onClose, chat, trade }) => {
  const [messages, setMessages] = useState<TradeMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [otherUserConfirmed, setOtherUserConfirmed] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { user } = useAuth();
  const { sendMessage, getChatMessages, confirmTrade } = useHerbTrades();
  const [otherProfile, setOtherProfile] = useState<{ display_name: string; avatar_url?: string | null } | null>(null);
  const [currentUserProfile, setCurrentUserProfile] = useState<{ display_name: string; avatar_url?: string | null } | null>(null);
  const { inputRef, insertEmoji } = useInputEmoji(newMessage, setNewMessage);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!chat) return;

    console.log('[TradeChatModal] Setting up chat for:', chat.id);
    loadMessages();
    checkConfirmations();

    // Subscribe to new messages with real-time updates
    const channel = supabase
      .channel(`trade-chat-${chat.id}`, {
        config: {
          broadcast: { self: false }
        }
      })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'trade_messages',
        filter: `chat_id=eq.${chat.id}`
      }, (payload) => {
        console.log('[TradeChatModal] New message received:', payload);
        const newMessage = payload.new as TradeMessage;
        
        // Add all messages to ensure real-time sync
        setMessages(prev => {
          // Check if message already exists
          const exists = prev.some(msg => msg.id === newMessage.id);
          if (exists) return prev;
          return [...prev, newMessage];
        });
      })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'trade_confirmations',
        filter: `chat_id=eq.${chat.id}`
      }, (payload) => {
        console.log('[TradeChatModal] New confirmation received:', payload);
        checkConfirmations();
      })
      .subscribe();

    return () => {
      console.log('[TradeChatModal] Cleaning up subscription for chat:', chat.id);
      supabase.removeChannel(channel);
    };
  }, [chat]);

  // Load both participants' profiles for header
  useEffect(() => {
    if (!chat || !user) return;
    
    const otherId = chat.initiator_id === user.id ? chat.recipient_id : chat.initiator_id;
    if (!otherId) return;

    // Load other participant profile
    supabase
      .from('profiles')
      .select('display_name, avatar_url')
      .eq('user_id', otherId)
      .single()
      .then(({ data, error }) => {
        if (!error && data) {
          setOtherProfile({ display_name: data.display_name, avatar_url: data.avatar_url });
        }
      });

    // Load current user profile
    supabase
      .from('profiles')
      .select('display_name, avatar_url')
      .eq('user_id', user.id)
      .single()
      .then(({ data, error }) => {
        if (!error && data) {
          setCurrentUserProfile({ display_name: data.display_name, avatar_url: data.avatar_url });
        }
      });
  }, [chat, user]);


  const loadMessages = async () => {
    if (!chat) return;
    try {
      const chatMessages = await getChatMessages(chat.id);
      setMessages(chatMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const checkConfirmations = async () => {
    if (!chat || !user) return;
    
    try {
      const { data, error } = await supabase
        .from('trade_confirmations')
        .select('user_id')
        .eq('chat_id', chat.id);

      if (error) throw error;

      const confirmations = data || [];
      setHasConfirmed(confirmations.some(c => c.user_id === user.id));
      setOtherUserConfirmed(confirmations.some(c => c.user_id !== user.id));
    } catch (error) {
      console.error('Error checking confirmations:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !chat || !user) return;

    try {
      setLoading(true);
      console.log('[TradeChatModal] Sending message:', newMessage.trim());
      
      // Optimistically add message to UI for instant feedback
      const optimisticMessage = {
        id: `temp-${Date.now()}`,
        chat_id: chat.id,
        sender_id: user.id,
        content: newMessage.trim(),
        message_type: 'text',
        file_url: null,
        created_at: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, optimisticMessage as TradeMessage]);
      setNewMessage('');
      
      // Send the actual message
      const sentMessage = await sendMessage(chat.id, newMessage.trim());
      
      // Replace optimistic message with real one
      if (sentMessage) {
        setMessages(prev => prev.map(msg => 
          msg.id === optimisticMessage.id ? sentMessage : msg
        ));
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Erro ao enviar mensagem');
      // Remove optimistic message on error
      setMessages(prev => prev.filter(msg => !msg.id.toString().startsWith('temp-')));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmTrade = async () => {
    if (!chat) return;

    try {
      const result = await confirmTrade(chat.id);
      console.log('Confirm trade result:', result);
      
      if (result === 'completed_awarded') {
        toast.success('Troca concluída! Ambos confirmaram. +5 pontos para cada um! 🎉');
        setTimeout(() => {
          onClose();
        }, 2000);
      } else if (result === 'already_completed') {
        toast.info('Esta troca já foi concluída anteriormente.');
      } else if (result === 'already_confirmed') {
        toast.info('Você já confirmou esta troca');
      } else if (result === 'pending_other') {
        toast.success('Confirmação registrada! Aguardando o outro usuário confirmar.');
      } else {
        toast.success('Confirmação registrada!');
      }
      checkConfirmations();
    } catch (error) {
      console.error('Error confirming trade:', error);
      if (error instanceof Error) {
        if (error.message.includes('already_confirmed')) {
          toast.info('Você já confirmou esta troca');
        } else if (error.message.includes('not_participant')) {
          toast.error('Erro: você não é participante desta troca');
        } else if (error.message.includes('not_authenticated')) {
          toast.error('Erro: não autenticado');
        } else {
          toast.error(`Erro ao confirmar troca: ${error.message}`);
        }
      } else {
        toast.error('Erro ao confirmar troca');
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const otherUserId = chat?.initiator_id === user?.id ? chat?.recipient_id : chat?.initiator_id;
  const otherUserName = otherProfile?.display_name || 'Participante';

  const chatCreatedAt = chat ? new Date(chat.created_at) : null;
  const expiresAt = chatCreatedAt ? new Date(chatCreatedAt.getTime() + 7 * 24 * 60 * 60 * 1000) : null;
  const timeRemaining = expiresAt ? Math.max(0, expiresAt.getTime() - Date.now()) : 0;
  const daysRemaining = Math.floor(timeRemaining / (24 * 60 * 60 * 1000));
  const hoursRemaining = Math.floor((timeRemaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg h-[95vh] md:h-[600px] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-4 border-b flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              {/* Current user avatar */}
              <div className="w-10 h-10 rounded-full border-2 border-emerald-400 overflow-hidden">
                {currentUserProfile?.avatar_url ? (
                  <img src={currentUserProfile.avatar_url} alt="Você" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-emerald-100 to-green-200 flex items-center justify-center text-emerald-800 text-xs font-bold">
                    🌿
                  </div>
                )}
              </div>
              
              {/* Conversation indicator */}
              <div className="text-sm text-muted-foreground">↔️</div>
              
              {/* Other participant avatar */}
              <div className="w-10 h-10 rounded-full border-2 border-emerald-400 overflow-hidden">
                {otherProfile?.avatar_url ? (
                  <img src={otherProfile.avatar_url} alt={otherProfile.display_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-emerald-100 to-green-200 flex items-center justify-center text-emerald-800 text-xs font-bold">
                    🌿
                  </div>
                )}
              </div>
              
              <div className="flex flex-col">
                <h3 className="font-semibold text-sm">{otherProfile?.display_name || 'Participante'}</h3>
                <p className="text-xs text-muted-foreground">Chat da troca</p>
              </div>
            </div>
          </div>
          
          <div className="text-sm text-muted-foreground space-y-1">
            <div>🌱 <strong>{trade?.has_herb}</strong> ↔️ 🔍 <strong>{trade?.wants_herb}</strong></div>
            <div className="text-xs">
              ⏰ Expira em: <strong>{daysRemaining}d {hoursRemaining}h</strong>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 p-4 min-h-0">
          <div className="space-y-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-lg p-3 ${
                    message.sender_id === user?.id
                      ? 'bg-emerald-500 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <div className="text-sm">{message.content}</div>
                  <div className={`text-xs mt-1 ${
                    message.sender_id === user?.id ? 'text-emerald-100' : 'text-gray-500'
                  }`}>
                    {formatDate(message.created_at)}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Typing indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-900 rounded-lg p-3 max-w-[70%]">
                  <div className="text-sm text-gray-500">
                    {otherProfile?.display_name || 'Participante'} está digitando...
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        <div className="p-3 md:p-4 border-t space-y-3 bg-background flex-shrink-0">
          {/* Confirmation Status */}
          <div className="flex items-center justify-between text-xs bg-amber-50 p-2 rounded-lg border border-amber-200">
            <div className="flex items-center gap-2">
              <CheckCheck className={`h-4 w-4 ${hasConfirmed ? 'text-green-600' : 'text-gray-400'}`} />
              <span className={hasConfirmed ? 'text-green-600' : 'text-gray-600'}>
                {hasConfirmed ? 'Você confirmou' : 'Aguardando sua confirmação'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCheck className={`h-4 w-4 ${otherUserConfirmed ? 'text-green-600' : 'text-gray-400'}`} />
              <span className={otherUserConfirmed ? 'text-green-600' : 'text-gray-600'}>
                {otherUserConfirmed ? `${otherUserName} confirmou` : `Aguardando ${otherUserName}`}
              </span>
            </div>
          </div>

          {/* Confirm Trade Button */}
          {!hasConfirmed && (
            <Button 
              onClick={handleConfirmTrade}
              className="w-full bg-green-600 hover:bg-green-700"
              size="sm"
            >
              <CheckCheck className="h-4 w-4 mr-2" />
              Confirmar Troca Concluída
            </Button>
          )}

          {/* Message Input */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Input
                ref={inputRef}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Digite sua mensagem..."
                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                disabled={loading}
                className="pr-10"
              />
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                <EmojiPicker 
                  onEmojiSelect={insertEmoji}
                  className="h-6 w-6"
                />
              </div>
            </div>
            <Button 
              onClick={handleSendMessage} 
              disabled={loading || !newMessage.trim()}
              size="sm"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
