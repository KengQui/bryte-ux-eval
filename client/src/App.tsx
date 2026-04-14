import { useState } from "react";
import { Switch, Route, useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Chatbot } from "@/components/chatbot";
import { Button } from "@/components/ui/button";
import { MessageSquare, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import Dashboard from "@/pages/dashboard";
import PrinciplePage from "@/pages/principle";
import Home from "@/pages/home";
import ReviewConversation from "@/pages/review-conversation";
import References from "@/pages/references";
import ActivityPage from "@/pages/activity";
import AssessmentsPage from "@/pages/assessments";
import AssessmentDetailPage from "@/pages/assessment-detail";
import ScorecardsPage from "@/pages/scorecards";
import ScorecardDetailPage from "@/pages/scorecard-detail";
import NotFound from "@/pages/not-found";
import type { ChatMessage, ExcelData } from "@shared/schema";

function AppLayout() {
  const [chatOpen, setChatOpen] = useState(false);
  const { toast } = useToast();

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  const { data: frameworkData } = useQuery<ExcelData | null>({
    queryKey: ["/api/framework"],
    retry: false,
    refetchOnWindowFocus: false,
  });

  const { data: chatHistoryResponse, isLoading: isLoadingChat } = useQuery<{ success: boolean; data: ChatMessage[] }>({
    queryKey: ["/api/chat/history"],
    retry: false,
    refetchOnWindowFocus: false,
  });

  const messages = chatHistoryResponse?.data || [];

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat", {
        message,
        context: frameworkData,
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/history"] });
    },
    onError: (error) => {
      toast({
        title: "Chat Error",
        description: error instanceof Error ? error.message : "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (message: string) => {
    chatMutation.mutate(message);
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="sticky top-0 z-50 flex items-center justify-between gap-2 px-3 py-2 border-b bg-card backdrop-blur supports-[backdrop-filter]:bg-card/95">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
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
          </header>
          <div className="relative flex-1 overflow-hidden">
            <main className="h-full overflow-y-auto">
              <Switch>
                <Route path="/">
                  <Dashboard />
                </Route>
                <Route path="/principle/:slug">
                  {(params) => <PrinciplePage />}
                </Route>
                <Route path="/framework">
                  <Home />
                </Route>
                <Route path="/review">
                  <ReviewConversation />
                </Route>
                <Route path="/references">
                  <References />
                </Route>
                <Route path="/scorecards">
                  <ScorecardsPage />
                </Route>
                <Route path="/scorecards/:id">
                  <ScorecardDetailPage />
                </Route>
                <Route path="/assessments">
                  <AssessmentsPage />
                </Route>
                <Route path="/assessments/:id">
                  <AssessmentDetailPage />
                </Route>
                <Route path="/activity/:topicId">
                  <ActivityPage />
                </Route>
                <Route component={NotFound} />
              </Switch>
            </main>
            {chatOpen && (
              <div
                className="absolute top-0 right-0 h-full z-40 w-[400px] animate-in slide-in-from-right duration-200"
                data-testid="panel-chat"
              >
                <div className="h-full bg-background border-l flex flex-col w-[400px] shadow-lg">
                  <div className="px-4 py-3 border-b flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold" data-testid="text-chat-title">AI Assistant</h2>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setChatOpen(false)}
                      data-testid="button-close-chat"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <Chatbot
                      messages={messages}
                      onSendMessage={handleSendMessage}
                      isLoading={chatMutation.isPending || isLoadingChat}
                      hasFrameworkData={!!frameworkData}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <AppLayout />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
