
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, User, MessageSquare, Users, FileText, X } from 'lucide-react';
import { useGlobalSearch, SearchResult } from '@/hooks/useGlobalSearch';
import { StableUserAvatar } from './StableUserAvatar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useUserProfileContext } from '@/contexts/UserProfileContext';

interface GlobalSearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const filterOptions = [
  { value: 'all', label: 'Todos', icon: Search },
  { value: 'post', label: 'Posts', icon: FileText },
  { value: 'comment', label: 'Comentários', icon: MessageSquare },
  { value: 'group', label: 'Grupos', icon: Users },
  { value: 'user', label: 'Membros', icon: User },
];

export function GlobalSearchModal({ open, onOpenChange }: GlobalSearchModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const navigate = useNavigate();
  const { userProfile } = useUserProfileContext();

  const { results, isLoading } = useGlobalSearch(debouncedSearchTerm, open);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Filter results based on active filter
  const filteredResults = results.filter(result => 
    activeFilter === 'all' || result.type === activeFilter
  );

  const handleResultClick = (result: SearchResult) => {
    switch (result.type) {
      case 'post':
        // Navigate to the post or group where it belongs
        if (result.group_id) {
          navigate(`/groups/${result.group_id}`);
        } else {
          navigate('/');
        }
        break;
      case 'comment':
        // Navigate to the post where the comment belongs
        if (result.group_id) {
          navigate(`/groups/${result.group_id}`);
        } else {
          navigate('/');
        }
        break;
      case 'group':
        navigate(`/groups/${result.id}`);
        break;
      case 'user':
        // For now, close modal (can add profile page later)
        break;
    }
    onOpenChange(false);
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'post': return <FileText className="h-4 w-4" />;
      case 'comment': return <MessageSquare className="h-4 w-4" />;
      case 'group': return <Users className="h-4 w-4" />;
      case 'user': return <User className="h-4 w-4" />;
      default: return <Search className="h-4 w-4" />;
    }
  };

  const getResultTypeLabel = (type: string) => {
    switch (type) {
      case 'post': return 'Post';
      case 'comment': return 'Comentário';
      case 'group': return 'Grupo';
      case 'user': return 'Membro';
      default: return '';
    }
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
  };

  const renderUserAvatar = (result: SearchResult) => {
    // If it's the current user, use StableUserAvatar
    if (result.user_id === userProfile?.user_id) {
      return <StableUserAvatar className="w-10 h-10" />;
    }

    // For other users, use regular Avatar
    return (
      <Avatar className="w-10 h-10">
        {result.avatar_url && (
          <AvatarImage 
            src={result.avatar_url} 
            alt={result.display_name}
          />
        )}
        <AvatarFallback className="bg-gradient-primary text-primary-foreground text-sm font-medium">
          {result.display_name?.charAt(0)?.toUpperCase() || 'U'}
        </AvatarFallback>
      </Avatar>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle>Busca Global</DialogTitle>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Search Input */}
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar posts, grupos, membros..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              autoFocus
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {filterOptions.map((filter) => {
              const Icon = filter.icon;
              return (
                <Button
                  key={filter.value}
                  variant={activeFilter === filter.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveFilter(filter.value)}
                  className="flex items-center gap-2 whitespace-nowrap"
                >
                  <Icon className="h-3 w-3" />
                  {filter.label}
                </Button>
              );
            })}
          </div>
        </DialogHeader>

        {/* Results */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {isLoading && searchTerm && (
            <div className="flex items-center justify-center py-8">
              <div className="text-muted-foreground">Buscando...</div>
            </div>
          )}

          {!isLoading && searchTerm && filteredResults.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Search className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-2">Nenhum resultado encontrado</h3>
              <p className="text-muted-foreground">
                Tente ajustar sua busca ou usar termos diferentes
              </p>
            </div>
          )}

          {!searchTerm && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Search className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-2">Busca Global</h3>
              <p className="text-muted-foreground">
                Digite pelo menos 2 caracteres para começar a buscar
              </p>
            </div>
          )}

          {filteredResults.map((result) => (
            <div
              key={`${result.type}-${result.id}`}
              onClick={() => handleResultClick(result)}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent cursor-pointer transition-colors border-b last:border-b-0"
            >
              {/* Avatar */}
              <div className="flex-shrink-0">
                {result.type === 'group' ? (
                  <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center">
                    {result.avatar_url ? (
                      <img 
                        src={result.avatar_url} 
                        alt={result.title}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                    ) : (
                      <Users className="h-5 w-5 text-white" />
                    )}
                  </div>
                ) : (
                  renderUserAvatar(result)
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="secondary" className="flex items-center gap-1">
                    {getResultIcon(result.type)}
                    {getResultTypeLabel(result.type)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(result.created_at), { 
                      addSuffix: true, 
                      locale: ptBR 
                    })}
                  </span>
                </div>
                
                <h4 className="font-medium text-sm mb-1 truncate">
                  {result.type === 'user' ? result.display_name : truncateText(result.title, 60)}
                </h4>
                
                {result.content && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {truncateText(result.content, 100)}
                  </p>
                )}

                {result.type !== 'user' && (
                  <p className="text-xs text-muted-foreground mt-1">
                    por {result.display_name}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
