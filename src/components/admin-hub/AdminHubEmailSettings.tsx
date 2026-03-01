import { useState, useEffect } from "react";
import { Mail, Save, CheckCircle, Loader2, Server, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePlatformSettings } from "@/hooks/usePlatformSettings";
import { toast } from "sonner";

type EmailProvider = "resend" | "smtp";

interface EmailSettingsValue {
  provider?: EmailProvider;
  from_email?: string;
  from_name?: string;
  smtp_host?: string;
  smtp_port?: number;
  smtp_user?: string;
  smtp_pass?: string;
  smtp_secure?: boolean;
}

export function AdminHubEmailSettings() {
  const { settings, loading, updateSetting } = usePlatformSettings();
  const [provider, setProvider] = useState<EmailProvider>("resend");
  const [fromEmail, setFromEmail] = useState("");
  const [fromName, setFromName] = useState("");
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [smtpSecure, setSmtpSecure] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const emailSetting = settings.find(s => s.key === "automation_email");
    if (emailSetting?.value) {
      const val = emailSetting.value as EmailSettingsValue;
      setProvider(val.provider || "resend");
      setFromEmail(val.from_email || "");
      setFromName(val.from_name || "");
      setSmtpHost(val.smtp_host || "");
      setSmtpPort(String(val.smtp_port || 587));
      setSmtpUser(val.smtp_user || "");
      setSmtpPass(val.smtp_pass || "");
      setSmtpSecure(val.smtp_secure || false);
    }
  }, [settings]);

  const handleSave = async () => {
    if (!fromEmail || !fromName) {
      toast.error("Preencha o nome e e-mail do remetente");
      return;
    }

    if (provider === "smtp" && (!smtpHost || !smtpUser || !smtpPass)) {
      toast.error("Preencha todos os campos SMTP obrigatórios (host, usuário e senha)");
      return;
    }

    setSaving(true);
    const success = await updateSetting("automation_email", {
      provider,
      from_email: fromEmail,
      from_name: fromName,
      smtp_host: smtpHost,
      smtp_port: parseInt(smtpPort) || 587,
      smtp_user: smtpUser,
      smtp_pass: smtpPass,
      smtp_secure: smtpSecure,
    });
    setSaving(false);
    if (success) {
      toast.success("Configurações de e-mail salvas com sucesso!");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Configurações de E-mail</h1>
        <p className="text-sm text-muted-foreground">
          Gerencie o provedor e remetente dos e-mails enviados pelas automações.
        </p>
      </div>

      {/* Provider Selection */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Server className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">Provedor de E-mail</CardTitle>
                <CardDescription>
                  Escolha entre Resend (API) ou servidor SMTP personalizado.
                </CardDescription>
              </div>
            </div>
            <Badge
              variant="outline"
              className={`gap-1.5 ${
                provider === "resend"
                  ? "text-emerald-600 border-emerald-200 bg-emerald-50"
                  : "text-blue-600 border-blue-200 bg-blue-50"
              }`}
            >
              <CheckCircle className="h-3 w-3" />
              {provider === "resend" ? "Resend Ativo" : "SMTP Ativo"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Provedor ativo</Label>
            <Select value={provider} onValueChange={(v) => setProvider(v as EmailProvider)}>
              <SelectTrigger className="w-full sm:w-[280px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="resend">Resend (API)</SelectItem>
                <SelectItem value="smtp">SMTP Personalizado</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {provider === "resend"
                ? "Usa a API do Resend para envio. Fallback automático para SMTP se configurado."
                : "Usa servidor SMTP próprio para envio. Fallback automático para Resend se a API key estiver configurada."}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Sender Identity */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Mail className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Identidade do Remetente</CardTitle>
              <CardDescription>
                Defina o nome e e-mail que aparecerão como remetente.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="from-name">Nome do Remetente</Label>
              <Input
                id="from-name"
                placeholder="Ex: Teia Kali Kula"
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="from-email">E-mail do Remetente</Label>
              <Input
                id="from-email"
                type="email"
                placeholder="Ex: contato@teiakalukula.com"
                value={fromEmail}
                onChange={(e) => setFromEmail(e.target.value)}
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {provider === "resend"
              ? "O domínio do e-mail precisa estar verificado no Resend para que os envios funcionem."
              : "Use o mesmo e-mail configurado no seu servidor SMTP."}
          </p>
        </CardContent>
      </Card>

      {/* SMTP Configuration - only visible when provider is smtp */}
      {provider === "smtp" && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <ShieldCheck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">Configuração SMTP</CardTitle>
                <CardDescription>
                  Configure as credenciais do seu servidor SMTP.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="smtp-host">Host SMTP *</Label>
                <Input
                  id="smtp-host"
                  placeholder="Ex: smtp.gmail.com"
                  value={smtpHost}
                  onChange={(e) => setSmtpHost(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-port">Porta</Label>
                <Input
                  id="smtp-port"
                  type="number"
                  placeholder="587"
                  value={smtpPort}
                  onChange={(e) => setSmtpPort(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="smtp-user">Usuário SMTP *</Label>
                <Input
                  id="smtp-user"
                  placeholder="Ex: usuario@gmail.com"
                  value={smtpUser}
                  onChange={(e) => setSmtpUser(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-pass">Senha SMTP *</Label>
                <div className="relative">
                  <Input
                    id="smtp-pass"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={smtpPass}
                    onChange={(e) => setSmtpPass(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="smtp-secure"
                checked={smtpSecure}
                onCheckedChange={setSmtpSecure}
              />
              <Label htmlFor="smtp-secure" className="cursor-pointer">
                Usar conexão segura (TLS/SSL)
              </Label>
            </div>
            <p className="text-xs text-muted-foreground">
              As credenciais SMTP são armazenadas de forma segura e acessíveis apenas pelo servidor.
              Porta 587 usa STARTTLS, porta 465 usa SSL direto.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Save */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Salvar Configurações
        </Button>
      </div>
    </div>
  );
}
