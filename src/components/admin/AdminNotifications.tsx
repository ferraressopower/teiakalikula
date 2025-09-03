import { Bell, Mail, Smartphone, Settings, Users, MessageSquare, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const notificationStats = {
  emailsSent: 1247,
  pushSent: 856,
  unsubscribed: 23,
  openRate: 68.5
};

const notificationTypes = [
  {
    id: "new-post",
    title: "Novas Postagens",
    description: "Quando alguém publica no espaço",
    icon: MessageSquare,
    enabled: true,
    email: true,
    push: true
  },
  {
    id: "new-member",
    title: "Novos Membros",
    description: "Quando alguém se junta à comunidade",
    icon: Users,
    enabled: true,
    email: false,
    push: true
  },
  {
    id: "moderation",
    title: "Ações de Moderação",
    description: "Reports e ações administrativas",
    icon: Shield,
    enabled: true,
    email: true,
    push: false
  }
];

export function AdminNotifications() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Notificações e Permissões</h2>
          <p className="text-muted-foreground">Configure como e quando os membros recebem notificações</p>
        </div>
        <Button className="gap-2">
          <Settings className="h-4 w-4" />
          Configurações Avançadas
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{notificationStats.emailsSent}</div>
            <p className="text-sm text-muted-foreground">E-mails Enviados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{notificationStats.pushSent}</div>
            <p className="text-sm text-muted-foreground">Push Enviados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{notificationStats.openRate}%</div>
            <p className="text-sm text-muted-foreground">Taxa de Abertura</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-500">{notificationStats.unsubscribed}</div>
            <p className="text-sm text-muted-foreground">Descadastrados</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="settings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="settings">Configurações</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="permissions">Permissões</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Tipos de Notificação
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {notificationTypes.map((type) => (
                <div key={type.id} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <type.icon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{type.title}</p>
                        <p className="text-sm text-muted-foreground">{type.description}</p>
                      </div>
                    </div>
                    <Switch defaultChecked={type.enabled} />
                  </div>
                  
                  <div className="ml-8 flex gap-6">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <Label htmlFor={`email-${type.id}`}>E-mail</Label>
                      <Switch id={`email-${type.id}`} defaultChecked={type.email} />
                    </div>
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-muted-foreground" />
                      <Label htmlFor={`push-${type.id}`}>Push</Label>
                      <Switch id={`push-${type.id}`} defaultChecked={type.push} />
                    </div>
                  </div>
                  
                  <Separator />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Template de E-mail
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-subject">Assunto</Label>
                  <Input 
                    id="email-subject" 
                    defaultValue="[Nexus Hub] Nova atividade na comunidade"
                    placeholder="Assunto do e-mail"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email-body">Conteúdo</Label>
                  <Textarea 
                    id="email-body" 
                    defaultValue="Olá {{nome}}, há nova atividade na comunidade que pode interessar você..."
                    rows={6}
                  />
                </div>
                
                <Button className="w-full">Salvar Template</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  Template de Push
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="push-title">Título</Label>
                  <Input 
                    id="push-title" 
                    defaultValue="Nova atividade!"
                    placeholder="Título da notificação"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="push-body">Mensagem</Label>
                  <Textarea 
                    id="push-body" 
                    defaultValue="{{acao}} em {{espaço}}"
                    rows={3}
                  />
                </div>
                
                <div className="p-3 bg-gaming-surface/30 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">Variáveis disponíveis:</p>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="outline">{"{{nome}}"}</Badge>
                    <Badge variant="outline">{"{{espaço}}"}</Badge>
                    <Badge variant="outline">{"{{acao}}"}</Badge>
                  </div>
                </div>
                
                <Button className="w-full">Salvar Template</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="permissions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Permissões por Função</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium">Administradores</h4>
                <div className="ml-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Receber todas as notificações</span>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Notificações de moderação</span>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">Moderadores</h4>
                <div className="ml-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Reports e denúncias</span>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Novos membros</span>
                    <Switch />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">Usuários</h4>
                <div className="ml-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Controle próprio de notificações</span>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Opt-out permitido</span>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}