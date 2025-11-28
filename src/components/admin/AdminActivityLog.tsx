import { useState, useEffect } from "react";
import { UserPlus, Calendar, MessageSquare, Trophy, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Activity {
  id: string;
  type: string;
  user_name: string;
  user_avatar: string | null;
  created_at: string;
  action_text: string;
}

export function AdminActivityLog() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      // Get recent activities from activities table
      const { data: activities, error } = await supabase
        .from('activities')
        .select(`
          id,
          activity_type,
          action_text,
          created_at,
          user_id,
          profiles!inner(display_name, avatar_url)
        `)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      const mappedActivities: Activity[] = (activities || []).map((activity: any) => ({
        id: activity.id,
        type: activity.activity_type,
        user_name: activity.profiles?.display_name || 'Usuário',
        user_avatar: activity.profiles?.avatar_url,
        created_at: activity.created_at,
        action_text: activity.action_text
      }));

      setActivities(mappedActivities);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Registro de Atividades
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-4 text-muted-foreground">Carregando...</div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => {
              // Determinar ícone baseado no tipo de atividade
              const getActivityIcon = () => {
                switch (activity.type) {
                  case 'post':
                    return <FileText className="h-4 w-4 text-primary" />;
                  case 'comment':
                    return <MessageSquare className="h-4 w-4 text-primary" />;
                  case 'quiz':
                    return <Trophy className="h-4 w-4 text-primary" />;
                  case 'user_joined':
                  default:
                    return <UserPlus className="h-4 w-4 text-primary" />;
                }
              };

              return (
                <div key={activity.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    {getActivityIcon()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={activity.user_avatar || undefined} />
                        <AvatarFallback className="text-xs">{activity.user_name[0]}</AvatarFallback>
                      </Avatar>
                      <p className="text-sm">
                        <span className="font-medium">{activity.user_name}</span>
                        {' '}{activity.action_text}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(activity.created_at), { 
                        addSuffix: true,
                        locale: ptBR 
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
