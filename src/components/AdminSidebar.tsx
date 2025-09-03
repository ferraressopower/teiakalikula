import { 
  Users, Shield, Settings, BarChart3, MessageSquare, 
  Trophy, Bell, Eye, Home
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

interface AdminSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const sidebarItems = [
  { id: "overview", title: "Visão Geral", icon: Home },
  { id: "users", title: "Usuários", icon: Users },
  { id: "groups", title: "Espaços", icon: MessageSquare },
  { id: "posts", title: "Postagens", icon: BarChart3 },
  { id: "gamification", title: "Gamificação", icon: Trophy },
  { id: "settings", title: "Configurações", icon: Settings },
  { id: "notifications", title: "Notificações", icon: Bell },
];

export function AdminSidebar({ activeSection, onSectionChange }: AdminSidebarProps) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    <Sidebar className={collapsed ? "w-14" : "w-64"} collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sm font-medium text-muted-foreground">
            {!collapsed && "Administração"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sidebarItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => onSectionChange(item.id)}
                    className={`${
                      activeSection === item.id 
                        ? "bg-primary text-primary-foreground" 
                        : "hover:bg-muted/50"
                    } cursor-pointer`}
                  >
                    <item.icon className="h-4 w-4" />
                    {!collapsed && <span>{item.title}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}