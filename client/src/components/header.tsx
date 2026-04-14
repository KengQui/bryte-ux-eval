import { FileSpreadsheet, MessageSquare, Menu, FileText, Video } from "lucide-react";
import { Link, useLocation } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
}

export function Header({ chatOpen, setChatOpen }: HeaderProps) {
  const [location] = useLocation();

  const getTitle = () => {
    if (location === "/") return "Agent Eval Framework";
    if (location === "/review") return "Review AI Conversation";
    if (location === "/agent-specs") return "Agent Specifications";
    return "Agent Eval Framework";
  };

  const getIcon = () => {
    if (location === "/review") return Video;
    if (location === "/agent-specs") return FileText;
    return FileSpreadsheet;
  };

  const Icon = getIcon();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card backdrop-blur supports-[backdrop-filter]:bg-card/95">
      <div className="flex h-14 items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-2 flex-wrap">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <Link href="/" data-testid="link-agent-eval">
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Agent Eval Framework
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/review" data-testid="link-review-conversation">
                  <Video className="h-4 w-4 mr-2" />
                  Review AI Conversation
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/agent-specs" data-testid="link-agent-specs">
                  <FileText className="h-4 w-4 mr-2" />
                  Agent Specifications
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Icon className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-semibold tracking-tight">{getTitle()}</h1>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant={chatOpen ? "default" : "ghost"}
            size="icon"
            onClick={() => setChatOpen(!chatOpen)}
            data-testid="button-open-chat"
          >
            <MessageSquare className="h-5 w-5" />
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
