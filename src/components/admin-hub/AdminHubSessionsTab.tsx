import { useState } from "react";
import { useUserSessionSummaries, formatDuration } from "@/hooks/useUserSessionTimes";
import type { UserSessionSummary } from "@/hooks/useUserSessionTimes";
import { UserSessionDetailModal } from "./UserSessionDetailModal";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Clock, Search, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const periods = [
  { value: "today", label: "Hoje" },
  { value: "7d", label: "7 dias" },
  { value: "30d", label: "30 dias" },
  { value: "total", label: "Total" },
];

const VISIBLE_INCREMENT = 30;

export function AdminHubSessionsTab() {
  const [period, setPeriod] = useState("7d");
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserSessionSummary | null>(null);
  const [visibleCount, setVisibleCount] = useState(VISIBLE_INCREMENT);

  const { data: summaries, isLoading } = useUserSessionSummaries(period);

  const filtered = (summaries || []).filter((u) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      u.display_name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  });

  const visible = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Tempo Online dos Usuários
          <span className="text-xs font-normal text-muted-foreground">({filtered.length} usuários)</span>
        </h1>
      </div>

      {/* Info banner */}
      <Alert className="border-primary/20 bg-primary/5">
        <Info className="h-4 w-4 text-primary" />
        <AlertDescription className="text-xs text-muted-foreground">
          O rastreamento de sessão está ativo desde <strong>23/02/2026</strong>. Usuários cadastrados antes dessa data podem não ter dados registrados.
        </AlertDescription>
      </Alert>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex bg-muted rounded-lg p-0.5">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                period === p.value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">
          Nenhum dado de sessão encontrado.
        </p>
      ) : (
        <div className="space-y-1">
          {filtered.map((u, idx) => (
            <button
              key={u.user_id}
              onClick={() => setSelectedUser(u)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted/60 transition-colors text-left"
            >
              <span className="text-xs font-medium text-muted-foreground w-6 text-right">
                {idx + 1}.
              </span>
              <Avatar className="h-8 w-8">
                <AvatarImage src={u.avatar_url || ""} />
                <AvatarFallback className="text-xs">
                  {(u.display_name || "U").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{u.display_name}</p>
                <p className="text-xs text-muted-foreground truncate">{u.email}</p>
              </div>
              <div className="text-right shrink-0">
                {u.ping_count > 0 ? (
                  <>
                    <p className="text-sm font-semibold text-primary">{formatDuration(u.total_seconds)}</p>
                    <p className="text-[10px] text-muted-foreground">{u.ping_count} pings</p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-medium text-muted-foreground">Sem dados</p>
                    {u.registered_at && (
                      <p className="text-[10px] text-muted-foreground">
                        Cadastro: {new Date(u.registered_at).toLocaleDateString("pt-BR")}
                      </p>
                    )}
                  </>
                )}
              </div>
            </button>
          ))}
          {hasMore && (
            <button
              onClick={() => setVisibleCount((c) => c + VISIBLE_INCREMENT)}
              className="w-full py-3 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
            >
              Carregar mais ({filtered.length - visibleCount} restantes)
            </button>
          )}
        </div>
      )}

      <UserSessionDetailModal
        open={!!selectedUser}
        onOpenChange={(open) => !open && setSelectedUser(null)}
        user={selectedUser}
        period={period}
      />
    </div>
  );
}
