import { useState } from "react";
import { 
  MessageCircle, 
  Search,
  Plus,
  Phone,
  Video,
  MoreVertical,
  Send,
  Paperclip,
  Smile,
  ArrowLeft
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
  isOnline: boolean;
}

interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  timestamp: string;
  isMe: boolean;
}

export default function Messages() {
  const navigate = useNavigate();
  const { conversationId } = useParams();
  const [searchTerm, setSearchTerm] = useState("");
  const [newMessage, setNewMessage] = useState("");
  
  const [conversations, setConversations] = useState<Message[]>([
    {
      id: '1',
      senderId: 'maria-silva',
      senderName: 'Maria Silva',
      senderAvatar: '',
      lastMessage: 'Oi! Vi seu tutorial sobre React, muito bom! Você poderia me ajudar com uma dúvida?',
      time: '5 min atrás',
      unreadCount: 2,
      isOnline: true
    },
    {
      id: '2',
      senderId: 'joao-santos',
      senderName: 'João Santos',
      senderAvatar: '',
      lastMessage: 'Obrigado pela ajuda com o TypeScript! Funcionou perfeitamente.',
      time: '1 hora atrás',
      unreadCount: 0,
      isOnline: false
    },
    {
      id: '3',
      senderId: 'ana-costa',
      senderName: 'Ana Costa',
      senderAvatar: '',
      lastMessage: 'Quando você vai lançar o próximo tutorial?',
      time: '3 horas atrás',
      unreadCount: 1,
      isOnline: true
    },
    {
      id: '4',
      senderId: 'pedro-lima',
      senderName: 'Pedro Lima',
      senderAvatar: '',
      lastMessage: 'Parabéns pela conquista! 🎉',
      time: '1 dia atrás',
      unreadCount: 0,
      isOnline: false
    },
    {
      id: '5',
      senderId: 'carlos-oliveira',
      senderName: 'Carlos Oliveira',
      senderAvatar: '',
      lastMessage: 'Você aceita participar do nosso projeto open source?',
      time: '2 dias atrás',
      unreadCount: 3,
      isOnline: true
    }
  ]);

  // Messages for the selected conversation
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      senderId: 'maria-silva',
      content: 'Oi! Vi seu tutorial sobre React, muito bom!',
      timestamp: '14:25',
      isMe: false
    },
    {
      id: '2',
      senderId: 'maria-silva',
      content: 'Você poderia me ajudar com uma dúvida sobre hooks?',
      timestamp: '14:26',
      isMe: false
    },
    {
      id: '3',
      senderId: 'me',
      content: 'Oi Maria! Claro, fico feliz em ajudar. Qual é sua dúvida?',
      timestamp: '14:30',
      isMe: true
    },
    {
      id: '4',
      senderId: 'maria-silva',
      content: 'Estou tendo dificuldade para entender o useEffect. Como eu uso ele para fazer uma requisição API?',
      timestamp: '14:32',
      isMe: false
    }
  ]);

  // Buscar conversa existente ou criar uma nova baseada no conversationId
  let selectedConversation = conversations.find(conv => conv.id === conversationId || conv.senderId === conversationId);
  
  // Se não encontrar conversa existente e conversationId não estiver vazio, criar uma nova
  if (!selectedConversation && conversationId && conversationId !== 'undefined') {
    // Mapear usernames conhecidos para nomes completos
    const userMap: { [key: string]: { name: string, isOnline: boolean } } = {
      'sarah.chen': { name: 'Sarah Chen', isOnline: true },
      'mike.torres': { name: 'Mike Torres', isOnline: true },
      'ana.silva': { name: 'Ana Silva', isOnline: true },
      'joao.costa': { name: 'João Costa', isOnline: true },
      'lisa.wang': { name: 'Lisa Wang', isOnline: true },
      'carlos.rui': { name: 'Carlos Rui', isOnline: true }
    };
    
    const userData = userMap[conversationId] || { name: conversationId, isOnline: false };
    
    selectedConversation = {
      id: conversationId,
      senderId: conversationId,
      senderName: userData.name,
      senderAvatar: '',
      lastMessage: '',
      time: 'agora',
      unreadCount: 0,
      isOnline: userData.isOnline
    };
    
    // Adicionar a nova conversa à lista
    setConversations(prev => [selectedConversation!, ...prev]);
  }
  const filteredConversations = conversations.filter(conversation =>
    conversation.senderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conversation.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleConversationClick = (conversation: Message) => {
    // Marcar como lida
    if (conversation.unreadCount > 0) {
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversation.id ? { ...conv, unreadCount: 0 } : conv
        )
      );
    }
    navigate(`/messages/${conversation.id}`);
  };

  const handleSendMessage = () => {
    if (newMessage.trim() && selectedConversation) {
      const message: ChatMessage = {
        id: Date.now().toString(),
        senderId: 'me',
        content: newMessage.trim(),
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        isMe: true
      };
      
      setChatMessages(prev => [...prev, message]);
      setNewMessage("");
      
      // Atualizar última mensagem na lista de conversas
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversationId 
            ? { ...conv, lastMessage: newMessage.trim(), time: 'agora' }
            : conv
        )
      );
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 lg:ml-64">
          <div className="h-[calc(100vh-4rem)] flex">
            {/* Conversations List */}
            <div className="w-full md:w-80 border-r border-border flex flex-col">
              <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between mb-4">
                  <h1 className="text-xl font-bold text-foreground">Mensagens</h1>
                  <Button size="sm" className="h-8 w-8 p-0">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar conversas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <ScrollArea className="flex-1">
                {filteredConversations.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">
                    <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Nenhuma conversa encontrada</p>
                  </div>
                ) : (
                  <div className="p-2">
                    {filteredConversations.map((conversation) => (
                      <div
                        key={conversation.id}
                        className={`
                          p-3 rounded-lg cursor-pointer transition-all duration-200 mb-1
                          hover:bg-gaming-surface/60
                          ${conversationId === conversation.id ? 'bg-gaming-surface border border-primary/20' : ''}
                        `}
                        onClick={() => handleConversationClick(conversation)}
                      >
                        <div className="flex gap-3">
                          <div className="relative flex-shrink-0">
                            <Avatar className="h-12 w-12">
                              <AvatarImage src={conversation.senderAvatar} />
                              <AvatarFallback className="bg-gradient-primary text-primary-foreground text-sm font-medium">
                                {conversation.senderName.split(' ').map(n => n[0]).join('').toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            {conversation.isOnline && (
                              <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-gaming-neon-green border-2 border-background"></div>
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-medium text-foreground text-sm truncate">
                                {conversation.senderName}
                              </p>
                              <div className="flex items-center gap-1 flex-shrink-0">
                                <p className="text-xs text-muted-foreground">
                                  {conversation.time}
                                </p>
                                {conversation.unreadCount > 0 && (
                                  <Badge className="h-4 w-4 flex items-center justify-center p-0 bg-primary text-primary-foreground text-xs ml-1">
                                    {conversation.unreadCount}
                                  </Badge>
                                )}
                              </div>
                            </div>
                            
                            <p className={`text-sm leading-4 truncate ${
                              conversation.unreadCount > 0 
                                ? 'font-medium text-foreground' 
                                : 'text-muted-foreground'
                            }`}>
                              {conversation.lastMessage}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>

            {/* Chat Area */}
            {conversationId && selectedConversation ? (
              <div className="flex-1 flex flex-col">
                {/* Chat Header */}
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="md:hidden"
                      onClick={() => navigate('/messages')}
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </Button>
                    
                    <div className="relative">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={selectedConversation.senderAvatar} />
                        <AvatarFallback className="bg-gradient-primary text-primary-foreground text-sm font-medium">
                          {selectedConversation.senderName.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      {selectedConversation.isOnline && (
                        <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-gaming-neon-green border-2 border-background"></div>
                      )}
                    </div>
                    
                    <div>
                      <p className="font-medium text-foreground">{selectedConversation.senderName}</p>
                      <p className="text-xs text-muted-foreground">
                        {selectedConversation.isOnline ? 'Online agora' : 'Visto por último há 2 horas'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Video className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {chatMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`
                          max-w-xs lg:max-w-md px-4 py-2 rounded-lg
                          ${message.isMe 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-gaming-surface text-foreground'
                          }
                        `}>
                          <p className="text-sm">{message.content}</p>
                          <p className={`text-xs mt-1 ${
                            message.isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'
                          }`}>
                            {message.timestamp}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                {/* Message Input */}
                <div className="p-4 border-t border-border">
                  <div className="flex items-end gap-2">
                    <Button variant="ghost" size="sm" className="mb-2">
                      <Paperclip className="h-4 w-4" />
                    </Button>
                    
                    <div className="flex-1">
                      <Textarea
                        placeholder="Digite sua mensagem..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        className="min-h-[40px] max-h-32 resize-none"
                        rows={1}
                      />
                    </div>
                    
                    <Button variant="ghost" size="sm" className="mb-2">
                      <Smile className="h-4 w-4" />
                    </Button>
                    
                    <Button 
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim()}
                      className="mb-2"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center bg-gaming-surface/20">
                <div className="text-center">
                  <MessageCircle className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    Selecione uma conversa
                  </h3>
                  <p className="text-muted-foreground">
                    Escolha uma conversa à esquerda para começar a conversar
                  </p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}