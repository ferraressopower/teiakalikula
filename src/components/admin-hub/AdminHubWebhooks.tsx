import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Loader2,
  Globe,
  ScrollText,
  Zap,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  useWebhookEndpoints,
  useUpdateEndpoint,
  useDeleteEndpoint,
  useWebhookLogs,
  useEventLogs,
  useResendWebhook,
} from "@/hooks/useAdminWebhooks";
import { AdminHubWebhookEndpointModal } from "./AdminHubWebhookEndpointModal";

const EVENT_TYPES = [
  "user_login",
  "user_logout",
  "user_registered",
  "session_ping",
  "page_view",
  "video_watched",
  "button_clicked",
];

export function AdminHubWebhooks() {
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-bold text-foreground">Webhooks</h1>
      <p className="text-sm text-muted-foreground">
        Gerencie endpoints, visualize logs de disparo e acompanhe eventos recebidos.
      </p>

      <Tabs defaultValue="endpoints" className="mt-4">
        <TabsList>
          <TabsTrigger value="endpoints" className="gap-1.5">
            <Globe className="h-3.5 w-3.5" /> Endpoints
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-1.5">
            <ScrollText className="h-3.5 w-3.5" /> Logs
          </TabsTrigger>
          <TabsTrigger value="events" className="gap-1.5">
            <Zap className="h-3.5 w-3.5" /> Eventos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="endpoints">
          <EndpointsTab />
        </TabsContent>
        <TabsContent value="logs">
          <LogsTab />
        </TabsContent>
        <TabsContent value="events">
          <EventsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── Endpoints Tab ───

function EndpointsTab() {
  const { data: endpoints, isLoading } = useWebhookEndpoints();
  const updateEndpoint = useUpdateEndpoint();
  const deleteEndpoint = useDeleteEndpoint();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEndpoint, setEditingEndpoint] = useState<any>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          size="sm"
          onClick={() => {
            setEditingEndpoint(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-1" /> Novo Endpoint
        </Button>
      </div>

      {!endpoints?.length ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          Nenhum endpoint cadastrado.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>URL</TableHead>
              <TableHead>Eventos</TableHead>
              <TableHead>Ativo</TableHead>
              <TableHead className="w-24">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {endpoints.map((ep) => (
              <TableRow key={ep.id}>
                <TableCell className="font-medium">{ep.name}</TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                  {ep.url}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {ep.events?.length ? (
                      ep.events.slice(0, 3).map((e: string) => (
                        <Badge key={e} variant="secondary" className="text-[10px]">
                          {e}
                        </Badge>
                      ))
                    ) : (
                      <Badge variant="outline" className="text-[10px]">
                        Todos
                      </Badge>
                    )}
                    {(ep.events?.length ?? 0) > 3 && (
                      <Badge variant="outline" className="text-[10px]">
                        +{ep.events!.length - 3}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Switch
                    checked={ep.is_active ?? false}
                    onCheckedChange={(checked) =>
                      updateEndpoint.mutate({ id: ep.id, is_active: checked })
                    }
                  />
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        setEditingEndpoint(ep);
                        setModalOpen(true);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => deleteEndpoint.mutate(ep.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <AdminHubWebhookEndpointModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        endpoint={editingEndpoint}
      />
    </div>
  );
}

// ─── Logs Tab ───

function LogsTab() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [eventFilter, setEventFilter] = useState<string>("");
  const [page, setPage] = useState(0);

  const { data: logs, isLoading } = useWebhookLogs({
    status: statusFilter || undefined,
    eventType: eventFilter || undefined,
    page,
  });
  const resend = useResendWebhook();

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v === "all" ? "" : v); setPage(0); }}>
          <SelectTrigger className="w-[140px] h-9">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="success">Sucesso</SelectItem>
            <SelectItem value="failed">Falha</SelectItem>
          </SelectContent>
        </Select>

        <Select value={eventFilter} onValueChange={(v) => { setEventFilter(v === "all" ? "" : v); setPage(0); }}>
          <SelectTrigger className="w-[160px] h-9">
            <SelectValue placeholder="Evento" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {EVENT_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : !logs?.length ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          Nenhum log encontrado.
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Evento</TableHead>
                <TableHead>Endpoint</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>HTTP</TableHead>
                <TableHead>Tentativa</TableHead>
                <TableHead>Data</TableHead>
                <TableHead className="w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log: any) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">
                      {log.event_type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {log.admin_webhook_endpoints?.name ?? "—"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={log.status === "success" ? "default" : "destructive"}
                      className="text-[10px]"
                    >
                      {log.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">{log.response_status ?? "—"}</TableCell>
                  <TableCell className="text-xs">{log.attempt ?? 1}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {format(new Date(log.sent_at), "dd/MM HH:mm:ss", { locale: ptBR })}
                  </TableCell>
                  <TableCell>
                    {log.status === "failed" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        disabled={resend.isPending}
                        onClick={() => resend.mutate(log.id)}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Anterior
            </Button>
            <span className="text-xs text-muted-foreground">Página {page + 1}</span>
            <Button
              variant="outline"
              size="sm"
              disabled={(logs?.length ?? 0) < 20}
              onClick={() => setPage((p) => p + 1)}
            >
              Próxima
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Events Tab ───

function EventsTab() {
  const [eventFilter, setEventFilter] = useState<string>("");
  const [page, setPage] = useState(0);

  const { data: events, isLoading } = useEventLogs({
    eventType: eventFilter || undefined,
    page,
  });

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Select value={eventFilter} onValueChange={(v) => { setEventFilter(v === "all" ? "" : v); setPage(0); }}>
          <SelectTrigger className="w-[160px] h-9">
            <SelectValue placeholder="Tipo de evento" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {EVENT_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : !events?.length ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          Nenhum evento registrado.
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tipo</TableHead>
                <TableHead>Usuário</TableHead>
                <TableHead>Fonte</TableHead>
                <TableHead>Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((ev: any) => (
                <TableRow key={ev.id}>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">
                      {ev.event_type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {ev.user_id?.substring(0, 8) ?? "anônimo"}
                  </TableCell>
                  <TableCell className="text-xs">{ev.source ?? "—"}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {format(new Date(ev.received_at), "dd/MM HH:mm:ss", { locale: ptBR })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Anterior
            </Button>
            <span className="text-xs text-muted-foreground">Página {page + 1}</span>
            <Button
              variant="outline"
              size="sm"
              disabled={(events?.length ?? 0) < 20}
              onClick={() => setPage((p) => p + 1)}
            >
              Próxima
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
