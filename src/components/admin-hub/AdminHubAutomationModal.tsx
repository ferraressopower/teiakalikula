import { useState, useEffect, useRef } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, ArrowUp, ArrowDown, Webhook, Bell, Users, Mail, Clock, ImagePlus, Loader2, Link as LinkIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { supabase } from "@/integrations/supabase/client";
import { TRIGGER_EVENTS, DELAY_OPTIONS, type AutomationAction, type ActionType, type Automation } from "@/hooks/useAdminAutomations";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  automation?: Automation | null;
  onSave: (data: {
    id?: string;
    name: string;
    trigger_event: string;
    is_active: boolean;
    actions: AutomationAction[];
  }) => void;
  isSaving: boolean;
}

const ACTION_TYPES: { value: ActionType; label: string; icon: React.ElementType }[] = [
  { value: "send_email", label: "Enviar Email", icon: Mail },
  { value: "webhook", label: "Webhook", icon: Webhook },
  { value: "notification", label: "Notificação", icon: Bell },
  { value: "add_to_group", label: "Adicionar ao grupo", icon: Users },
];

export function AdminHubAutomationModal({ open, onOpenChange, automation, onSave, isSaving }: Props) {
  const [name, setName] = useState("");
  const [triggerEvent, setTriggerEvent] = useState("user_login");
  const [isActive, setIsActive] = useState(true);
  const [actions, setActions] = useState<AutomationAction[]>([]);
  const [uploadingImageIndex, setUploadingImageIndex] = useState<number | null>(null);
  const [linkPopoverIndex, setLinkPopoverIndex] = useState<number | null>(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [linkSelectionRange, setLinkSelectionRange] = useState<{ start: number; end: number } | null>(null);
  const textareaRefs = useRef<Record<number, HTMLTextAreaElement | null>>({});
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  useEffect(() => {
    if (automation) {
      setName(automation.name);
      setTriggerEvent(automation.trigger_event);
      setIsActive(automation.is_active);
      setActions(automation.actions || []);
    } else {
      setName("");
      setTriggerEvent("user_login");
      setIsActive(true);
      setActions([]);
    }
  }, [automation, open]);

  const addAction = () => {
    setActions((prev) => [
      ...prev,
      { action_type: "send_email", config: { delay_minutes: 0 }, execution_order: prev.length },
    ]);
  };

  const removeAction = (index: number) => {
    setActions((prev) => prev.filter((_, i) => i !== index));
  };

  const moveAction = (index: number, direction: "up" | "down") => {
    const newActions = [...actions];
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= newActions.length) return;
    [newActions[index], newActions[swapIndex]] = [newActions[swapIndex], newActions[index]];
    setActions(newActions);
  };

  const updateAction = (index: number, updates: Partial<AutomationAction>) => {
    setActions((prev) =>
      prev.map((a, i) => (i === index ? { ...a, ...updates } : a))
    );
  };

  const updateActionConfig = (index: number, key: string, value: any) => {
    setActions((prev) =>
      prev.map((a, i) =>
        i === index ? { ...a, config: { ...a.config, [key]: value } } : a
      )
    );
  };

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      id: automation?.id,
      name: name.trim(),
      trigger_event: triggerEvent,
      is_active: isActive,
      actions,
    });
  };

  const handleImageUpload = async (index: number, file: File) => {
    setUploadingImageIndex(index);
    try {
      const timestamp = Date.now();
      const randomId = Math.random().toString(36).substring(2, 9);
      const ext = file.name.split('.').pop() || 'jpg';
      const filename = `automation-emails/${timestamp}-${randomId}.${ext}`;

      const { data, error } = await supabase.storage
        .from('member_content')
        .upload(filename, file, { contentType: file.type, upsert: false });

      if (error) {
        console.error('Upload error:', error);
        return;
      }

      const { data: urlData } = supabase.storage
        .from('member_content')
        .getPublicUrl(data.path);

      const imgTag = `<img src="${urlData.publicUrl}" alt="Imagem" style="max-width:600px;width:100%;height:auto;border-radius:8px;margin:16px 0;" />`;

      const textarea = textareaRefs.current[index];
      const currentBody = actions[index]?.config?.body || "";
      let newBody: string;

      if (textarea) {
        const pos = textarea.selectionStart || currentBody.length;
        newBody = currentBody.substring(0, pos) + imgTag + currentBody.substring(pos);
      } else {
        newBody = currentBody + imgTag;
      }

      updateActionConfig(index, "body", newBody);
    } catch (err) {
      console.error('Image upload failed:', err);
    } finally {
      setUploadingImageIndex(null);
    }
  };

  const openLinkPopover = (index: number) => {
    const textarea = textareaRefs.current[index];
    const currentBody = actions[index]?.config?.body || "";
    if (textarea && textarea.selectionStart !== textarea.selectionEnd) {
      const selectedText = currentBody.substring(textarea.selectionStart, textarea.selectionEnd);
      setLinkText(selectedText);
      setLinkSelectionRange({ start: textarea.selectionStart, end: textarea.selectionEnd });
    } else {
      setLinkText("");
      setLinkSelectionRange(null);
    }
    setLinkUrl("");
    setLinkPopoverIndex(index);
  };

  const insertLink = (index: number) => {
    if (!linkUrl.trim()) return;
    const text = linkText.trim() || linkUrl.trim();
    const aTag = `<a href="${linkUrl.trim()}" target="_blank" style="color:#2563eb;text-decoration:underline;">${text}</a>`;
    const currentBody = actions[index]?.config?.body || "";
    let newBody: string;

    if (linkSelectionRange) {
      newBody = currentBody.substring(0, linkSelectionRange.start) + aTag + currentBody.substring(linkSelectionRange.end);
    } else {
      const textarea = textareaRefs.current[index];
      const pos = textarea?.selectionStart ?? currentBody.length;
      newBody = currentBody.substring(0, pos) + aTag + currentBody.substring(pos);
    }

    updateActionConfig(index, "body", newBody);
    setLinkPopoverIndex(null);
    setLinkUrl("");
    setLinkText("");
    setLinkSelectionRange(null);
  };

  const normalizePastedHtml = (html: string): string => {
    let text = html;
    // Convert block-closing tags to newlines
    text = text.replace(/<br\s*\/?>/gi, '\n');
    text = text.replace(/<\/(p|div)>/gi, '\n\n');
    text = text.replace(/<\/(li|h[1-6]|blockquote|tr)>/gi, '\n');
    text = text.replace(/<\/td>/gi, '\t');
    // Remove opening tags
    text = text.replace(/<[^>]+>/g, '');
    // Decode HTML entities
    text = text.replace(/&nbsp;/g, ' ');
    text = text.replace(/&#160;/g, ' ');
    text = text.replace(/&amp;/g, '&');
    text = text.replace(/&lt;/g, '<');
    text = text.replace(/&gt;/g, '>');
    text = text.replace(/&quot;/g, '"');
    text = text.replace(/&#39;/g, "'");
    // Normalize unicode line/paragraph separators
    text = text.replace(/\u2028/g, '\n');
    text = text.replace(/\u2029/g, '\n\n');
    // Normalize Windows line endings
    text = text.replace(/\r\n/g, '\n');
    text = text.replace(/\r/g, '\n');
    // Collapse 3+ newlines into 2 (preserve double breaks)
    text = text.replace(/\n{3,}/g, '\n\n');
    return text;
  };

  const normalizePastedPlainText = (plain: string): string => {
    let text = plain;
    text = text.replace(/\u2028/g, '\n');
    text = text.replace(/\u2029/g, '\n\n');
    text = text.replace(/\r\n/g, '\n');
    text = text.replace(/\r/g, '\n');
    text = text.replace(/\n{3,}/g, '\n\n');
    return text;
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>, index: number) => {
    const html = e.clipboardData.getData('text/html');
    const plain = e.clipboardData.getData('text/plain');

    // If neither format available, let browser handle it
    if (!html && !plain) return;

    e.preventDefault();

    let text: string;
    // Prefer HTML when it has real structure (tags), otherwise use plain text
    if (html && /<[a-z][\s\S]*>/i.test(html)) {
      text = normalizePastedHtml(html);
    } else if (plain) {
      text = normalizePastedPlainText(plain);
    } else {
      text = normalizePastedHtml(html);
    }

    const currentBody = actions[index]?.config?.body || "";
    const textarea = textareaRefs.current[index];
    const pos = textarea?.selectionStart ?? currentBody.length;
    const end = textarea?.selectionEnd ?? pos;
    const newBody = currentBody.substring(0, pos) + text + currentBody.substring(end);
    updateActionConfig(index, "body", newBody);
  };

  const getDelayLabel = (minutes: number) => {
    const option = DELAY_OPTIONS.find((o) => o.value === minutes);
    return option ? option.label : `${minutes} min`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {automation ? "Editar Automação" : "Nova Automação"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Nome */}
          <div>
            <Label>Nome da automação</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Boas-vindas ao novo membro" />
          </div>

          {/* Trigger */}
          <div>
            <Label>Evento gatilho</Label>
            <Select value={triggerEvent} onValueChange={setTriggerEvent}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[10000]">
                {TRIGGER_EVENTS.map((ev) => (
                  <SelectItem key={ev.value} value={ev.value}>
                    {ev.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Toggle */}
          <div className="flex items-center gap-2">
            <Switch checked={isActive} onCheckedChange={setIsActive} />
            <Label>{isActive ? "Ativa" : "Inativa"}</Label>
          </div>

          {/* Actions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-base font-semibold">Ações</Label>
              <Button variant="outline" size="sm" onClick={addAction}>
                <Plus className="h-3.5 w-3.5 mr-1" /> Adicionar
              </Button>
            </div>

            {actions.length === 0 && (
              <p className="text-sm text-muted-foreground py-4 text-center border border-dashed rounded-lg">
                Nenhuma ação adicionada
              </p>
            )}

            <div className="space-y-3">
              {actions.map((action, index) => (
                <div key={index} className="border rounded-lg p-3 space-y-3 bg-muted/30">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-muted-foreground w-5">#{index + 1}</span>
                    <Select
                      value={action.action_type}
                      onValueChange={(v) => updateAction(index, { action_type: v as ActionType, config: { delay_minutes: action.config.delay_minutes || 0 } })}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="z-[10000]">
                        {ACTION_TYPES.map((at) => (
                          <SelectItem key={at.value} value={at.value}>
                            <div className="flex items-center gap-2">
                              <at.icon className="h-3.5 w-3.5" />
                              {at.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveAction(index, "up")} disabled={index === 0}>
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveAction(index, "down")} disabled={index === actions.length - 1}>
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removeAction(index)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {/* Delay field - ALL action types */}
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    <Label className="text-xs text-muted-foreground whitespace-nowrap">Atraso:</Label>
                    <Select
                      value={
                        DELAY_OPTIONS.some((o) => o.value === (action.config.delay_minutes ?? 0))
                          ? String(action.config.delay_minutes ?? 0)
                          : "-1"
                      }
                      onValueChange={(v) => {
                        const val = parseInt(v);
                        if (val === -1) {
                          updateActionConfig(index, "delay_minutes", action.config.delay_minutes || 0);
                          updateActionConfig(index, "custom_delay", true);
                        } else {
                          updateActionConfig(index, "delay_minutes", val);
                          updateActionConfig(index, "custom_delay", false);
                        }
                      }}
                    >
                      <SelectTrigger className="flex-1 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="z-[10000]">
                        {DELAY_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={String(opt.value)}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {action.config.custom_delay && (
                      <Input
                        type="number"
                        min={0}
                        className="w-24 h-8 text-xs"
                        placeholder="min"
                        value={action.config.delay_minutes || ""}
                        onChange={(e) => updateActionConfig(index, "delay_minutes", parseInt(e.target.value) || 0)}
                      />
                    )}
                  </div>

                  {/* Config fields per type */}
                  {action.action_type === "send_email" && (
                    <div className="space-y-2">
                      <Input
                        placeholder="Assunto do email"
                        value={action.config.subject || ""}
                        onChange={(e) => updateActionConfig(index, "subject", e.target.value)}
                      />
                      <Textarea
                        ref={(el) => { textareaRefs.current[index] = el; }}
                        placeholder="Corpo do email (HTML suportado). Variáveis: {{user_name}}, {{user_email}}, {{event_type}}"
                        value={action.config.body || ""}
                        onChange={(e) => updateActionConfig(index, "body", e.target.value)}
                        onPaste={(e) => handlePaste(e, index)}
                        rows={4}
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          ref={(el) => { fileInputRefs.current[index] = el; }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleImageUpload(index, file);
                              e.target.value = "";
                            }
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={uploadingImageIndex === index}
                          onClick={() => fileInputRefs.current[index]?.click()}
                        >
                          {uploadingImageIndex === index ? (
                            <><Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> Enviando...</>
                          ) : (
                            <><ImagePlus className="h-3.5 w-3.5 mr-1" /> Inserir Imagem</>
                          )}
                        </Button>
                        <Popover open={linkPopoverIndex === index} onOpenChange={(open) => {
                          if (open) {
                            openLinkPopover(index);
                          } else {
                            setLinkPopoverIndex(null);
                          }
                        }}>
                          <PopoverTrigger asChild>
                            <Button type="button" variant="outline" size="sm">
                              <LinkIcon className="h-3.5 w-3.5 mr-1" /> Inserir Link
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-72 space-y-3 z-[10000]" align="start">
                            <p className="text-sm font-medium">Inserir Link</p>
                            <Input
                              placeholder="https://exemplo.com"
                              value={linkUrl}
                              onChange={(e) => setLinkUrl(e.target.value)}
                            />
                            <Input
                              placeholder="Texto do link (ex: Clique aqui)"
                              value={linkText}
                              onChange={(e) => setLinkText(e.target.value)}
                            />
                            <Button
                              size="sm"
                              className="w-full"
                              disabled={!linkUrl.trim()}
                              onClick={() => insertLink(index)}
                            >
                              Inserir
                            </Button>
                          </PopoverContent>
                        </Popover>
                      </div>
                      <Select
                        value={action.config.recipient || "event_user"}
                        onValueChange={(v) => updateActionConfig(index, "recipient", v)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="z-[10000]">
                          <SelectItem value="event_user">Usuário do evento</SelectItem>
                          <SelectItem value="custom">Email específico</SelectItem>
                        </SelectContent>
                      </Select>
                      {action.config.recipient === "custom" && (
                        <Input
                          placeholder="email@exemplo.com"
                          value={action.config.custom_email || ""}
                          onChange={(e) => updateActionConfig(index, "custom_email", e.target.value)}
                        />
                      )}
                      <p className="text-[10px] text-muted-foreground">
                        Variáveis: <code>{"{{user_name}}"}</code> <code>{"{{user_email}}"}</code> <code>{"{{event_type}}"}</code>
                      </p>
                    </div>
                  )}

                  {action.action_type === "webhook" && (
                    <div className="space-y-2">
                      <Input
                        placeholder="URL do webhook"
                        value={action.config.url || ""}
                        onChange={(e) => updateActionConfig(index, "url", e.target.value)}
                      />
                      <Textarea
                        placeholder='Headers JSON (ex: {"Authorization": "Bearer ..."})'
                        value={action.config.headers || ""}
                        onChange={(e) => updateActionConfig(index, "headers", e.target.value)}
                        rows={2}
                      />
                    </div>
                  )}

                  {action.action_type === "notification" && (
                    <div className="space-y-2">
                      <Input
                        placeholder="Título da notificação"
                        value={action.config.title || ""}
                        onChange={(e) => updateActionConfig(index, "title", e.target.value)}
                      />
                      <Input
                        placeholder="Mensagem"
                        value={action.config.message || ""}
                        onChange={(e) => updateActionConfig(index, "message", e.target.value)}
                      />
                      <Select
                        value={action.config.target || "event_user"}
                        onValueChange={(v) => updateActionConfig(index, "target", v)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="z-[10000]">
                          <SelectItem value="event_user">Usuário do evento</SelectItem>
                          <SelectItem value="all_admins">Todos os admins</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {action.action_type === "add_to_group" && (
                    <div>
                      <Input
                        placeholder="ID do grupo"
                        value={action.config.group_id || ""}
                        onChange={(e) => updateActionConfig(index, "group_id", e.target.value)}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={isSaving || !name.trim()}>
            {isSaving ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
