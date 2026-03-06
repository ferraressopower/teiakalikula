import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, CheckCircle2, XCircle, Clock, Copy } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  useAutomations,
  useCreateAutomation,
  useUpdateAutomation,
  useDeleteAutomation,
  useToggleAutomation,
  useAutomationLogs,
  TRIGGER_EVENTS,
  type Automation,
} from "@/hooks/useAdminAutomations";
import { AdminHubAutomationModal } from "./AdminHubAutomationModal";
import { AdminHubBroadcastTab } from "./AdminHubBroadcastTab";

export function AdminHubAutomations() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAutomation, setEditingAutomation] = useState<Automation | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: automations = [], isLoading } = useAutomations();
  const { data: logs = [], isLoading: logsLoading } = useAutomationLogs(statusFilter);
  const createMutation = useCreateAutomation();
  const updateMutation = useUpdateAutomation();
  const deleteMutation = useDeleteAutomation();
  const toggleMutation = useToggleAutomation();

  const handleSave = (data: any) => {
    if (data.id) {
      updateMutation.mutate(data, { onSuccess: () => setModalOpen(false) });
    } else {
      createMutation.mutate(data, { onSuccess: () => setModalOpen(false) });
    }
  };

  const getTriggerLabel = (value: string) =>
    TRIGGER_EVENTS.find((e) => e.value === value)?.label || value;

  const statusIcon = (status: string) => {
    if (status === "success") return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
    if (status === "failed") return <XCircle className="h-4 w-4 text-destructive" />;
    return <Clock className="h-4 w-4 text-muted-foreground" />;
  };

  return (
    <div className="p-6">
      <Tabs defaultValue="automations">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-foreground">Automações</h1>
          <TabsList>
            <TabsTrigger value="automations">Automações</TabsTrigger>
            <TabsTrigger value="logs">Logs de Execução</TabsTrigger>
            <TabsTrigger value="broadcast">Disparos</TabsTrigger>
          </TabsList>
        </div>

        {/* Tab: Automações */}
        <TabsContent value="automations">
          <div className="flex justify-end mb-3">
            <Button
              size="sm"
              onClick={() => {
                setEditingAutomation(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4 mr-1" /> Nova Automação
            </Button>
          </div>

          {isLoading ? (
            <p className="text-sm text-muted-foreground py-8 text-center">Carregando...</p>
          ) : automations.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center border border-dashed rounded-lg">
              Nenhuma automação criada ainda
            </p>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Gatilho</TableHead>
                    <TableHead className="text-center">Ações</TableHead>
                    <TableHead className="text-center">Ativa</TableHead>
                    <TableHead className="text-right">Opções</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {automations.map((auto) => (
                    <TableRow key={auto.id}>
                      <TableCell className="font-medium">{auto.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{getTriggerLabel(auto.trigger_event)}</Badge>
                      </TableCell>
                      <TableCell className="text-center">{auto.actions?.length || 0}</TableCell>
                      <TableCell className="text-center">
                        <Switch
                          checked={auto.is_active}
                          onCheckedChange={(v) =>
                            toggleMutation.mutate({ id: auto.id, is_active: v })
                          }
                        />
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title="Duplicar"
                          onClick={() => {
                            createMutation.mutate({
                              name: `(Cópia) ${auto.name}`,
                              trigger_event: auto.trigger_event,
                              is_active: false,
                              actions: (auto.actions || []).map((a) => ({
                                action_type: a.action_type,
                                config: a.config,
                                execution_order: a.execution_order,
                              })),
                            });
                          }}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => {
                            setEditingAutomation(auto);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          onClick={() => setDeleteId(auto.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Tab: Logs */}
        <TabsContent value="logs">
          <div className="flex justify-end mb-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Filtrar status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="success">Sucesso</SelectItem>
                <SelectItem value="failed">Falha</SelectItem>
                <SelectItem value="pending">Pendente</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {logsLoading ? (
            <p className="text-sm text-muted-foreground py-8 text-center">Carregando...</p>
          ) : logs.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center border border-dashed rounded-lg">
              Nenhum log de execução
            </p>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">Status</TableHead>
                    <TableHead>Automação</TableHead>
                    <TableHead>Evento</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Erro</TableHead>
                    <TableHead>Data</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log: any) => (
                    <TableRow key={log.id}>
                      <TableCell>{statusIcon(log.status)}</TableCell>
                      <TableCell className="font-medium">{log.automation_name || "—"}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{log.trigger_event}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{log.action_type || "—"}</TableCell>
                      <TableCell className="text-sm text-destructive max-w-[200px] truncate">
                        {log.error_message || "—"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(log.executed_at), "dd/MM/yy HH:mm", { locale: ptBR })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Tab: Disparos */}
        <TabsContent value="broadcast">
          <AdminHubBroadcastTab automations={automations} />
        </TabsContent>
      </Tabs>

      {/* Modal */}
      <AdminHubAutomationModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        automation={editingAutomation}
        onSave={handleSave}
        isSaving={createMutation.isPending || updateMutation.isPending}
      />

      {/* Delete dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir automação?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todas as ações associadas serão removidas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) deleteMutation.mutate(deleteId);
                setDeleteId(null);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
