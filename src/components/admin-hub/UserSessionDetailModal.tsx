import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useUserSessionDetail, formatDuration } from "@/hooks/useUserSessionTimes";
import type { UserSessionSummary } from "@/hooks/useUserSessionTimes";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, Calendar, Globe } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserSessionSummary | null;
  period: string;
}

export function UserSessionDetailModal({ open, onOpenChange, user, period }: Props) {
  const { data, isLoading } = useUserSessionDetail(user?.user_id ?? null, period);

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={user.avatar_url || ""} />
              <AvatarFallback>{(user.display_name || "U").charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-base font-semibold text-foreground">{user.display_name}</p>
              <p className="text-xs text-muted-foreground font-normal">{user.email}</p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="flex items-center gap-2 bg-primary/10 rounded-lg p-3">
          <Clock className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium text-foreground">
            Tempo total online: <strong>{formatDuration(user.total_seconds)}</strong>
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : (
          <>
            {/* Daily chart */}
            {data?.daily && data.daily.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  Atividade diária
                </h3>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.daily}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10 }}
                        tickFormatter={(v: string) => {
                          try {
                            return format(new Date(v + "T00:00:00"), "dd/MM", { locale: ptBR });
                          } catch {
                            return v;
                          }
                        }}
                      />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip
                        formatter={(value: number) => {
                          const h = Math.floor(value / 60);
                          const m = value % 60;
                          const label = h > 0 ? `${h}h ${m}min` : `${m}min`;
                          return [label, "Online"];
                        }}
                        labelFormatter={(label: string) => {
                          try {
                            return format(new Date(label + "T00:00:00"), "dd 'de' MMM", { locale: ptBR });
                          } catch {
                            return label;
                          }
                        }}
                      />
                      <Bar dataKey="minutes" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Session list */}
            {data?.sessions && data.sessions.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">
                  Sessões ({data.sessions.length})
                </h3>
                <div className="max-h-72 overflow-y-auto space-y-2">
                  {data.sessions.map((s, i) => (
                    <div
                      key={i}
                      className="bg-muted/50 rounded-md px-3 py-2 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">
                          {(() => {
                            try {
                              return format(new Date(s.start), "dd/MM/yyyy HH:mm", { locale: ptBR });
                            } catch {
                              return s.start;
                            }
                          })()}
                          {" → "}
                          {(() => {
                            try {
                              return format(new Date(s.end), "HH:mm", { locale: ptBR });
                            } catch {
                              return s.end;
                            }
                          })()}
                        </span>
                        <span className="font-medium text-foreground">{formatDuration(s.duration_seconds)}</span>
                      </div>
                      {s.pages && s.pages.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap">
                          <Globe className="h-3 w-3 text-muted-foreground shrink-0" />
                          {s.pages.map((pg, j) => (
                            <span key={j} className="text-[10px] bg-background rounded px-1.5 py-0.5 text-muted-foreground">
                              {pg}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data?.sessions?.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                Nenhuma sessão encontrada neste período.
              </p>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
