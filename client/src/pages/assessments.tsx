import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import {
  ClipboardCheck,
  Plus,
  X,
  Search,
  ArrowUpDown,
  Loader2,
  SlidersHorizontal,
  Check,
  ChevronDown,
  Trash2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Assessment } from "@shared/schema";
import { ASSESSMENT_STATUSES } from "@shared/schema";
import { scorecards } from "@/data/scorecards";

const AGENT_NAMES = [
  "I-9 Agent",
  "RdyCourseAssistant",
  "Holiday Agent",
  "Leave Agent",
  "Time Off Calendar Agent",
  "Time Off Request Agent",
  "Schedule Agent",
  "Timesheet Agent",
  "Clock Agent",
  "RdyWFMTimeSheetChangeRequestAgent",
  "Accruals Agent",
  "RdyMyPayInfo",
  "RdyEmployeeSetupDirectDeposit",
  "Integrations Agent",
];

const createAssessmentSchema = z.object({
  agentName: z.string().min(1, "Select at least one agent"),
  scorecardIds: z.array(z.number()).min(1, "Select at least one scorecard"),
  reviewerName: z.string().min(1, "Reviewer name is required"),
});

type CreateAssessmentForm = z.infer<typeof createAssessmentSchema>;

function getStatusBadgeVariant(status: string): "default" | "outline" {
  if (status === "in_progress") return "default";
  return "outline";
}

function formatStatus(status: string): string {
  if (status === "in_progress") return "In Progress";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatDate(dateStr: string | Date): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

type SortField = "lastUpdatedAt" | "createdAt" | "agentName" | "status";

function AssessmentsSection() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedReviewers, setSelectedReviewers] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>("lastUpdatedAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const { data: response, isLoading } = useQuery<{ success: boolean; data: Assessment[] }>({
    queryKey: ["/api/assessments"],
  });

  const assessments = response?.data ?? [];

  const uniqueReviewers = useMemo(() => {
    const names = new Set(assessments.map((a) => a.reviewerName));
    return Array.from(names).sort();
  }, [assessments]);

  const filtered = useMemo(() => {
    let result = assessments;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (a) =>
          a.agentName.toLowerCase().includes(q) ||
          a.reviewerName.toLowerCase().includes(q)
      );
    }

    if (selectedStatuses.length > 0) {
      result = result.filter((a) => selectedStatuses.includes(a.status));
    }

    if (selectedReviewers.length > 0) {
      result = result.filter((a) => selectedReviewers.includes(a.reviewerName));
    }

    result = [...result].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "lastUpdatedAt":
          cmp = new Date(a.lastUpdatedAt).getTime() - new Date(b.lastUpdatedAt).getTime();
          break;
        case "createdAt":
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case "agentName":
          cmp = a.agentName.localeCompare(b.agentName);
          break;
        case "status":
          cmp = a.status.localeCompare(b.status);
          break;
      }
      return sortDir === "desc" ? -cmp : cmp;
    });

    return result;
  }, [assessments, searchQuery, selectedStatuses, selectedReviewers, sortField, sortDir]);

  const hasActiveFilters = searchQuery || selectedStatuses.length > 0 || selectedReviewers.length > 0;


  const clearFilters = () => {
    setSearchQuery("");
    setSelectedStatuses([]);
    setSelectedReviewers([]);
  };

  const [, setLocation] = useLocation();

  const form = useForm<CreateAssessmentForm>({
    resolver: zodResolver(createAssessmentSchema),
    defaultValues: {
      agentName: "",
      scorecardIds: [],
      reviewerName: "",
    },
  });

  const selectedScorecardIds = form.watch("scorecardIds");

  const toggleScorecard = (id: number) => {
    const current = form.getValues("scorecardIds");
    if (current.includes(id)) {
      form.setValue("scorecardIds", current.filter((x) => x !== id), { shouldValidate: true });
    } else {
      form.setValue("scorecardIds", [...current, id], { shouldValidate: true });
    }
  };

  const selectedAgents = form.watch("agentName") ? form.watch("agentName").split(", ").filter(Boolean) : [];

  const toggleAgent = (name: string) => {
    const current = selectedAgents;
    let updated: string[];
    if (current.includes(name)) {
      updated = current.filter((x) => x !== name);
    } else {
      updated = [...current, name];
    }
    form.setValue("agentName", updated.join(", "), { shouldValidate: true });
  };

  const createMutation = useMutation({
    mutationFn: async (data: CreateAssessmentForm) => {
      const res = await apiRequest("POST", "/api/assessments", {
        ...data,
        status: "in_progress",
        createdBy: data.reviewerName,
        lastUpdatedBy: data.reviewerName,
      });
      return res.json();
    },
    onSuccess: (result: { success: boolean; data: Assessment }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/assessments"] });
      setDialogOpen(false);
      form.reset();
      toast({ title: "Assessment created" });
      if (result?.data?.id) {
        setLocation(`/assessments/${result.data.id}`);
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create assessment",
        variant: "destructive",
      });
    },
  });

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/assessments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assessments"] });
      toast({ title: "Assessment deleted" });
      setDeleteTarget(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete assessment",
        variant: "destructive",
      });
      setDeleteTarget(null);
    },
  });

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="section-assessments-loading">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-assessment">
              <Plus className="h-4 w-4 mr-2" />
              New Assessment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[75vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Assessment</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="reviewerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reviewer Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Your name" data-testid="input-reviewer-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="agentName"
                  render={() => (
                    <FormItem>
                      <FormLabel>Select agents to assess</FormLabel>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" className="w-full justify-between font-normal" data-testid="dropdown-agent-name">
                            <span className="truncate text-left">
                              {selectedAgents.length > 0
                                ? `${selectedAgents.length} agent${selectedAgents.length > 1 ? "s" : ""} selected`
                                : "Select agents..."}
                            </span>
                            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-[var(--radix-dropdown-menu-trigger-width)] max-h-[200px] overflow-y-auto">
                          {AGENT_NAMES.map((name) => (
                            <DropdownMenuCheckboxItem
                              key={name}
                              checked={selectedAgents.includes(name)}
                              onCheckedChange={() => toggleAgent(name)}
                              onSelect={(e) => e.preventDefault()}
                              data-testid={`agent-option-${name}`}
                            >
                              {name}
                            </DropdownMenuCheckboxItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="scorecardIds"
                  render={() => (
                    <FormItem>
                      <FormLabel>Select scorecards to assess</FormLabel>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" className="w-full justify-between font-normal" data-testid="dropdown-scorecards">
                            <span className="truncate text-left">
                              {selectedScorecardIds.length > 0
                                ? `${selectedScorecardIds.length} scorecard${selectedScorecardIds.length > 1 ? "s" : ""} selected`
                                : "Select scorecards..."}
                            </span>
                            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-[var(--radix-dropdown-menu-trigger-width)] max-h-[200px] overflow-y-auto">
                          {scorecards.map((sc) => (
                            <DropdownMenuCheckboxItem
                              key={sc.id}
                              checked={selectedScorecardIds.includes(sc.id)}
                              onCheckedChange={() => toggleScorecard(sc.id)}
                              onSelect={(e) => e.preventDefault()}
                              data-testid={`scorecard-option-${sc.id}`}
                            >
                              {sc.conversationType}
                            </DropdownMenuCheckboxItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-submit-assessment">
                  {createMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creating...</>
                  ) : (
                    "Create Assessment"
                  )}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {hasActiveFilters && (
        <p className="text-xs text-muted-foreground" data-testid="text-filter-context">
          Showing results for: {[
            searchQuery && `"${searchQuery}"`,
            selectedStatuses.length > 0 && selectedStatuses.map(formatStatus).join(", "),
            selectedReviewers.length > 0 && selectedReviewers.join(", "),
          ].filter(Boolean).join(" · ")}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3" data-testid="section-filters">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search agent or reviewer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-assessments"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" data-testid="button-filter-status">
              Status {selectedStatuses.length > 0 && `(${selectedStatuses.length})`}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {ASSESSMENT_STATUSES.map((s) => (
              <DropdownMenuCheckboxItem
                key={s}
                checked={selectedStatuses.includes(s)}
                onCheckedChange={(checked) => {
                  setSelectedStatuses((prev) =>
                    checked ? [...prev, s] : prev.filter((x) => x !== s)
                  );
                }}
              >
                {formatStatus(s)}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" data-testid="button-filter-reviewer">
              Reviewer {selectedReviewers.length > 0 && `(${selectedReviewers.length})`}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {uniqueReviewers.map((r) => (
              <DropdownMenuCheckboxItem
                key={r}
                checked={selectedReviewers.includes(r)}
                onCheckedChange={(checked) => {
                  setSelectedReviewers((prev) =>
                    checked ? [...prev, r] : prev.filter((x) => x !== r)
                  );
                }}
              >
                {r}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" data-testid="button-sort">
              <ArrowUpDown className="h-3.5 w-3.5 mr-1.5" />
              Sort
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {([
              ["lastUpdatedAt", "Last Updated"],
              ["createdAt", "Created Date"],
              ["agentName", "Agent Name"],
              ["status", "Status"],
            ] as [SortField, string][]).map(([field, label]) => (
              <DropdownMenuCheckboxItem
                key={field}
                checked={sortField === field}
                onCheckedChange={() => toggleSort(field)}
              >
                {label} {sortField === field && (sortDir === "desc" ? "↓" : "↑")}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
            <X className="h-3.5 w-3.5 mr-1" />
            Clear Filters
          </Button>
        )}
      </div>

      {assessments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="section-empty-state">
          <ClipboardCheck className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-1">No assessments yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Create your first assessment to start reviewing agent behavior.
          </p>
          <Button onClick={() => setDialogOpen(true)} data-testid="button-create-first">
            <Plus className="h-4 w-4 mr-2" />
            Create First Assessment
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="section-no-results">
          <SlidersHorizontal className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-1">No matching assessments</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Try adjusting your filters to find what you're looking for.
          </p>
          <Button variant="outline" onClick={clearFilters} data-testid="button-clear-filters-empty">
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="grid-assessment-cards">
          {filtered.map((assessment) => {
            const ids = (assessment.scorecardIds as number[]) || [];
            const scorecardNames = ids
              .map((id) => scorecards.find((s) => s.id === id))
              .filter(Boolean)
              .map((s) => s!.conversationType);

            return (
              <Link key={assessment.id} href={`/assessments/${assessment.id}`} data-testid={`link-assessment-${assessment.id}`}>
                <Card className="hover-elevate cursor-pointer h-full relative group" data-testid={`card-assessment-${assessment.id}`}>
                  <button
                    className="absolute top-3 right-3 p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors z-10 opacity-0 group-hover:opacity-100"
                    data-testid={`button-delete-${assessment.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDeleteTarget(assessment.id);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <CardContent className="pt-4 pb-4 px-4">
                    <div className="pr-6">
                      <h3 className="text-sm font-semibold leading-snug" data-testid={`text-agent-name-${assessment.id}`}>
                        {assessment.agentName}
                      </h3>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {scorecardNames.length > 0 ? scorecardNames.map((name, idx) => (
                          <Badge
                            key={idx}
                            variant="secondary"
                            data-testid={`badge-scorecard-${assessment.id}-${idx}`}
                          >
                            {name}
                          </Badge>
                        )) : (
                          <Badge variant="outline" data-testid={`badge-scorecard-${assessment.id}-none`}>
                            No scorecard
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="space-y-1.5 text-xs text-muted-foreground mt-6">
                      <div className="flex justify-between">
                        <span>Reviewer</span>
                        <span className="font-medium text-foreground" data-testid={`text-reviewer-${assessment.id}`}>{assessment.reviewerName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Updated</span>
                        <span className="font-medium text-foreground" data-testid={`text-updated-${assessment.id}`}>{formatDate(assessment.lastUpdatedAt)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Status</span>
                        <span className="font-medium text-foreground" data-testid={`text-status-${assessment.id}`}>{formatStatus(assessment.status)}</span>
                      </div>
                      {assessment.lastUpdatedBy !== assessment.createdBy && (
                        <div className="flex justify-between">
                          <span>Updated By</span>
                          <span className="font-medium text-foreground" data-testid={`text-updated-by-${assessment.id}`}>{assessment.lastUpdatedBy}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent data-testid="dialog-delete-assessment">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Assessment</AlertDialogTitle>
            <AlertDialogDescription>
              This action is irreversible. The assessment and all its evaluation data will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
              onClick={() => {
                if (deleteTarget) deleteMutation.mutate(deleteTarget);
              }}
            >
              {deleteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function AssessmentsPage() {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6" data-testid="page-assessments">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-assessments-title">Assessments</h1>
        <p className="text-sm text-muted-foreground">
          Create and manage structured agent behavior reviews
        </p>
      </div>

      <AssessmentsSection />
    </div>
  );
}
