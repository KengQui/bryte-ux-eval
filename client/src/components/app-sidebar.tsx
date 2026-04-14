import {
  LayoutDashboard,
  MessageCircle,
  Volume2,
  Heart,
  Brain,
  ShieldAlert,
  Network,
  Gauge,
  BookOpen,
  FileSpreadsheet,
  Video,
  Library,
  ClipboardCheck,
  FileText,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import logoPath from "@assets/logo_bw3.png";

const principleItems = [
  { title: "Orchestrator", slug: "orchestrator", icon: Network },
  { title: "Conversation Flow", slug: "conversation-flow", icon: MessageCircle },
  { title: "Tone & Voice", slug: "tone-voice", icon: Volume2 },
  { title: "Empathy", slug: "empathy", icon: Heart },
  { title: "Conversation Memory", slug: "conversation-memory", icon: Brain },
  { title: "Recovery & Escalation", slug: "recovery-escalation", icon: ShieldAlert },
  { title: "Domain Knowledge", slug: "domain-knowledge", icon: BookOpen },
  { title: "Performance & Reliability", slug: "performance-reliability", icon: Gauge },
];

const toolItems = [
  { title: "Full Framework", url: "/framework", icon: FileSpreadsheet },
  { title: "Review Conversation", url: "/review", icon: Video },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/" data-testid="link-sidebar-logo">
          <div className="flex items-center gap-2">
            <img
              src={logoPath}
              alt="Bryte"
              className="object-contain" style={{ width: 64, height: 64 }}
              data-testid="img-sidebar-logo"
            />
            <div>
              <div className="text-sm font-semibold" data-testid="text-sidebar-title">Bryte UX Eval</div>
              <div className="text-xs text-muted-foreground">Framework</div>
            </div>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/"}
                >
                  <Link href="/" data-testid="link-nav-dashboard">
                    <LayoutDashboard />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Agent Assessment</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/scorecards" || location.startsWith("/scorecards/")}
                >
                  <Link href="/scorecards" data-testid="link-nav-scorecards">
                    <FileText />
                    <span>Scorecards</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/assessments" || location.startsWith("/assessments/")}
                >
                  <Link href="/assessments" data-testid="link-nav-assessments">
                    <ClipboardCheck />
                    <span>Assessments</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Principles</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {principleItems.map((item) => {
                const url = `/principle/${item.slug}`;
                return (
                  <SidebarMenuItem key={item.slug}>
                    <SidebarMenuButton
                      asChild
                      isActive={location === url}
                    >
                      <Link href={url} data-testid={`link-nav-${item.slug}`}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {toolItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                  >
                    <Link href={item.url} data-testid={`link-nav-${item.url.replace(/\//g, '') || 'home'}`}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>References</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/references"}
                >
                  <Link href="/references" data-testid="link-nav-references">
                    <Library />
                    <span>Source Materials</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
