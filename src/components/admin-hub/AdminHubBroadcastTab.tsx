import { useState, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Send, Search, CheckSquare, Square } from "lucide-react";
import { useBroadcastUsers, useBroadcastSend } from "@/hooks/useAdminBroadcast";
import type { BroadcastProgress } from "@/hooks/useAdminBroadcast";
import type { Automation } from "@/hooks/useAdminAutomations";

interface AdminHubBroadcastTabProps {
  automations: Automation[];
}

export function AdminHubBroadcastTab({ automations }: AdminHubBroadcastTabProps) {
  const [selectedAutomationId, setSelectedAutomationId] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [batchProgress, setBatchProgress] = useState<BroadcastProgress | null>(null);

  const { data: users = [], isLoading: usersLoading } = useBroadcastUsers();

  const handleProgress = useCallback((progress: BroadcastProgress) => {
    setBatchProgress(progress);
  }, []);

  const broadcastMutation = useBroadcastSend(handleProgress);

  // Filter automations that have send_email actions
  const emailAutomations = useMemo(
    () =>
      automations.filter(
        (a) => a.actions?.some((action) => action.action_type === "send_email")
      ),
    [automations]
  );

  // Filter users by search
  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users;
    const term = searchTerm.toLowerCase();
    return users.filter(
      (u) =>
        u.display_name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term)
    );
  }, [users, searchTerm]);

  const toggleUser = (userId: string) => {
    setSelectedUserIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedUserIds.size === filteredUsers.length) {
      setSelectedUserIds(new Set());
    } else {
      setSelectedUserIds(new Set(filteredUsers.map((u) => u.user_id)));
    }
  };

  const handleBroadcast = () => {
    const selectedUsers = users.filter((u) => selectedUserIds.has(u.user_id));
    setBatchProgress(null);
    broadcastMutation.mutate(
      { automation_id: selectedAutomationId, users: selectedUsers },
      { onSettled: () => { setConfirmOpen(false); setBatchProgress(null); } }
    );
  };

  const allSelected = filteredUsers.length > 0 && selectedUserIds.size === filteredUsers.length;

  const progressPercent = batchProgress
    ? Math.round((batchProgress.currentBatch / batchProgress.totalBatches) * 100)
    : 0;

  return (
    <div className="space-y-4">
      {/* Automation selector */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label className="text-sm font-medium text-muted-foreground mb-1 block">
            Automação (com ação de e-mail)
          </label>
          <Select value={selectedAutomationId} onValueChange={setSelectedAutomationId}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione uma automação..." />
            </SelectTrigger>
            <SelectContent>
              {emailAutomations.length === 0 ? (
                <SelectItem value="__none" disabled>
                  Nenhuma automação com e-mail
                </SelectItem>
              ) : (
                emailAutomations.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleAll}
            disabled={filteredUsers.length === 0}
          >
            {allSelected ? (
              <>
                <Square className="h-4 w-4 mr-1" /> Desmarcar Todos
              </>
            ) : (
              <>
                <CheckSquare className="h-4 w-4 mr-1" /> Selecionar Todos
              </>
            )}
          </Button>
          <Button
            size="sm"
            onClick={() => setConfirmOpen(true)}
            disabled={
              !selectedAutomationId ||
              selectedUserIds.size === 0 ||
              broadcastMutation.isPending
            }
          >
            <Send className="h-4 w-4 mr-1" />
            Disparar ({selectedUserIds.size})
          </Button>
        </div>
      </div>

      {/* Progress */}
      {broadcastMutation.isPending && batchProgress && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Enviando lote {batchProgress.currentBatch} de {batchProgress.totalBatches}...
            ({batchProgress.sent} enviado(s) até agora)
          </p>
          <Progress value={progressPercent} className="h-2" />
        </div>
      )}

      {/* Result badge */}
      {broadcastMutation.isSuccess && broadcastMutation.data && (
        <div className="flex gap-2">
          <Badge variant="default">
            ✅ {broadcastMutation.data.sent} enviado(s)
          </Badge>
          {broadcastMutation.data.failed > 0 && (
            <Badge variant="destructive">
              ❌ {broadcastMutation.data.failed} falha(s)
            </Badge>
          )}
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome ou e-mail..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Users table */}
      {usersLoading ? (
        <p className="text-sm text-muted-foreground py-8 text-center">Carregando usuários...</p>
      ) : filteredUsers.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center border border-dashed rounded-lg">
          {users.length === 0
            ? "Nenhum usuário com e-mail encontrado na base"
            : "Nenhum resultado para a busca"}
        </p>
      ) : (
        <div className="border rounded-lg overflow-hidden max-h-[400px] overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={toggleAll}
                  />
                </TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((u) => (
                <TableRow
                  key={u.user_id}
                  className="cursor-pointer"
                  onClick={() => toggleUser(u.user_id)}
                >
                  <TableCell>
                    <Checkbox
                      checked={selectedUserIds.has(u.user_id)}
                      onCheckedChange={() => toggleUser(u.user_id)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{u.display_name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{u.email}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        {selectedUserIds.size} de {users.length} usuário(s) selecionado(s)
      </p>

      {/* Confirmation dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar disparo em massa</AlertDialogTitle>
            <AlertDialogDescription>
              Você está prestes a enviar o e-mail da automação selecionada para{" "}
              <strong>{selectedUserIds.size}</strong> usuário(s). Esta ação não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={broadcastMutation.isPending}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBroadcast}
              disabled={broadcastMutation.isPending}
            >
              {broadcastMutation.isPending ? "Enviando..." : "Confirmar Disparo"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
