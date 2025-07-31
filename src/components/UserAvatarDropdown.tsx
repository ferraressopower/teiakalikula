import { User, Settings, Trophy, Bookmark, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export function UserAvatarDropdown() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<any>(null);
  const { toast } = useToast();
  
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user?.id) return;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('display_name, avatar_url, gamification_level')
        .eq('user_id', user.id)
        .single();
        
      if (!error && data) {
        setUserProfile(data);
      }
    };
    
    fetchUserProfile();
  }, [user?.id]);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Logout realizado",
        description: "Você foi desconectado com sucesso.",
      });
      navigate("/auth");
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao fazer logout. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleMenuClick = (path: string) => {
    navigate(path);
  };

  if (!user) return null;

  // Get user avatar - first letter of display name or email
  const getUserAvatar = () => {
    if (userProfile?.display_name) {
      return userProfile.display_name.charAt(0).toUpperCase();
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  };
  
  // Get display name
  const getDisplayName = () => {
    return userProfile?.display_name || user.email?.split('@')[0] || "Usuário";
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-gradient-primary text-primary-foreground text-sm font-medium">
              {getUserAvatar()}
            </AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-gaming-neon-green border-2 border-background"></div>
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        className="w-56 bg-gaming-surface border-border/50 shadow-xl" 
        align="end" 
        forceMount
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none text-foreground">
              {getDisplayName()}
            </p>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
            <div className="flex items-center justify-between mt-1">
              <div className="flex items-center">
                <div className="h-2 w-2 rounded-full bg-gaming-neon-green mr-2"></div>
                <span className="text-xs text-gaming-neon-green">Online</span>
              </div>
              {userProfile?.gamification_level && (
                <Badge variant="outline" className="text-xs">
                  Nível {userProfile.gamification_level}
                </Badge>
              )}
            </div>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator className="bg-border/50" />
        
        <DropdownMenuItem 
          className="hover:bg-gaming-surface/60 focus:bg-gaming-surface/60 cursor-pointer"
          onClick={() => handleMenuClick('/profile')}
        >
          <User className="mr-2 h-4 w-4" />
          <span>Meu Perfil</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          className="hover:bg-gaming-surface/60 focus:bg-gaming-surface/60 cursor-pointer"
          onClick={() => handleMenuClick('/settings')}
        >
          <Settings className="mr-2 h-4 w-4" />
          <span>Minhas Configurações</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          className="hover:bg-gaming-surface/60 focus:bg-gaming-surface/60 cursor-pointer"
          onClick={() => handleMenuClick('/user-saved')}
        >
          <Bookmark className="mr-2 h-4 w-4" />
          <span>Salvos</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          className="hover:bg-gaming-surface/60 focus:bg-gaming-surface/60 cursor-pointer"
          onClick={() => handleMenuClick('/achievements')}
        >
          <Trophy className="mr-2 h-4 w-4" />
          <span>Minhas Conquistas</span>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator className="bg-border/50" />
        
        <DropdownMenuItem 
          className="hover:bg-gaming-surface/60 focus:bg-gaming-surface/60 text-muted-foreground cursor-pointer"
          onClick={handleSignOut}
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sair</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}