import { useState } from "react";
import * as React from "react";
import { Save, User, Shield, Crown, Link2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { useUserSettings } from "@/hooks/useUserSettings";
import { useUserProfileContext } from "@/contexts/UserProfileContext";
import { useToast } from "@/hooks/use-toast";
import { NotificationsTab } from "@/components/settings/NotificationsTab";
import { SubscriptionManagement } from "@/components/settings/SubscriptionManagement";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Settings() {
  const { settings, loading, updateSettings, updateProfileInfo, getInviteUrl } = useUserSettings();
  const { userProfile, getUserAvatar, getDisplayName } = useUserProfileContext();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const [accountData, setAccountData] = useState({
    display_name: '',
    location: '',
    language: 'pt-BR',
  });

  // Update account data when profile loads
  React.useEffect(() => {
    if (userProfile && settings) {
      setAccountData({
        display_name: userProfile.display_name || getDisplayName(),
        location: settings.location || '',
        language: settings.language || 'pt-BR',
      });
    }
  }, [userProfile, settings, getDisplayName]);

  const handleSaveAccount = async () => {
    try {
      // Update profile info
      await updateProfileInfo({
        display_name: accountData.display_name,
      });

      // Update settings
      await updateSettings({
        location: accountData.location,
        language: accountData.language,
      });

      toast({
        title: "Conta atualizada",
        description: "Suas informações foram salvas com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações.",
        variant: "destructive",
      });
    }
  };

  const handleSavePrivacy = async () => {
    if (!settings) return;

    try {
      await updateSettings({
        profile_visibility: settings.profile_visibility,
        show_location: settings.show_location,
      });

      toast({
        title: "Privacidade atualizada",
        description: "Suas configurações de privacidade foram salvas.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível salvar as configurações.",
        variant: "destructive",
      });
    }
  };

  const copyInviteLink = () => {
    const inviteUrl = getInviteUrl();
    if (inviteUrl) {
      navigator.clipboard.writeText(inviteUrl);
      toast({
        title: "Link copiado",
        description: "O link de convite foi copiado para a área de transferência.",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={toggleSidebar} />
        
        {isMobile ? (
          // Layout Mobile
          <div className="flex flex-col w-full">
            {/* Overlay do Sidebar Mobile */}
            {sidebarOpen && (
              <div 
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}
            
            {/* Sidebar Mobile */}
            <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } w-64 lg:hidden`}>
              <Sidebar />
            </div>

            {/* Conteúdo Principal Mobile */}
            <div className="flex-1">
              <div className="container mx-auto px-4 py-6 max-w-4xl">
                <div className="space-y-4">
                  <div className="h-8 bg-muted/20 rounded animate-pulse" />
                  <div className="h-32 bg-muted/20 rounded animate-pulse" />
                  <div className="h-32 bg-muted/20 rounded animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Layout Desktop
          <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-64">
              <div className="container mx-auto px-4 py-6 max-w-4xl">
                <div className="space-y-4">
                  <div className="h-8 bg-muted/20 rounded animate-pulse" />
                  <div className="h-32 bg-muted/20 rounded animate-pulse" />
                  <div className="h-32 bg-muted/20 rounded animate-pulse" />
                </div>
              </div>
            </main>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={toggleSidebar} />
      
      {isMobile ? (
        // Layout Mobile
        <div className="flex flex-col w-full">
          {/* Overlay do Sidebar Mobile */}
          {sidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          
          {/* Sidebar Mobile */}
          <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } w-64 lg:hidden`}>
            <Sidebar />
          </div>

          {/* Conteúdo Principal Mobile */}
          <div className="flex-1">
            <div className="container mx-auto px-4 py-6 max-w-4xl overflow-x-hidden">
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-foreground">Minhas Configurações</h1>
                <p className="text-muted-foreground mt-2">Gerencie suas preferências e configurações da conta</p>
              </div>

            <Tabs defaultValue="account" className="space-y-6">
              {isMobile ? (
                <div className="space-y-2">
                  <TabsList className="grid w-full grid-cols-2 gap-1">
                    <TabsTrigger value="account" className="text-xs px-2">Conta</TabsTrigger>
                    <TabsTrigger value="notifications" className="text-xs px-2">Notif.</TabsTrigger>
                  </TabsList>
                  <TabsList className="grid w-full grid-cols-2 gap-1">
                    <TabsTrigger value="privacy" className="text-xs px-2">Privacidade</TabsTrigger>
                    <TabsTrigger value="subscription" className="text-xs px-2">Assinatura</TabsTrigger>
                  </TabsList>
                </div>
              ) : (
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="account">Conta</TabsTrigger>
                  <TabsTrigger value="notifications">Notificações</TabsTrigger>
                  <TabsTrigger value="privacy">Privacidade</TabsTrigger>
                  <TabsTrigger value="subscription">Assinatura</TabsTrigger>
                </TabsList>
              )}

              {/* Account Tab */}
              <TabsContent value="account" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Informações da Conta
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
                      <div className="space-y-2">
                        <Label htmlFor="name">Nome Completo</Label>
                        <Input
                          id="name"
                          value={accountData.display_name}
                          onChange={(e) => setAccountData(prev => ({ ...prev, display_name: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">E-mail</Label>
                        <Input
                          id="email"
                          type="email"
                          value={userProfile?.user_id || ''}
                          disabled
                          className="opacity-60"
                        />
                        <p className="text-xs text-muted-foreground">O e-mail não pode ser alterado</p>
                      </div>
                    </div>
                    
                    <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
                      <div className="space-y-2">
                        <Label htmlFor="location">Localização</Label>
                        <Input
                          id="location"
                          value={accountData.location}
                          onChange={(e) => setAccountData(prev => ({ ...prev, location: e.target.value }))}
                          placeholder="Cidade, País"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="language">Idioma</Label>
                        <Select 
                          value={accountData.language} 
                          onValueChange={(value) => setAccountData(prev => ({ ...prev, language: value }))}
                        >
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
                    
                    <Button onClick={handleSaveAccount} className="w-full sm:w-auto">
                      <Save className="mr-2 h-4 w-4" />
                      Salvar Alterações
                    </Button>
                  </CardContent>
                </Card>

                {/* Invite Link */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Link2 className="h-5 w-5" />
                      Link de Convite
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Compartilhe este link para convidar novos membros para a comunidade
                    </p>
                    <div className="flex gap-2">
                      <Input
                        value={getInviteUrl()}
                        readOnly
                        className="font-mono text-sm"
                      />
                      <Button variant="outline" onClick={copyInviteLink}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications">
                <NotificationsTab />
              </TabsContent>

              {/* Privacy Tab */}
              <TabsContent value="privacy" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Configurações de Privacidade
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Visibilidade do Perfil</Label>
                      <Select 
                        value={settings?.profile_visibility || 'public'} 
                        onValueChange={async (value) => {
                          if (settings) {
                            await updateSettings({ profile_visibility: value as 'public' | 'private' });
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="public">Público - visível para todos os membros</SelectItem>
                          <SelectItem value="private">Privado - não visível para outros membros</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <Separator />
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Mostrar Localização</Label>
                        <p className="text-sm text-muted-foreground">Outros usuários poderão ver sua localização no perfil</p>
                      </div>
                      <Switch
                        checked={settings?.show_location || false}
                        onCheckedChange={async (checked) => {
                          if (settings) {
                            await updateSettings({ show_location: checked });
                          }
                        }}
                      />
                    </div>
                    
                    <Button onClick={handleSavePrivacy} className="w-full sm:w-auto">
                      <Save className="mr-2 h-4 w-4" />
                      Salvar Configurações
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Subscription Tab */}
              <TabsContent value="subscription">
                <SubscriptionManagement />
              </TabsContent>
            </Tabs>
            </div>
          </div>
        </div>
      ) : (
        // Layout Desktop
        <div className="flex">
          <Sidebar />
          
          <main className="flex-1 lg:ml-64">
            <div className="container mx-auto px-4 py-6 max-w-4xl overflow-x-hidden">
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-foreground">Minhas Configurações</h1>
                <p className="text-muted-foreground mt-2">Gerencie suas preferências e configurações da conta</p>
              </div>

              <Tabs defaultValue="account" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="account">Conta</TabsTrigger>
                  <TabsTrigger value="notifications">Notificações</TabsTrigger>
                  <TabsTrigger value="privacy">Privacidade</TabsTrigger>
                  <TabsTrigger value="subscription">Assinatura</TabsTrigger>
                </TabsList>

                {/* Account Tab */}
                <TabsContent value="account" className="space-y-6">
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
                            value={accountData.display_name}
                            onChange={(e) => setAccountData(prev => ({ ...prev, display_name: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">E-mail</Label>
                          <Input
                            id="email"
                            type="email"
                            value={userProfile?.user_id || ''}
                            disabled
                            className="opacity-60"
                          />
                          <p className="text-xs text-muted-foreground">O e-mail não pode ser alterado</p>
                        </div>
                      </div>
                      
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="location">Localização</Label>
                          <Input
                            id="location"
                            value={accountData.location}
                            onChange={(e) => setAccountData(prev => ({ ...prev, location: e.target.value }))}
                            placeholder="Cidade, País"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="language">Idioma</Label>
                          <Select 
                            value={accountData.language} 
                            onValueChange={(value) => setAccountData(prev => ({ ...prev, language: value }))}
                          >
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
                      
                      <Button onClick={handleSaveAccount} className="w-full sm:w-auto">
                        <Save className="mr-2 h-4 w-4" />
                        Salvar Alterações
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Invite Link */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Link2 className="h-5 w-5" />
                        Link de Convite
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Compartilhe este link para convidar novos membros para a comunidade
                      </p>
                      <div className="flex gap-2">
                        <Input
                          value={getInviteUrl()}
                          readOnly
                          className="font-mono text-sm"
                        />
                        <Button variant="outline" onClick={copyInviteLink}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Notifications Tab */}
                <TabsContent value="notifications">
                  <NotificationsTab />
                </TabsContent>

                {/* Privacy Tab */}
                <TabsContent value="privacy" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        Configurações de Privacidade
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label>Visibilidade do Perfil</Label>
                        <Select 
                          value={settings?.profile_visibility || 'public'} 
                          onValueChange={async (value) => {
                            if (settings) {
                              await updateSettings({ profile_visibility: value as 'public' | 'private' });
                            }
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="public">Público - visível para todos os membros</SelectItem>
                            <SelectItem value="private">Privado - não visível para outros membros</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <Separator />
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Mostrar Localização</Label>
                          <p className="text-sm text-muted-foreground">Outros usuários poderão ver sua localização no perfil</p>
                        </div>
                        <Switch
                          checked={settings?.show_location || false}
                          onCheckedChange={async (checked) => {
                            if (settings) {
                              await updateSettings({ show_location: checked });
                            }
                          }}
                        />
                      </div>
                      
                      <Button onClick={handleSavePrivacy} className="w-full sm:w-auto">
                        <Save className="mr-2 h-4 w-4" />
                        Salvar Configurações
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Subscription Tab */}
                <TabsContent value="subscription">
                  <SubscriptionManagement />
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}