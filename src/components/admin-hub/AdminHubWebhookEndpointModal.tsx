import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useCreateEndpoint, useUpdateEndpoint } from "@/hooks/useAdminWebhooks";

const EVENT_TYPES = [
  "user_login",
  "user_logout",
  "user_registered",
  "session_ping",
  "page_view",
  "video_watched",
  "button_clicked",
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  endpoint?: any;
}

export function AdminHubWebhookEndpointModal({
  open,
  onOpenChange,
  endpoint,
}: Props) {
  const create = useCreateEndpoint();
  const update = useUpdateEndpoint();
  const isEditing = !!endpoint;

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<string[]>([]);
  const [timeoutMs, setTimeoutMs] = useState("5000");
  const [maxRetries, setMaxRetries] = useState("3");
  const [headersJson, setHeadersJson] = useState("");

  useEffect(() => {
    if (open) {
      if (endpoint) {
        setName(endpoint.name ?? "");
        setUrl(endpoint.url ?? "");
        setEvents(endpoint.events ?? []);
        setTimeoutMs(String(endpoint.timeout_ms ?? 5000));
        setMaxRetries(String(endpoint.max_retries ?? 3));
        setHeadersJson(
          endpoint.headers ? JSON.stringify(endpoint.headers, null, 2) : ""
        );
      } else {
        setName("");
        setUrl("");
        setEvents([]);
        setTimeoutMs("5000");
        setMaxRetries("3");
        setHeadersJson("");
      }
    }
  }, [open, endpoint]);

  const toggleEvent = (event: string) => {
    setEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event]
    );
  };

  const handleSubmit = () => {
    let headers: Record<string, string> | undefined;
    if (headersJson.trim()) {
      try {
        headers = JSON.parse(headersJson);
      } catch {
        return; // invalid JSON
      }
    }

    const payload = {
      name,
      url,
      events: events.length ? events : undefined,
      timeout_ms: parseInt(timeoutMs) || 5000,
      max_retries: parseInt(maxRetries) || 3,
      headers,
    };

    if (isEditing) {
      update.mutate({ id: endpoint.id, ...payload }, { onSuccess: () => onOpenChange(false) });
    } else {
      create.mutate(payload, { onSuccess: () => onOpenChange(false) });
    }
  };

  const isPending = create.isPending || update.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Endpoint" : "Novo Endpoint"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nome</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Meu webhook"
            />
          </div>

          <div className="space-y-1.5">
            <Label>URL</Label>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/webhook"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Eventos (vazio = todos)</Label>
            <div className="grid grid-cols-2 gap-2">
              {EVENT_TYPES.map((event) => (
                <label
                  key={event}
                  className="flex items-center gap-2 text-xs cursor-pointer"
                >
                  <Checkbox
                    checked={events.includes(event)}
                    onCheckedChange={() => toggleEvent(event)}
                  />
                  {event}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Timeout (ms)</Label>
              <Input
                type="number"
                value={timeoutMs}
                onChange={(e) => setTimeoutMs(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Max Retries</Label>
              <Input
                type="number"
                value={maxRetries}
                onChange={(e) => setMaxRetries(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Headers customizados (JSON)</Label>
            <Input
              value={headersJson}
              onChange={(e) => setHeadersJson(e.target.value)}
              placeholder='{"X-Api-Key": "..."}'
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!name || !url || isPending}
          >
            {isPending ? "Salvando..." : isEditing ? "Salvar" : "Criar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
