import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import {
  ArrowLeft,
  Trash2,
  ChevronDown,
  ChevronRight,
  MessageSquarePlus,
  BookMarked,
  X,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { UserNameDialog } from "@/components/activity/user-name-dialog";
import { ExamplePanel, type SelectedCriterion } from "@/components/example-panel";
import type { Assessment, AssessmentScorecardEvaluation, ScorecardEvaluationState } from "@shared/schema";
import { scorecards, type ScorecardCriterion } from "@/data/scorecards";

const STORAGE_KEY = "discussion-user";

function formatDate(dateStr: string | Date): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const EVAL_OPTIONS: { value: ScorecardEvaluationState; label: string; color: string; activeColor: string }[] = [
  { value: "yes", label: "Yes", color: "text-muted-foreground/60 hover:text-green-600 hover:bg-green-50 dark:hover:text-green-400 dark:hover:bg-green-950/30", activeColor: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300 shadow-sm" },
  { value: "no", label: "No", color: "text-muted-foreground/60 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/30", activeColor: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 shadow-sm" },
  { value: "partial", label: "Partial", color: "text-muted-foreground/60 hover:text-amber-600 hover:bg-amber-50 dark:hover:text-amber-400 dark:hover:bg-amber-950/30", activeColor: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300 shadow-sm" },
];

export default function AssessmentDetailPage() {
  const [, params] = useRoute("/assessments/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const assessmentId = params?.id;

  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEY) || "";
  });
  const [nameDialogOpen, setNameDialogOpen] = useState(false);
  const pendingActionRef = useRef<(() => void) | null>(null);
  const userNameRef = useRef(userName);
  userNameRef.current = userName;

  const [expandedScorecards, setExpandedScorecards] = useState<Set<string>>(new Set());
  const [noteOpenFor, setNoteOpenFor] = useState<string | null>(null);
  const [noteText, setNoteText] = useState<string>("");
  const [selectedCriterion, setSelectedCriterion] = useState<SelectedCriterion | null>(null);
  const [selectedCriterionKey, setSelectedCriterionKey] = useState<string | null>(null);

  const ensureName = useCallback(
    (action: () => void) => {
      if (userNameRef.current) {
        action();
      } else {
        pendingActionRef.current = action;
        setNameDialogOpen(true);
      }
    },
    []
  );

  const handleNameSubmit = (name: string) => {
    localStorage.setItem(STORAGE_KEY, name);
    setUserName(name);
    userNameRef.current = name;
    setNameDialogOpen(false);
    if (pendingActionRef.current) {
      pendingActionRef.current();
      pendingActionRef.current = null;
    }
  };

  const { data: assessmentRes, isLoading: loadingAssessment } = useQuery<{
    success: boolean;
    data: Assessment;
  }>({
    queryKey: ["/api/assessments", assessmentId],
    queryFn: async () => {
      const res = await fetch(`/api/assessments/${assessmentId}`);
      if (!res.ok) throw new Error("Failed to fetch assessment");
      return res.json();
    },
    enabled: !!assessmentId,
  });

  const { data: evalsRes, isLoading: loadingEvals } = useQuery<{
    success: boolean;
    data: AssessmentScorecardEvaluation[];
  }>({
    queryKey: ["/api/assessments", assessmentId, "scorecard-evaluations"],
    queryFn: async () => {
      const res = await fetch(`/api/assessments/${assessmentId}/scorecard-evaluations`);
      if (!res.ok) throw new Error("Failed to fetch evaluations");
      return res.json();
    },
    enabled: !!assessmentId,
  });

  const assessment = assessmentRes?.data;
  const evaluations = evalsRes?.data ?? [];

  const evalMap = useMemo(() => {
    const map = new Map<string, AssessmentScorecardEvaluation>();
    for (const e of evaluations) {
      map.set(`${e.agentName}-${e.scorecardId}-${e.criterionIndex}`, e);
    }
    return map;
  }, [evaluations]);

  const agentNames = useMemo(() => {
    if (!assessment) return [];
    return (assessment.agentName || "").split(",").map((n: string) => n.trim()).filter(Boolean);
  }, [assessment]);

  const selectedScorecards = useMemo(() => {
    if (!assessment) return [];
    const ids = (assessment.scorecardIds as number[]) || [];
    return ids
      .map((id) => scorecards.find((s) => s.id === id))
      .filter(Boolean) as typeof scorecards;
  }, [assessment]);

  useEffect(() => {
    if (selectedScorecards.length > 0 && agentNames.length > 0) {
      const keys = new Set<string>();
      for (const agent of agentNames) {
        for (const sc of selectedScorecards) {
          keys.add(`${agent}-${sc.id}`);
        }
        if (selectedScorecards.length >= 2) {
          keys.add(`${agent}-common`);
        }
      }
      setExpandedScorecards(keys);
    }
  }, [selectedScorecards, agentNames]);

  const overallStats = useMemo(() => {
    let total = 0;
    let reviewed = 0;
    let yes = 0;
    let no = 0;
    let partial = 0;
    for (const agent of agentNames) {
      for (const sc of selectedScorecards) {
        total += sc.criteria.length;
        for (let i = 0; i < sc.criteria.length; i++) {
          const ev = evalMap.get(`${agent}-${sc.id}-${i}`);
          if (ev && ev.evaluation !== "not_reviewed") {
            reviewed++;
            if (ev.evaluation === "yes") yes++;
            if (ev.evaluation === "no") no++;
            if (ev.evaluation === "partial") partial++;
          }
        }
      }
    }
    return { total, reviewed, yes, no, partial };
  }, [agentNames, selectedScorecards, evalMap]);

  const toggleScorecardExpansion = (key: string) => {
    setExpandedScorecards((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const upsertEvalMutation = useMutation({
    mutationFn: async (params: { agentName: string; scorecardId: number; criterionIndex: number; evaluation: ScorecardEvaluationState; note: string }) => {
      return apiRequest("PUT", `/api/assessments/${assessmentId}/scorecard-evaluations`, params);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assessments", assessmentId, "scorecard-evaluations"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", `/api/assessments/${assessmentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assessments"] });
      setLocation("/assessments");
      toast({ title: "Assessment deleted" });
    },
  });

  const handleEvalChange = (agentName: string, scorecardId: number, criterionIndex: number, newEval: ScorecardEvaluationState) => {
    const key = `${agentName}-${scorecardId}-${criterionIndex}`;
    const existing = evalMap.get(key);
    const currentEval = existing?.evaluation || "not_reviewed";
    const finalEval = currentEval === newEval ? "not_reviewed" : newEval;
    const note = existing?.note || "";
    ensureName(() => upsertEvalMutation.mutate({ agentName, scorecardId, criterionIndex, evaluation: finalEval as ScorecardEvaluationState, note }));
  };

  const handleNoteSave = (agentName: string, scorecardId: number, criterionIndex: number) => {
    const key = `${agentName}-${scorecardId}-${criterionIndex}`;
    const existing = evalMap.get(key);
    const evaluation = (existing?.evaluation || "not_reviewed") as ScorecardEvaluationState;
    ensureName(() => upsertEvalMutation.mutate({ agentName, scorecardId, criterionIndex, evaluation, note: noteText }));
    setNoteOpenFor(null);
    setNoteText("");
  };

  const openNoteFor = (agentName: string, scorecardId: number, criterionIndex: number) => {
    const key = `${agentName}-${scorecardId}-${criterionIndex}`;
    const existing = evalMap.get(key);
    setNoteText(existing?.note || "");
    setNoteOpenFor(key);
  };

  if (loadingAssessment || loadingEvals) {
    return (
      <div className="flex-1 overflow-y-auto p-6 space-y-6" data-testid="page-assessment-detail-loading">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="flex-1 overflow-y-auto p-6" data-testid="page-assessment-not-found">
        <p className="text-muted-foreground">Assessment not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => setLocation("/assessments")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Assessments
        </Button>
      </div>
    );
  }

  const hasPanelOpen = selectedCriterion !== null;

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden" data-testid="page-assessment-detail">
      <div
        className="flex-1 overflow-y-auto p-6 space-y-6 min-w-0 transition-[margin] duration-200"
        style={hasPanelOpen ? { marginRight: "400px" } : undefined}
      >
        <div className="flex items-center gap-3 flex-wrap">
          <Button variant="ghost" size="sm" onClick={() => setLocation("/assessments")} data-testid="button-back">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
        </div>

        <div data-testid="card-assessment-header">
          <div className="pt-5 pb-5 space-y-4">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="space-y-1">
                <h1 className="text-xl font-bold" data-testid="text-detail-agent-name">{assessment.agentName}</h1>
              </div>
              <div className="flex items-center gap-2">
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-muted-foreground">
              <div>
                <span className="block">Created</span>
                <span className="font-medium text-foreground" data-testid="text-detail-created-at">{formatDate(assessment.createdAt)}</span>
              </div>
              <div>
                <span className="block">Last Updated</span>
                <span className="font-medium text-foreground" data-testid="text-detail-updated-at">{formatDate(assessment.lastUpdatedAt)}</span>
              </div>
            </div>
          </div>
        </div>

        <UserNameDialog
          open={nameDialogOpen}
          onSubmit={handleNameSubmit}
          title="Identify Yourself"
          description="Enter your full name so your assessment changes are tracked."
          buttonText="Continue"
        />

        <div className="space-y-8" data-testid="section-scorecard-evaluations">
          {agentNames.map((agent) => {
            const hasMultipleScorecards = selectedScorecards.length >= 2;
            const firstScorecard = selectedScorecards[0];
            const commonCriteriaFromFirst = firstScorecard
              ? firstScorecard.criteria.filter((c) => c.category === "Applies to All")
              : [];
            const commonExpansionKey = `${agent}-common`;
            const isCommonExpanded = expandedScorecards.has(commonExpansionKey);

            return (
              <div key={agent} className="space-y-3" data-testid={`section-agent-${agent}`}>
                {agentNames.length > 1 && (
                  <h2 className="text-lg font-bold border-b pb-2" data-testid={`text-agent-heading-${agent}`}>{agent}</h2>
                )}
                {selectedScorecards.map((sc) => {
                  const expansionKey = `${agent}-${sc.id}`;
                  const isExpanded = expandedScorecards.has(expansionKey);
                  const specificCriteria = sc.criteria.filter((c) => c.category === "Scorecard-Specific");
                  const commonCriteria = sc.criteria.filter((c) => c.category === "Applies to All");
                  const showCommonInline = !hasMultipleScorecards;
                  const displayCriteriaCount = hasMultipleScorecards ? specificCriteria.length : sc.criteria.length;

                  if (!hasMultipleScorecards) {
                    return (
                      <Card key={expansionKey} data-testid={`card-scorecard-${agent}-${sc.id}`}>
                        <CardContent className="pt-0 pb-0 px-0">
                          <div className="flex items-center gap-3 px-5 py-4">
                            <div className="flex-1 min-w-0">
                              <span className="font-semibold text-sm">{sc.conversationType}</span>
                            </div>
                            <ScorecardProgressBadge agentName={agent} scorecardId={sc.id} criteria={sc.criteria} allCriteria={sc.criteria} evalMap={evalMap} />
                          </div>
                          <div className="px-5 pb-5 space-y-6">
                            <CriteriaTable
                              title=""
                              criteria={sc.criteria}
                              agentName={agent}
                              scorecardId={sc.id}
                              allCriteria={sc.criteria}
                              evalMap={evalMap}
                              noteOpenFor={noteOpenFor}
                              noteText={noteText}
                              onEvalChange={handleEvalChange}
                              onOpenNote={openNoteFor}
                              onNoteTextChange={setNoteText}
                              onNoteSave={handleNoteSave}
                              onNoteCancel={() => { setNoteOpenFor(null); setNoteText(""); }}
                              selectedCriterionKey={selectedCriterionKey}
                              onSelectCriterion={(c, key) => { setSelectedCriterion(c); setSelectedCriterionKey(key); }}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    );
                  }

                  return (
                    <Card key={expansionKey} data-testid={`card-scorecard-${agent}-${sc.id}`}>
                      <CardContent className="pt-0 pb-0 px-0">
                        <button
                          className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-muted/30 transition-colors"
                          onClick={() => toggleScorecardExpansion(expansionKey)}
                          data-testid={`button-toggle-scorecard-${agent}-${sc.id}`}
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <span className="font-semibold text-sm">{sc.conversationType}</span>

                          </div>
                          <ScorecardProgressBadge agentName={agent} scorecardId={sc.id} criteria={specificCriteria} allCriteria={sc.criteria} evalMap={evalMap} />
                        </button>

                        {isExpanded && (
                          <div className="px-5 pb-5 space-y-6">
                            {specificCriteria.length > 0 && (
                              <CriteriaTable
                                title="Scorecard-Specific Criteria"
                                criteria={specificCriteria}
                                agentName={agent}
                                scorecardId={sc.id}
                                allCriteria={sc.criteria}
                                evalMap={evalMap}
                                noteOpenFor={noteOpenFor}
                                noteText={noteText}
                                onEvalChange={handleEvalChange}
                                onOpenNote={openNoteFor}
                                onNoteTextChange={setNoteText}
                                onNoteSave={handleNoteSave}
                                onNoteCancel={() => { setNoteOpenFor(null); setNoteText(""); }}
                                selectedCriterionKey={selectedCriterionKey}
                                onSelectCriterion={(c, key) => { setSelectedCriterion(c); setSelectedCriterionKey(key); }}
                              />
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
                {hasMultipleScorecards && commonCriteriaFromFirst.length > 0 && (
                  <Card data-testid={`card-common-criteria-${agent}`}>
                    <CardContent className="pt-0 pb-0 px-0">
                      <button
                        className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-muted/30 transition-colors"
                        onClick={() => toggleScorecardExpansion(commonExpansionKey)}
                        data-testid={`button-toggle-common-${agent}`}
                      >
                        {isCommonExpanded ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <span className="font-semibold text-sm">Common</span>

                        </div>
                        <ScorecardProgressBadge agentName={agent} scorecardId={firstScorecard.id} criteria={commonCriteriaFromFirst} allCriteria={firstScorecard.criteria} evalMap={evalMap} />
                      </button>

                      {isCommonExpanded && (
                        <div className="px-5 pb-5 space-y-6">
                          <CriteriaTable
                            title="Applies to All"
                            criteria={commonCriteriaFromFirst}
                            agentName={agent}
                            scorecardId={firstScorecard.id}
                            allCriteria={firstScorecard.criteria}
                            evalMap={evalMap}
                            noteOpenFor={noteOpenFor}
                            noteText={noteText}
                            onEvalChange={handleEvalChange}
                            onOpenNote={openNoteFor}
                            onNoteTextChange={setNoteText}
                            onNoteSave={handleNoteSave}
                            onNoteCancel={() => { setNoteOpenFor(null); setNoteText(""); }}
                            selectedCriterionKey={selectedCriterionKey}
                            onSelectCriterion={(c, key) => { setSelectedCriterion(c); setSelectedCriterionKey(key); }}
                          />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {selectedCriterion && (
        <ExamplePanel
          criterion={selectedCriterion}
          onClose={() => { setSelectedCriterion(null); setSelectedCriterionKey(null); }}
        />
      )}
    </div>
  );
}

function ScorecardProgressBadge({
  agentName,
  scorecardId,
  criteria,
  allCriteria,
  evalMap,
}: {
  agentName: string;
  scorecardId: number;
  criteria: ScorecardCriterion[];
  allCriteria: ScorecardCriterion[];
  evalMap: Map<string, AssessmentScorecardEvaluation>;
}) {
  let reviewed = 0;
  for (let i = 0; i < criteria.length; i++) {
    const globalIndex = allCriteria.indexOf(criteria[i]);
    const ev = evalMap.get(`${agentName}-${scorecardId}-${globalIndex}`);
    if (ev && ev.evaluation !== "not_reviewed") reviewed++;
  }
  return (
    <Badge variant="outline" className="text-xs shrink-0 bg-[#2e2e2e] text-[#ffffff]">
      {reviewed}/{criteria.length} Reviewed
    </Badge>
  );
}

function CriteriaTable({
  title,
  criteria,
  agentName,
  scorecardId,
  allCriteria,
  evalMap,
  noteOpenFor,
  noteText,
  onEvalChange,
  onOpenNote,
  onNoteTextChange,
  onNoteSave,
  onNoteCancel,
  selectedCriterionKey,
  onSelectCriterion,
}: {
  title: string;
  criteria: ScorecardCriterion[];
  agentName: string;
  scorecardId: number;
  allCriteria: ScorecardCriterion[];
  evalMap: Map<string, AssessmentScorecardEvaluation>;
  noteOpenFor: string | null;
  noteText: string;
  onEvalChange: (agentName: string, scorecardId: number, criterionIndex: number, evaluation: ScorecardEvaluationState) => void;
  onOpenNote: (agentName: string, scorecardId: number, criterionIndex: number) => void;
  onNoteTextChange: (text: string) => void;
  onNoteSave: (agentName: string, scorecardId: number, criterionIndex: number) => void;
  onNoteCancel: () => void;
  selectedCriterionKey: string | null;
  onSelectCriterion: (c: SelectedCriterion | null, key: string | null) => void;
}) {
  let lastSubsection = "";

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2 pl-3 pr-4 font-medium min-w-[200px] text-[12px] text-[#616161]">Criteria</th>
              <th className="text-left py-2 pr-4 min-w-[200px] text-[#616161] text-[12px] font-medium">R105</th>
              <th className="text-left py-2 font-medium whitespace-nowrap pl-2 w-[50px] text-[12px] text-[#616161]">E.g.</th>
              <th className="text-left py-2 pr-4 font-medium w-[120px] text-[12px] text-[#616161]">Assessment</th>
              <th className="w-[40px] pr-3"></th>
            </tr>
          </thead>
          <tbody>
            {criteria.flatMap((c, localIndex) => {
              const globalIndex = allCriteria.indexOf(c);
              const key = `${agentName}-${scorecardId}-${globalIndex}`;
              const existing = evalMap.get(key);
              const currentEval = (existing?.evaluation || "not_reviewed") as ScorecardEvaluationState;
              const hasNote = existing?.note && existing.note.length > 0;
              const isNoteOpen = noteOpenFor === key;

              const showSubHeader = c.subsection && c.subsection !== lastSubsection;
              lastSubsection = c.subsection;
              const rows = [];

              if (showSubHeader) {
                rows.push(
                  <tr key={`sub-${c.subsection}-${localIndex}`} className="font-semibold bg-muted/50">
                    <td className="py-3.5 text-[12px] pl-[12px] pr-[12px]" colSpan={5}>{c.subsection}</td>
                  </tr>
                );
              }

              rows.push(
                <tr key={`${c.criterion}-${localIndex}`} className="group hover:bg-muted/30" data-testid={`row-criterion-${scorecardId}-${globalIndex}`}>
                  <td className="py-3.5 pl-3 pr-4 align-top">{c.criterion}</td>
                  <td className="py-3.5 pr-4 align-top text-muted-foreground">{c.r105}</td>
                  <td className="py-3.5 pl-2 align-top text-left">
                    {(() => {
                      const rowKey = `${scorecardId}-${globalIndex}`;
                      const isSelected = selectedCriterionKey === rowKey;
                      return (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0"
                          onClick={() =>
                            onSelectCriterion(
                              isSelected
                                ? null
                                : {
                                    criterionName: c.criterion,
                                    category: c.principle,
                                    phase1Value: c.r105,
                                    goalValue: c.goal,
                                  },
                              isSelected ? null : rowKey
                            )
                          }
                          data-testid={`button-example-${scorecardId}-${globalIndex}`}
                        >
                          <BookMarked className={`h-4 w-4 ${isSelected ? "text-primary" : "text-purple-500"}`} />
                        </Button>
                      );
                    })()}
                  </td>
                  <td className="py-3.5 pr-4 align-top">
                    <div
                      className="inline-flex items-center rounded-md border border-border bg-muted/30 p-0.5 gap-0.5"
                      role="radiogroup"
                      data-testid={`eval-group-${scorecardId}-${globalIndex}`}
                    >
                      {EVAL_OPTIONS
                        .filter((opt) => c.assessmentType === "yes_no" ? opt.value !== "partial" : true)
                        .map((opt) => (
                        <button
                          key={opt.value}
                          role="radio"
                          aria-checked={currentEval === opt.value}
                          aria-label={opt.label}
                          onClick={() => onEvalChange(agentName, scorecardId, globalIndex, opt.value)}
                          className={`inline-flex items-center justify-center rounded px-2 h-6 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
                            currentEval === opt.value ? opt.activeColor : opt.color
                          }`}
                          data-testid={`eval-${opt.value}-${scorecardId}-${globalIndex}`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 pr-3 align-top">
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-7 w-7 ${hasNote ? "text-primary" : "text-muted-foreground/50"}`}
                      onClick={() => {
                        if (isNoteOpen) {
                          onNoteCancel();
                        } else {
                          onOpenNote(agentName, scorecardId, globalIndex);
                        }
                      }}
                      data-testid={`button-note-${scorecardId}-${globalIndex}`}
                    >
                      <MessageSquarePlus className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              );

              if (isNoteOpen) {
                rows.push(
                  <tr key={`note-${key}`}>
                    <td colSpan={5} className="pb-3 pt-1">
                      <div className="flex flex-col gap-2 bg-muted/30 rounded-lg p-3 border" data-testid={`note-editor-${scorecardId}-${globalIndex}`}>
                        <Textarea
                          value={noteText}
                          onChange={(e) => onNoteTextChange(e.target.value)}
                          placeholder="Add a note..."
                          className="min-h-[80px] resize-none"
                          data-testid={`note-input-${scorecardId}-${globalIndex}`}
                        />
                        <div className="flex items-center gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={onNoteCancel}
                            data-testid={`button-note-cancel-${scorecardId}-${globalIndex}`}
                          >
                            <X className="h-3.5 w-3.5 mr-1" />
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => onNoteSave(agentName, scorecardId, globalIndex)}
                            data-testid={`button-note-save-${scorecardId}-${globalIndex}`}
                          >
                            Save Note
                          </Button>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              } else if (hasNote) {
                rows.push(
                  <tr key={`note-display-${key}`}>
                    <td colSpan={5} className="pb-2 pt-0">
                      <div
                        className="text-xs text-muted-foreground bg-muted/20 rounded px-3 py-1.5 ml-1 cursor-pointer hover:bg-muted/40 transition-colors"
                        onClick={() => onOpenNote(agentName, scorecardId, globalIndex)}
                        data-testid={`note-display-${scorecardId}-${globalIndex}`}
                      >
                        {existing?.note}
                      </div>
                    </td>
                  </tr>
                );
              }

              return rows;
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
