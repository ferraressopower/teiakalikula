import { useState, useEffect } from "react";
import { Mail, Save, CheckCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePlatformSettings } from "@/hooks/usePlatformSettings";
import { toast } from "sonner";

export function AdminHubEmailSettings() {
  const { settings, loading, updateSetting } = usePlatformSettings();
  const [fromEmail, setFromEmail] = useState("");
  const [fromName, setFromName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const emailSetting = settings.find(s => s.key === "automation_email");
    if (emailSetting?.value) {
      const val = emailSetting.value as { from_email?: string; from_name?: string };
      setFromEmail(val.from_email || "");
      setFromName(val.from_name || "");
    }
  }, [settings]);

  const handleSave = async () => {
    if (!fromEmail || !fromName) {
      toast.error("Preencha todos os campos");
      return;
    }
    setSaving(true);
    const success = await updateSetting("automation_email", {
      from_email: fromEmail,
      from_name: fromName,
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
          Gerencie o remetente dos e-mails enviados pelas automações.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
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
            <Badge variant="outline" className="gap-1.5 text-emerald-600 border-emerald-200 bg-emerald-50">
              <CheckCircle className="h-3 w-3" />
              Resend Conectado
            </Badge>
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
            O domínio do e-mail precisa estar verificado no Resend para que os envios funcionem.
          </p>
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Salvar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
