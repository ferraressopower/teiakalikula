import { useState } from "react";
import { Save, Bell, User, Shield, Globe, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { user } = useUserPermissions();
  const { toast } = useToast();
  
  const [settings, setSettings] = useState({
    // Account Settings
    name: user?.email?.split('@')[0] || 'Usuário',
    email: user?.email || '',
    bio: "Desenvolvedor apaixonado por tecnologia e gaming. Sempre em busca de novos desafios!",
    location: "São Paulo, Brasil",
    language: "pt-BR",
    
    // Notification Settings
    emailNotifications: true,
    pushNotifications: true,
    newFollowers: true,
    comments: true,
    mentions: true,
    groupUpdates: true,
    weeklyDigest: false,
    
    // Privacy Settings
    profileVisibility: "public",
    showEmail: false,
    showLocation: true,
  });

  const handleSave = (section: string) => {
    toast({
      title: "Configurações salvas",
      description: `As configurações de ${section} foram atualizadas com sucesso.`,
    });
  };

  const handleInputChange = (field: string, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 lg:ml-64">
          <div className="container mx-auto px-4 py-6 max-w-4xl">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-foreground">Minhas Configurações</h1>
              <p className="text-muted-foreground mt-2">Gerencie suas preferências e configurações da conta</p>
            </div>

            <div className="space-y-6">
              {/* Account Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Informações da Conta
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nome Completo</Label>
                      <Input
                        id="name"
                        value={settings.name}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">E-mail</Label>
                      <Input
                        id="email"
                        type="email"
                        value={settings.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio/Resumo</Label>
                    <Textarea
                      id="bio"
                      value={settings.bio}
                      onChange={(e) => handleInputChange("bio", e.target.value)}
                      placeholder="Conte um pouco sobre você..."
                      className="min-h-[100px]"
                    />
                  </div>
                  
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="location">Localização</Label>
                      <Input
                        id="location"
                        value={settings.location}
                        onChange={(e) => handleInputChange("location", e.target.value)}
                        placeholder="Cidade, País"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="language">Idioma</Label>
                      <Select value={settings.language} onValueChange={(value) => handleInputChange("language", value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                          <SelectItem value="en-US">English (US)</SelectItem>
                          <SelectItem value="es-ES">Español</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <Button onClick={() => handleSave("conta")} className="w-full sm:w-auto">
                    <Save className="mr-2 h-4 w-4" />
                    Salvar Alterações
                  </Button>
                </CardContent>
              </Card>

              {/* Notification Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notificações
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Notificações por E-mail</Label>
                      <p className="text-sm text-muted-foreground">Receba notificações importantes no seu e-mail</p>
                    </div>
                    <Switch
                      checked={settings.emailNotifications}
                      onCheckedChange={(checked) => handleInputChange("emailNotifications", checked)}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Notificações Push</Label>
                      <p className="text-sm text-muted-foreground">Receba notificações no navegador</p>
                    </div>
                    <Switch
                      checked={settings.pushNotifications}
                      onCheckedChange={(checked) => handleInputChange("pushNotifications", checked)}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-4">
                    <Label className="text-base font-medium">Tipos de Notificações</Label>
                    
                    <div className="space-y-3 pl-4">
                      <div className="flex items-center justify-between">
                        <Label>Novos seguidores</Label>
                        <Switch
                          checked={settings.newFollowers}
                          onCheckedChange={(checked) => handleInputChange("newFollowers", checked)}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <Label>Comentários nos meus posts</Label>
                        <Switch
                          checked={settings.comments}
                          onCheckedChange={(checked) => handleInputChange("comments", checked)}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <Label>Menções (@você)</Label>
                        <Switch
                          checked={settings.mentions}
                          onCheckedChange={(checked) => handleInputChange("mentions", checked)}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <Label>Atualizações de espaços</Label>
                        <Switch
                          checked={settings.groupUpdates}
                          onCheckedChange={(checked) => handleInputChange("groupUpdates", checked)}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <Label>Resumo semanal</Label>
                        <Switch
                          checked={settings.weeklyDigest}
                          onCheckedChange={(checked) => handleInputChange("weeklyDigest", checked)}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <Button onClick={() => handleSave("notificações")} className="w-full sm:w-auto">
                    <Save className="mr-2 h-4 w-4" />
                    Salvar Preferências
                  </Button>
                </CardContent>
              </Card>

              {/* Privacy Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Privacidade
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Visibilidade do Perfil</Label>
                    <Select value={settings.profileVisibility} onValueChange={(value) => handleInputChange("profileVisibility", value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="public">Público</SelectItem>
                        <SelectItem value="members">Apenas Membros</SelectItem>
                        <SelectItem value="private">Privado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Mostrar E-mail no Perfil</Label>
                      <p className="text-sm text-muted-foreground">Outros usuários poderão ver seu e-mail</p>
                    </div>
                    <Switch
                      checked={settings.showEmail}
                      onCheckedChange={(checked) => handleInputChange("showEmail", checked)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Mostrar Localização</Label>
                      <p className="text-sm text-muted-foreground">Outros usuários poderão ver sua localização</p>
                    </div>
                    <Switch
                      checked={settings.showLocation}
                      onCheckedChange={(checked) => handleInputChange("showLocation", checked)}
                    />
                  </div>
                  
                  <Button onClick={() => handleSave("privacidade")} className="w-full sm:w-auto">
                    <Save className="mr-2 h-4 w-4" />
                    Salvar Configurações
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}