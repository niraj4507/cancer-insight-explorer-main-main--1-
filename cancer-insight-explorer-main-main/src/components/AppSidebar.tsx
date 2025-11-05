import { Home, Database, BarChart3, Network, Table2, Brain } from "lucide-react";
import { NavLink } from "react-router-dom";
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

const menuItems = [
  { title: "Dashboard", url: "/", icon: Home },
  { title: "Patient Record preparation", url: "/preprocessing", icon: Database },
  { title: "Patient data insights", url: "/visualization", icon: BarChart3 },
  { title: "Grouping Patients", url: "/clustering", icon: Network },
  { title: "Patient data summarize", url: "/olap", icon: Table2 },
  { title: "Cancer Risk Prediction", url: "/prediction", icon: Brain },
];

export function AppSidebar() {
  const { open } = useSidebar();

  return (
    <Sidebar className="border-r-0">
      <SidebarContent className="bg-sidebar">
        <div className="px-6 py-6">
          <h2 className="text-xl font-bold text-sidebar-foreground flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              🧬
            </div>
            {open && <span>Cancer Analytics</span>}
          </h2>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/70 px-6">
            {open && "Navigation"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    className="hover:bg-sidebar-accent transition-colors"
                  >
                    <NavLink
                      to={item.url}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-6 py-3 text-sidebar-foreground ${
                          isActive ? "bg-white/10 font-semibold" : ""
                        }`
                      }
                    >
                      <item.icon className="h-5 w-5" />
                      {open && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto px-6 py-6 border-t border-sidebar-border">
          <p className="text-xs text-sidebar-foreground/60">
            {open && "Built for Medical Research"}
          </p>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
