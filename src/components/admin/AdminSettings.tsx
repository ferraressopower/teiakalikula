import { Save, Upload, Palette, Globe, Shield, Database, Mail, ToggleLeft, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import shaktiLogoAsset from "@/assets/shakti-marga-logo.jpeg.asset.json";
const kupixawaLogo = shaktiLogoAsset.url;
import { usePlatformSettings } from "@/hooks/usePlatformSettings";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function AdminSettings() {
  const { isFeatureEnabled, updateSetting, loading } = usePlatformSettings();

  const handleFeatureToggle = async (featureKey: string, enabled: boolean) => {
    const success = await updateSetting(featureKey, { enabled });
    if (success) {
      toast.success(enabled ? 'Funcionalidade ativada!' : 'Funcionalidade desativada!');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Configurações Gerais</h2>
          <p className="text-muted-foreground">Configure aspectos gerais da plataforma</p>
        </div>
        <Button className="gap-2">
          <Save className="h-4 w-4" />
          Salvar Alterações
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Feature Toggles */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ToggleLeft className="h-5 w-5" />
              Funcionalidades
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <Label htmlFor="feature-trade-map" className="text-base font-medium">
                    Mapa de Trocas
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Permite que usuários troquem ervas através do mapa interativo
                  </p>
                </div>
              </div>
              <Switch 
                id="feature-trade-map"
                checked={isFeatureEnabled('feature_herb_trade_map')}
                onCheckedChange={(checked) => handleFeatureToggle('feature_herb_trade_map', checked)}
                disabled={loading}
              />
            </div>
            
            <p className="text-xs text-muted-foreground">
              💡 Quando desativado, o item será completamente removido do menu para todos os usuários.
            </p>
          </CardContent>
        </Card>

        {/* Community Settings */}
        {/* Community Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Informações da Comunidade
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="community-name">Nome da Comunidade</Label>
              <Input 
                id="community-name" 
                defaultValue="KUPIXAWA" 
                placeholder="Digite o nome da comunidade"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="community-description">Descrição</Label>
              <Textarea 
                id="community-description" 
                defaultValue="Uma comunidade vibrante para desenvolvedores e criativos"
                placeholder="Descreva sua comunidade"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="community-url">URL da Comunidade</Label>
              <Input 
                id="community-url" 
                defaultValue="kupixawa.lovable.app" 
                placeholder="sua-comunidade.com"
              />
            </div>

            <div className="space-y-2">
              <Label>Logo da Comunidade</Label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg flex items-center justify-center">
                  <img src={kupixawaLogo} alt="Shakti Marga" className="w-16 h-16 object-contain" />
                </div>
                <Button variant="outline" className="gap-2">
                  <Upload className="h-4 w-4" />
                  Alterar Logo
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Privacy & Access */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Privacidade e Acesso
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="public-community">Comunidade Pública</Label>
                <p className="text-sm text-muted-foreground">
                  Permite que qualquer pessoa encontre e se junte
                </p>
              </div>
              <Switch id="public-community" defaultChecked />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="require-approval">Aprovar Novos Membros</Label>
                <p className="text-sm text-muted-foreground">
                  Solicitar aprovação manual para novos membros
                </p>
              </div>
              <Switch id="require-approval" />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="allow-invites">Permitir Convites</Label>
                <p className="text-sm text-muted-foreground">
                  Membros podem convidar outras pessoas
                </p>
              </div>
              <Switch id="allow-invites" defaultChecked />
            </div>

            <div className="space-y-2">
              <Label htmlFor="default-role">Função Padrão para Novos Membros</Label>
              <Select defaultValue="member">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Membro</SelectItem>
                  <SelectItem value="contributor">Contribuidor</SelectItem>
                  <SelectItem value="moderator">Moderador</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Theme & Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Tema e Aparência
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Esquema de Cores Principal</Label>
              <div className="flex gap-2">
                <div className="w-8 h-8 bg-primary rounded-full border-2 border-white cursor-pointer" />
                <div className="w-8 h-8 bg-blue-500 rounded-full cursor-pointer" />
                <div className="w-8 h-8 bg-green-500 rounded-full cursor-pointer" />
                <div className="w-8 h-8 bg-purple-500 rounded-full cursor-pointer" />
                <div className="w-8 h-8 bg-orange-500 rounded-full cursor-pointer" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="dark-mode">Modo Escuro Padrão</Label>
                <p className="text-sm text-muted-foreground">
                  Usar tema escuro como padrão
                </p>
              </div>
              <Switch id="dark-mode" defaultChecked />
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-css">CSS Personalizado</Label>
              <Textarea 
                id="custom-css" 
                placeholder="Adicione seu CSS personalizado aqui..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Integrations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Integrações
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-600 rounded flex items-center justify-center">
                    <Database className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium">Supabase</p>
                    <p className="text-sm text-muted-foreground">Banco de dados e autenticação</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                  <span className="text-sm text-green-600">Conectado</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                    <Mail className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium">Sistema de E-mail</p>
                    <p className="text-sm text-muted-foreground">Notificações por e-mail</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Configurar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-red-600">Zona de Perigo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Exportar Dados da Comunidade</p>
              <p className="text-sm text-muted-foreground">
                Baixe todos os dados da sua comunidade
              </p>
            </div>
            <Button variant="outline">Exportar</Button>
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-red-600">Excluir Comunidade</p>
              <p className="text-sm text-muted-foreground">
                Esta ação não pode ser desfeita
              </p>
            </div>
            <Button variant="destructive">Excluir</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}