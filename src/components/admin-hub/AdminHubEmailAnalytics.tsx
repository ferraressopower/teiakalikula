import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Send, Eye, MousePointerClick, AlertTriangle, TrendingUp,
  DollarSign, Search, Mail, BarChart3, Users, Loader2,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar,
} from "recharts";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  useEmailAnalytics,
  useEmailUserHistory,
  type DateRange,
} from "@/hooks/useEmailAnalytics";

export function AdminHubEmailAnalytics() {
  const [dateRange, setDateRange] = useState<DateRange>("30d");
  const {
    overview,
    dailyMetrics,
    automationMetrics,
    automations,
    getActionMetrics,
    getFunnelData,
    isLoading,
  } = useEmailAnalytics(dateRange);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Email Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Métricas detalhadas dos e-mails enviados por automações
          </p>
        </div>
        <div className="flex gap-2">
          {(["7d", "30d", "90d"] as DateRange[]).map((range) => (
            <Button
              key={range}
              variant={dateRange === range ? "default" : "outline"}
              size="sm"
              onClick={() => setDateRange(range)}
            >
              {range === "7d" ? "7 dias" : range === "30d" ? "30 dias" : "90 dias"}
            </Button>
          ))}
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="overview" className="gap-1.5">
            <BarChart3 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Visão Geral</span>
          </TabsTrigger>
          <TabsTrigger value="automation" className="gap-1.5">
            <Mail className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Por Automação</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-1.5">
            <Users className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Histórico</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <OverviewTab
            overview={overview}
            dailyMetrics={dailyMetrics}
            automationMetrics={automationMetrics}
          />
        </TabsContent>

        <TabsContent value="automation">
          <AutomationTab
            automations={automations}
            automationMetrics={automationMetrics}
            getActionMetrics={getActionMetrics}
            getFunnelData={getFunnelData}
          />
        </TabsContent>

        <TabsContent value="users">
          <UserHistoryTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ---- Overview Tab ----
function OverviewTab({
  overview,
  dailyMetrics,
  automationMetrics,
}: {
  overview: ReturnType<typeof useEmailAnalytics>["overview"];
  dailyMetrics: ReturnType<typeof useEmailAnalytics>["dailyMetrics"];
  automationMetrics: ReturnType<typeof useEmailAnalytics>["automationMetrics"];
}) {
  const metricCards = [
    { label: "Enviados", value: overview.totalSent, icon: Send, color: "text-blue-500" },
    { label: "Entregues", value: overview.totalDelivered, icon: Mail, color: "text-green-500" },
    { label: "Abertos", value: `${overview.openRate.toFixed(1)}%`, icon: Eye, subValue: overview.totalOpened, color: "text-amber-500" },
    { label: "Clicados", value: `${overview.clickRate.toFixed(1)}%`, icon: MousePointerClick, subValue: overview.totalClicked, color: "text-purple-500" },
    { label: "Bounced", value: overview.totalBounced, icon: AlertTriangle, color: "text-destructive" },
    { label: "Conversões", value: overview.totalConversions, icon: TrendingUp, color: "text-emerald-500" },
    { label: "Receita", value: `R$ ${overview.totalRevenue.toFixed(2)}`, icon: DollarSign, color: "text-green-600" },
  ];

  return (
    <div className="space-y-6">
      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="relative overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className={`h-4 w-4 ${card.color}`} />
                  <span className="text-xs text-muted-foreground">{card.label}</span>
                </div>
                <p className="text-lg font-bold text-foreground">{card.value}</p>
                {card.subValue !== undefined && (
                  <p className="text-xs text-muted-foreground">{card.subValue} total</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Eventos ao longo do tempo</CardTitle>
        </CardHeader>
        <CardContent>
          {dailyMetrics.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
              Nenhum dado disponível para o período selecionado
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyMetrics}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) => format(new Date(d), "dd/MM", { locale: ptBR })}
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                />
                <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  labelFormatter={(d) => format(new Date(d), "dd 'de' MMM", { locale: ptBR })}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: 8,
                    color: "hsl(var(--foreground))",
                  }}
                />
                <Line type="monotone" dataKey="sent" name="Enviados" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="opened" name="Abertos" stroke="hsl(var(--chart-2, 142 71% 45%))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="clicked" name="Clicados" stroke="hsl(var(--chart-3, 280 65% 60%))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Top automations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Ranking de Automações</CardTitle>
        </CardHeader>
        <CardContent>
          {automationMetrics.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              Nenhuma automação com dados de email no período
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 text-muted-foreground font-medium">Automação</th>
                    <th className="text-right py-2 text-muted-foreground font-medium">Envios</th>
                    <th className="text-right py-2 text-muted-foreground font-medium">Abertura</th>
                    <th className="text-right py-2 text-muted-foreground font-medium">Cliques</th>
                    <th className="text-right py-2 text-muted-foreground font-medium">Conversões</th>
                  </tr>
                </thead>
                <tbody>
                  {automationMetrics.slice(0, 10).map((a) => (
                    <tr key={a.automationId} className="border-b border-border/50">
                      <td className="py-2.5 font-medium text-foreground">{a.automationName}</td>
                      <td className="text-right py-2.5 text-foreground">{a.sent}</td>
                      <td className="text-right py-2.5">
                        <Badge variant="secondary" className="text-xs">
                          {a.openRate.toFixed(1)}%
                        </Badge>
                      </td>
                      <td className="text-right py-2.5">
                        <Badge variant="secondary" className="text-xs">
                          {a.clickRate.toFixed(1)}%
                        </Badge>
                      </td>
                      <td className="text-right py-2.5 text-foreground">{a.conversions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ---- Automation Tab ----
function AutomationTab({
  automations,
  automationMetrics,
  getActionMetrics,
  getFunnelData,
}: {
  automations: { id: string; name: string }[];
  automationMetrics: ReturnType<typeof useEmailAnalytics>["automationMetrics"];
  getActionMetrics: ReturnType<typeof useEmailAnalytics>["getActionMetrics"];
  getFunnelData: ReturnType<typeof useEmailAnalytics>["getFunnelData"];
}) {
  const [selectedAutomation, setSelectedAutomation] = useState<string>("");

  const currentMetrics = automationMetrics.find((a) => a.automationId === selectedAutomation);
  const actionMetrics = selectedAutomation ? getActionMetrics(selectedAutomation) : [];
  const funnelData = selectedAutomation ? getFunnelData(selectedAutomation) : [];

  return (
    <div className="space-y-6">
      <Select value={selectedAutomation} onValueChange={setSelectedAutomation}>
        <SelectTrigger className="w-full sm:w-80">
          <SelectValue placeholder="Selecione uma automação..." />
        </SelectTrigger>
        <SelectContent>
          {automations.map((a) => (
            <SelectItem key={a.id} value={a.id}>
              {a.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {!selectedAutomation ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <p className="text-muted-foreground text-sm">
              Selecione uma automação para ver as métricas detalhadas
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Funnel */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Funil da Automação</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {funnelData.map((step, i) => {
                  const maxVal = funnelData[0]?.value || 1;
                  const pct = maxVal > 0 ? (step.value / maxVal) * 100 : 0;
                  return (
                    <div key={step.label} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-foreground font-medium">{step.label}</span>
                        <span className="text-muted-foreground">
                          {step.value} {i > 0 && funnelData[0].value > 0 && (
                            <span className="text-xs">
                              ({((step.value / funnelData[0].value) * 100).toFixed(1)}%)
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="h-8 bg-muted rounded-md overflow-hidden">
                        <div
                          className="h-full rounded-md transition-all duration-500"
                          style={{
                            width: `${Math.max(pct, 2)}%`,
                            backgroundColor: step.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Summary cards */}
          {currentMetrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-xs text-muted-foreground">Enviados</p>
                  <p className="text-2xl font-bold text-foreground">{currentMetrics.sent}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-xs text-muted-foreground">Taxa Abertura</p>
                  <p className="text-2xl font-bold text-foreground">{currentMetrics.openRate.toFixed(1)}%</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-xs text-muted-foreground">Taxa Clique</p>
                  <p className="text-2xl font-bold text-foreground">{currentMetrics.clickRate.toFixed(1)}%</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-xs text-muted-foreground">Conversões</p>
                  <p className="text-2xl font-bold text-foreground">{currentMetrics.conversions}</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Per-action table */}
          {actionMetrics.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Métricas por Email do Fluxo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 text-muted-foreground font-medium">Email</th>
                        <th className="text-right py-2 text-muted-foreground font-medium">Envios</th>
                        <th className="text-right py-2 text-muted-foreground font-medium">Aberturas</th>
                        <th className="text-right py-2 text-muted-foreground font-medium">% Abertura</th>
                        <th className="text-right py-2 text-muted-foreground font-medium">Cliques</th>
                        <th className="text-right py-2 text-muted-foreground font-medium">% Clique</th>
                        <th className="text-right py-2 text-muted-foreground font-medium">Conversões</th>
                      </tr>
                    </thead>
                    <tbody>
                      {actionMetrics.map((a, i) => (
                        <tr key={a.actionId} className="border-b border-border/50">
                          <td className="py-2.5 font-medium text-foreground">Email {i + 1}</td>
                          <td className="text-right py-2.5 text-foreground">{a.sent}</td>
                          <td className="text-right py-2.5 text-foreground">{a.opened}</td>
                          <td className="text-right py-2.5">
                            <Badge variant="secondary" className="text-xs">{a.openRate.toFixed(1)}%</Badge>
                          </td>
                          <td className="text-right py-2.5 text-foreground">{a.clicked}</td>
                          <td className="text-right py-2.5">
                            <Badge variant="secondary" className="text-xs">{a.clickRate.toFixed(1)}%</Badge>
                          </td>
                          <td className="text-right py-2.5 text-foreground">{a.conversions}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

// ---- User History Tab ----
function UserHistoryTab() {
  const [search, setSearch] = useState("");
  const { users, isLoading } = useEmailUserHistory(search);

  const eventTypeLabel: Record<string, string> = {
    EMAIL_SENT: "📨 Recebeu email",
    EMAIL_OPENED: "👁️ Abriu email",
    EMAIL_CLICKED: "🖱️ Clicou no link",
    EMAIL_BOUNCED: "⚠️ Bounce",
    EMAIL_UNSUBSCRIBED: "🚫 Cancelou inscrição",
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar usuário por nome..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {isLoading && (
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      )}

      {!isLoading && search.length >= 2 && users.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground text-sm">
            Nenhum usuário encontrado com interações de email
          </CardContent>
        </Card>
      )}

      {users.map((user) => (
        <Card key={user.userId}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              {user.displayName}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {user.events.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma interação registrada</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {user.events.slice(0, 50).map((event) => (
                  <div key={event.id} className="flex items-start gap-3 text-sm border-l-2 border-border pl-3 py-1">
                    <span className="shrink-0">
                      {eventTypeLabel[event.event_type] || event.event_type}
                    </span>
                    <span className="text-muted-foreground text-xs mt-0.5">
                      {format(new Date(event.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </span>
                    {event.metadata?.url && (
                      <span className="text-xs text-muted-foreground truncate max-w-48">
                        → {event.metadata.url}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {search.length < 2 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground text-sm">
            Digite pelo menos 2 caracteres para buscar um usuário
          </CardContent>
        </Card>
      )}
    </div>
  );
}
