import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  MessageCircle,
  Volume2,
  Heart,
  Brain,
  ShieldAlert,
  Network,
  BookOpen,
  Gauge,
  FileSpreadsheet,
  ClipboardCheck,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Decision, Assessment } from "@shared/schema";
import { PRINCIPLE_CATEGORIES } from "@shared/schema";

const CATEGORY_META = [
  { icon: Network, description: "Agent routing, handoffs, and coordination" },
  { icon: MessageCircle, description: "Turn-taking, response length, and interaction patterns" },
  { icon: Volume2, description: "Language style, personality, and brand consistency" },
  { icon: Heart, description: "Emotional recognition and appropriate responses" },
  { icon: Brain, description: "Context retention and session continuity" },
  { icon: ShieldAlert, description: "Error handling, retry, and human handoff" },
  { icon: BookOpen, description: "Answer accuracy, compliance, and business rules" },
  { icon: Gauge, description: "Latency, uptime, monitoring, and accuracy" },
] as const;

function slugify(category: string) {
  return category.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-");
}

function getStatusVariant(status: string): "secondary" | "default" | "outline" {
  if (status === "open") return "secondary";
  if (status === "in_discussion") return "default";
  return "outline";
}

function CategoryCard({
  category,
  index,
}: {
  category: string;
  index: number;
}) {
  const meta = CATEGORY_META[index];
  const Icon = meta.icon;
  const slug = slugify(category);

  const { data: response, isLoading } = useQuery<{ success: boolean; data: Decision[] }>({
    queryKey: ["/api/decisions", category],
    queryFn: async () => {
      const res = await fetch(`/api/decisions?category=${encodeURIComponent(category)}`);
      if (!res.ok) throw new Error("Failed to fetch decisions");
      return res.json();
    },
  });

  const decisions = response?.data ?? [];
  const totalCount = decisions.length;

  return (
    <Link href={`/principle/${slug}`} data-testid={`link-category-${slug}`}>
      <Card
        className="hover-elevate cursor-pointer h-full"
        data-testid={`card-category-${slug}`}
      >
        <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
          <Icon className="h-5 w-5 text-muted-foreground" data-testid={`icon-category-${slug}`} />
          <CardTitle className="text-sm font-semibold" data-testid={`title-category-${slug}`}>
            {category}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground" data-testid={`desc-category-${slug}`}>
            {meta.description}
          </p>
          {isLoading ? (
            <Skeleton className="h-4 w-24" />
          ) : totalCount === 0 ? (
            <p className="text-xs text-muted-foreground" data-testid={`text-no-decisions-${slug}`}>{category === "Domain Knowledge" ? "No alignment questions." : "Waiting for guideline from Content team"}</p>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  );
}

function RecentDecisions() {
  const { data: response, isLoading } = useQuery<{ success: boolean; data: Decision[] }>({
    queryKey: ["/api/decisions"],
  });

  const recentDecisions = (response?.data ?? [])
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="space-y-3" data-testid="skeleton-recent-decisions">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (!recentDecisions || recentDecisions.length === 0) {
    return (
      <p className="text-sm text-muted-foreground" data-testid="text-no-decisions">
        No decisions yet.
      </p>
    );
  }

  return (
    <div className="space-y-3" data-testid="list-recent-decisions">
      {recentDecisions.map((decision) => (
        <Card key={decision.id} data-testid={`card-decision-${decision.id}`}>
          <CardContent className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-medium leading-snug" data-testid={`text-decision-question-${decision.id}`}>
                {decision.question}
              </p>
              <p className="text-xs text-muted-foreground" data-testid={`text-decision-category-${decision.id}`}>
                {decision.category}
              </p>
            </div>
            <Badge
              variant={getStatusVariant(decision.status)}
              data-testid={`badge-decision-status-${decision.id}`}
            >
              {decision.status.replace("_", " ")}
            </Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function AssessmentSummary() {
  const { data: response, isLoading } = useQuery<{ success: boolean; data: Assessment[] }>({
    queryKey: ["/api/assessments"],
  });

  const assessments = response?.data ?? [];
  const recentAssessments = assessments.slice(0, 5);

  function formatStatus(status: string): string {
    if (status === "in_progress") return "In Progress";
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  function formatShortDate(dateStr: string | Date): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  return (
    <div className="space-y-4" data-testid="section-assessments-summary">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold" data-testid="text-assessments-summary-title">
          Agent Assessments
        </h2>
        <Link href="/assessments">
          <Button variant="outline" size="sm" data-testid="button-view-all-assessments">
            View All
            <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : recentAssessments.length === 0 ? (
        <Card>
          <CardContent className="flex items-center gap-4 py-6">
            <ClipboardCheck className="h-8 w-8 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">No assessments yet</p>
              <p className="text-xs text-muted-foreground">
                Create your first assessment to start tracking agent behavior reviews.
              </p>
            </div>
            <Link href="/assessments" className="ml-auto">
              <Button size="sm" data-testid="button-dashboard-create-assessment">Create Assessment</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {recentAssessments.map((a) => (
            <Link key={a.id} href={`/assessments/${a.id}`}>
              <Card className="hover-elevate cursor-pointer" data-testid={`card-dashboard-assessment-${a.id}`}>
                <CardContent className="flex items-center justify-between py-3 px-4">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">{a.agentName}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.reviewerName} · Updated {formatShortDate(a.lastUpdatedAt)}
                    </p>
                  </div>
                  <Badge
                    variant={
                      a.status === "in_progress" ? "default" : "outline"
                    }
                  >
                    {formatStatus(a.status)}
                  </Badge>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const handleExportUserData = () => {
    window.open("/api/export/all-user-data", "_blank");
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-8" data-testid="page-dashboard">
      <div className="flex items-start justify-between gap-4 flex-wrap" data-testid="section-hero">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-hero-title">Bryte UX Evaluation Framework</h1>
          <p className="text-sm text-muted-foreground max-w-2xl" data-testid="text-hero-subtitle">
            Cross-functional evaluation criteria for Bryte, an HCM AI agent that answers employee
            questions about pay, benefits, PTO, and policies.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleExportUserData}
          data-testid="button-export-user-data"
        >
          <FileSpreadsheet className="w-4 h-4 mr-2" />
          Backup Data
        </Button>
      </div>
      <div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        data-testid="grid-categories"
      >
        {PRINCIPLE_CATEGORIES.map((category, index) => (
          <CategoryCard key={category} category={category} index={index} />
        ))}
      </div>
      <AssessmentSummary />

      <div className="space-y-4" data-testid="section-recent-decisions">
        <h2 className="text-lg font-semibold" data-testid="text-recent-decisions-title">
          Recent Decisions
        </h2>
        <RecentDecisions />
      </div>
    </div>
  );
}
