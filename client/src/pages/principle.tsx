import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  MessageCircle,
  Volume2,
  Heart,
  Brain,
  ShieldAlert,
  Network,
  BookOpen,
  Gauge,
  ArrowLeft,
  Plus,
  Trash2,
  FileText,
  Link2,
  Sparkles,
  Settings2,
  X,
  Send,
  BookMarked,
  Loader2,
  ChevronDown,
  Check,
  Pencil,
  GraduationCap,
  ChevronUp,
  StickyNote,
  MessageSquareText,
  CheckSquare,
  Square,
  Lightbulb,
  ListChecks,
  BookOpenCheck,
  Download,
  BarChart3,
  Users,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { getTopicByDecisionId } from "@/lib/discussion-data";
import { RobotWorking } from "@/components/robot-working";
import { ExamplePanel, type SelectedCriterion } from "@/components/example-panel";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Decision, InsertDecision, ExcelData, CustomPhase } from "@shared/schema";
import { PRINCIPLE_CATEGORIES, DECISION_STATUSES, RESPONSIBILITY_OPTIONS, DECISION_PHASES } from "@shared/schema";
type CustomPhaseWithValues = CustomPhase & { values: Record<string, string> };

const CATEGORY_ICONS = [
  Network,
  MessageCircle,
  Volume2,
  Heart,
  Brain,
  ShieldAlert,
  BookOpen,
  Gauge,
] as const;

function slugToCategory(slug: string): string | undefined {
  const categories = [
    "Conversation Flow", "Tone & Voice", "Empathy", "Conversation Memory",
    "Recovery & Escalation", "Orchestrator", "Domain Knowledge", "Performance & Reliability",
  ];
  return categories.find(cat =>
    cat.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-') === slug
  );
}


function getCategoryIcon(category: string) {
  const idx = PRINCIPLE_CATEGORIES.indexOf(category as typeof PRINCIPLE_CATEGORIES[number]);
  return idx >= 0 ? CATEGORY_ICONS[idx] : MessageCircle;
}

type SelectedQuestion = {
  id: string;
  question: string;
  category: string;
  description?: string;
  responsibility?: string;
  phase?: string;
};

function DecisionCard({
  decision,
  category,
  number,
}: {
  decision: Decision;
  category: string;
  number: number;
}) {
  const { toast } = useToast();
  const [answer, setAnswer] = useState(decision.answer ?? "");
  const [showMore, setShowMore] = useState(false);

  const updateMutation = useMutation({
    mutationFn: (data: Partial<InsertDecision>) =>
      apiRequest("PUT", `/api/decisions/${decision.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/decisions"] });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/decisions/${decision.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/decisions"] });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const DECISION_REFERENCE_DOCS: Record<string, { docId: string; label: string }> = {
    "e45f3fd6-54b5-46ab-b225-67ca105a9b5f": {
      docId: "state-handoff-patterns",
      label: "State Handoff Patterns Reference Guide",
    },
  };

  const referenceDoc = DECISION_REFERENCE_DOCS[decision.id];

  const hasShowMore = decision.description?.includes("---SHOW_MORE---");
  const summaryText = hasShowMore
    ? decision.description!.split("---SHOW_MORE---")[0].trim()
    : decision.description;
  const detailsText = hasShowMore
    ? decision.description!.split("---SHOW_MORE---")[1].trim()
    : null;

  return (
    <Card data-testid={`card-decision-${decision.id}`}>
      <CardContent className="space-y-3 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-start gap-1">
              <p className="text-sm font-medium leading-snug" data-testid={`text-question-${decision.id}`}>
                <span className="text-muted-foreground mr-1.5">{(decision as any).displayLabel ?? number}.</span>
                {decision.question}
              </p>
            </div>
            {summaryText && (
              <div className="text-xs text-muted-foreground mt-1 leading-relaxed space-y-1" data-testid={`text-description-${decision.id}`}>
                {summaryText.split("\n").filter(Boolean).map((line, i) => (
                  <p key={i} className={line.includes("NOT OPEN TO FEEDBACK YET") ? "font-bold text-red-500" : ""}>{line}</p>
                ))}
              </div>
            )}
            {referenceDoc && (
              <div className="mt-2">
                <button
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = `/api/reference-docs/${referenceDoc.docId}`;
                    link.download = referenceDoc.label + ".md";
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted/30 hover-elevate text-primary text-[12px] font-normal pl-[0px] pr-[0px] pt-[0px] pb-[0px] cursor-pointer"
                  data-testid={`link-download-${decision.id}`}
                >
                  <Download className="h-4 w-4" />
                  {referenceDoc.label}
                </button>
              </div>
            )}
            {(() => {
              const linkedTopic = getTopicByDecisionId(decision.id);
              if (!linkedTopic) return null;
              return (
                <div>
                  <Link
                    href={`/activity/${linkedTopic.id}`}
                    className="group/brick inline-flex items-center gap-3 mt-3 p-3 rounded-md border bg-muted/30 hover-elevate pl-[16px] pr-[16px] pt-[4px] pb-[4px]"
                    data-testid={`link-activity-${decision.id}`}
                  >
                    <RobotWorking className="w-20 h-20 shrink-0 text-foreground" />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium">Activity: {linkedTopic.title}</span>
                      <span className="text-xs text-muted-foreground">Click to start the discussion</span>
                    </div>
                  </Link>
                </div>
              );
            })()}
            {detailsText && (
              <div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-1.5 text-xs text-muted-foreground"
                  onClick={() => setShowMore(!showMore)}
                  data-testid={`button-show-more-${decision.id}`}
                >
                  {showMore ? "Show less" : "Show more..."}
                  {showMore ? <ChevronUp className="ml-1 h-3 w-3" /> : <ChevronDown className="ml-1 h-3 w-3" />}
                </Button>
                {showMore && (
                  <div
                    className="mt-2 rounded-md border bg-muted/30 p-3 text-xs leading-relaxed space-y-2"
                    data-testid={`text-details-${decision.id}`}
                  >
                    {detailsText.split("\n").filter(Boolean).map((line, i) => {
                      if (line.startsWith("## ")) {
                        return <p key={i} className="font-semibold text-foreground mt-2 first:mt-0">{line.replace("## ", "")}</p>;
                      }
                      if (line.startsWith("### ")) {
                        return <p key={i} className="font-medium text-foreground mt-1.5">{line.replace("### ", "")}</p>;
                      }
                      if (line.startsWith("**Employee:**") || line.startsWith("**Bryte:**")) {
                        const isBryte = line.startsWith("**Bryte:**");
                        const content = line.replace(/^\*\*(Employee|Bryte):\*\*\s*/, "");
                        return (
                          <div key={i} className={`flex gap-2 ${isBryte ? "ml-4" : ""}`}>
                            <span className="font-semibold shrink-0 text-foreground">
                              {isBryte ? "Bryte:" : "Employee:"}
                            </span>
                            <span className="text-muted-foreground">{content}</span>
                          </div>
                        );
                      }
                      if (line.startsWith("| ")) {
                        const cells = line.split("|").filter(Boolean).map(c => c.trim());
                        if (cells.every(c => c.match(/^-+$/))) return null;
                        const isHeader = detailsText.split("\n").filter(Boolean)[i + 1]?.match(/^\|\s*-/);
                        return (
                          <div key={i} className={`grid gap-2 ${cells.length === 2 ? "grid-cols-2" : cells.length === 3 ? "grid-cols-3" : "grid-cols-4"}`}>
                            {cells.map((cell, ci) => (
                              <span key={ci} className={isHeader ? "font-semibold text-foreground" : "text-muted-foreground"}>
                                {cell}
                              </span>
                            ))}
                          </div>
                        );
                      }
                      if (line.startsWith("- ")) {
                        return <p key={i} className="text-muted-foreground pl-2 before:content-['•'] before:mr-1.5 before:text-muted-foreground/50">{line.replace("- ", "")}</p>;
                      }
                      return <p key={i} className="text-muted-foreground">{line}</p>;
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <Select
              value={decision.status}
              onValueChange={(value) => updateMutation.mutate({ status: value })}
            >
              <SelectTrigger
                className="h-7 w-auto min-w-[110px] text-xs"
                data-testid={`select-status-${decision.id}`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DECISION_STATUSES.map((s) => (
                  <SelectItem key={s} value={s} data-testid={`option-status-${s}-${decision.id}`}>
                    {s.replace("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {decision.responsibility?.split(" & ").map((resp, i) => (
              <Badge key={i} variant="outline" data-testid={`badge-responsibility-${decision.id}-${i}`}>
                {resp.trim()}
              </Badge>
            ))}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => deleteMutation.mutate()}
              data-testid={`button-delete-${decision.id}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {decision.dueDate && (
          <p className="text-xs text-muted-foreground" data-testid={`text-due-${decision.id}`}>
            Due: {decision.dueDate}
          </p>
        )}

        {(decision.status === "decided" || decision.status === "in_discussion") && (
          <Textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onBlur={() => {
              if (answer !== (decision.answer ?? "")) {
                updateMutation.mutate({ answer });
              }
            }}
            placeholder="Add answer..."
            className="text-sm"
            data-testid={`textarea-answer-${decision.id}`}
          />
        )}
      </CardContent>
    </Card>
  );
}

function NewQuestionForm({
  category,
  onCancel,
}: {
  category: string;
  onCancel: () => void;
}) {
  const { toast } = useToast();
  const [question, setQuestion] = useState("");
  const [responsibility, setResponsibility] = useState<string>("All Teams");
  const [status, setStatus] = useState<string>("open");
  const [phase, setPhase] = useState<string>("both");
  const [answerText, setAnswerText] = useState("");
  const [dueDate, setDueDate] = useState("");

  const createMutation = useMutation({
    mutationFn: (data: InsertDecision) =>
      apiRequest("POST", "/api/decisions", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/decisions"] });
      onCancel();
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = () => {
    if (!question.trim()) return;
    createMutation.mutate({
      question: question.trim(),
      category,
      responsibility,
      status,
      phase,
      answer: answerText.trim() || null,
      dueDate: dueDate || null,
    });
  };

  return (
    <Card data-testid="card-new-question-form">
      <CardContent className="space-y-4 py-4">
        <Textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="What question needs to be answered?"
          data-testid="textarea-new-question"
        />

        <div className="flex items-center gap-3 flex-wrap">
          <Select value={responsibility} onValueChange={setResponsibility}>
            <SelectTrigger className="w-[200px]" data-testid="select-responsibility">
              <SelectValue placeholder="Responsibility" />
            </SelectTrigger>
            <SelectContent>
              {RESPONSIBILITY_OPTIONS.map((opt) => (
                <SelectItem key={opt} value={opt} data-testid={`option-responsibility-${opt}`}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[160px]" data-testid="select-status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {DECISION_STATUSES.map((s) => (
                <SelectItem key={s} value={s} data-testid={`option-status-${s}`}>
                  {s.replace("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={phase} onValueChange={setPhase}>
            <SelectTrigger className="w-[130px]" data-testid="select-phase">
              <SelectValue placeholder="Phase" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="phase1" data-testid="option-phase-phase1">Phase 1</SelectItem>
              <SelectItem value="goal" data-testid="option-phase-goal">Goal</SelectItem>
              <SelectItem value="both" data-testid="option-phase-both">Both</SelectItem>
            </SelectContent>
          </Select>

          <Input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-[160px]"
            data-testid="input-due-date"
          />
        </div>

        <Textarea
          value={answerText}
          onChange={(e) => setAnswerText(e.target.value)}
          placeholder="Answer (optional)"
          data-testid="textarea-new-answer"
        />

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            onClick={handleSubmit}
            disabled={!question.trim() || createMutation.isPending}
            data-testid="button-submit-question"
          >
            {createMutation.isPending ? "Saving..." : "Submit"}
          </Button>
          <Button variant="outline" onClick={onCancel} data-testid="button-cancel-question">
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface AnalysisData {
  category: string;
  totalTopics: number;
  totalVotes: number;
  totalStickers: number;
  totalReactions: number;
  totalParticipants: number;
  participantStats: Record<string, { votes: number; stickers: number; reactions: number }>;
  topics: {
    topicId: string;
    topicTitle: string;
    subtitle: string;
    totalActivities: number;
    engagedActivities: number;
    engagementPct: number;
    activities: {
      id: string;
      type: string;
      title: string;
      options: { id: string; label: string }[];
    }[];
    voteSummary: Record<string, { optionId: string; voters: string[] }[]>;
    stickersBySection: Record<string, { content: string; authorName: string; color: string; reactions: { type: string; authorName: string }[] }[]>;
    zeroInteractionActivities: string[];
    totalVotes: number;
    totalStickers: number;
    totalReactions: number;
  }[];
}

function ActivitySummary({
  activity,
  votes,
  stickers,
  isZero,
  topicTitle,
  category,
}: {
  activity: AnalysisData["topics"][0]["activities"][0];
  votes: { optionId: string; voters: string[] }[];
  stickers: { content: string; authorName: string; color: string; reactions: { type: string; authorName: string }[] }[];
  isZero: boolean;
  topicTitle: string;
  category: string;
}) {
  const totalActivityVotes = votes.reduce((sum, v) => sum + v.voters.length, 0);
  const hasContent = votes.length > 0 || stickers.length > 0;

  const requestBody = useMemo(() => {
    if (isZero || !hasContent) return null;
    return {
      activityId: activity.id,
      activityTitle: activity.title,
      activityType: activity.type,
      topicTitle,
      category,
      votes: votes.map((v) => ({
        optionLabel: activity.options.find((o) => o.id === v.optionId)?.label || v.optionId,
        voters: v.voters,
        percentage: totalActivityVotes > 0 ? Math.round((v.voters.length / totalActivityVotes) * 100) : 0,
      })),
      stickers: stickers.map((s) => ({
        authorName: s.authorName,
        content: s.content,
        reactionCount: s.reactions.length,
      })),
    };
  }, [activity.id, votes, stickers, isZero, hasContent]);

  const { data: aiResult, isLoading: aiLoading } = useQuery<{ success: boolean; summary: string }>({
    queryKey: ["/api/activity/ai-summary", activity.id],
    queryFn: async () => {
      const res = await fetch("/api/activity/ai-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      if (!res.ok) throw new Error("Failed to generate summary");
      return res.json();
    },
    enabled: !!requestBody,
    staleTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
  });

  if (isZero) {
    return (
      <div className="mt-3 rounded-md bg-muted/50 border p-2.5 text-xs" data-testid={`summary-${activity.id}`}>
        <p className="font-semibold flex items-center gap-1.5 mb-1">
          <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
          Summary
        </p>
        <p className="text-muted-foreground leading-relaxed">
          No participation yet — this activity has not received any votes or comments.
        </p>
      </div>
    );
  }

  if (!hasContent) {
    return (
      <div className="mt-3 rounded-md bg-muted/50 border p-2.5 text-xs" data-testid={`summary-${activity.id}`}>
        <p className="font-semibold flex items-center gap-1.5 mb-1">
          <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
          Summary
        </p>
        <p className="text-muted-foreground leading-relaxed">No participation yet.</p>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-md bg-muted/50 border p-2.5 text-xs" data-testid={`summary-${activity.id}`}>
      <p className="font-semibold flex items-center gap-1.5 mb-1">
        <Sparkles className="h-3.5 w-3.5 text-amber-500" />
        AI Analysis
      </p>
      {aiLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" />
          <span>Analyzing discussion...</span>
        </div>
      ) : (
        <p className="text-muted-foreground leading-relaxed">
          {aiResult?.summary || "Unable to generate analysis."}
        </p>
      )}
    </div>
  );
}

function ActivityNoteInput({ category, activityId, initialValue }: { category: string; activityId: string; initialValue: string }) {
  const [note, setNote] = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setNote(initialValue);
  }, [initialValue]);

  const saveNote = useCallback(async (content: string) => {
    setSaving(true);
    setSaved(false);
    try {
      await apiRequest("PUT", "/api/analysis-notes", { category, activityId, content });
      queryClient.invalidateQueries({ queryKey: ["/api/analysis-notes", category] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
    } finally {
      setSaving(false);
    }
  }, [category, activityId]);

  const handleChange = (value: string) => {
    setNote(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => saveNote(value), 800);
  };

  return (
    <div className="mt-3" data-testid={`note-section-${activityId}`}>
      <label className="text-[10px] text-muted-foreground uppercase tracking-wide flex items-center gap-1 mb-1.5">
        <Pencil className="h-3 w-3" /> Your Note
        {saving && <span className="text-primary ml-1">Saving...</span>}
        {saved && <span className="text-green-600 dark:text-green-400 ml-1">Saved</span>}
      </label>
      <Textarea
        value={note}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Add your note about this activity..."
        className="text-xs min-h-[60px] resize-y"
        data-testid={`input-note-${activityId}`}
      />
    </div>
  );
}

function AnalysisTab({ category }: { category: string }) {
  const { data, isLoading, error } = useQuery<AnalysisData>({
    queryKey: ["/api/activity/analysis", category],
    queryFn: async () => {
      const res = await fetch(`/api/activity/analysis/${encodeURIComponent(category)}`);
      if (!res.ok) throw new Error("Failed to fetch analysis");
      return res.json();
    },
  });

  const { data: notesRes } = useQuery<{ success: boolean; data: { activityId: string; content: string }[] }>({
    queryKey: ["/api/analysis-notes", category],
    queryFn: async () => {
      const res = await fetch(`/api/analysis-notes/${encodeURIComponent(category)}`);
      if (!res.ok) throw new Error("Failed to fetch notes");
      return res.json();
    },
  });

  const notesMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const n of notesRes?.data ?? []) {
      map.set(n.activityId, n.content);
    }
    return map;
  }, [notesRes]);

  if (error) {
    return (
      <div className="text-center py-12 text-muted-foreground" data-testid="analysis-error">
        <ShieldAlert className="h-12 w-12 mx-auto mb-3 opacity-40" />
        <p className="text-lg font-medium">Failed to load analysis</p>
        <p className="text-sm">Something went wrong while fetching the data. Please try again.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4" data-testid="analysis-loading">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-48 rounded-lg" />
        <Skeleton className="h-96 rounded-lg" />
      </div>
    );
  }

  if (!data || data.totalTopics === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground" data-testid="analysis-empty">
        <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-40" />
        <p className="text-lg font-medium">No activity data available</p>
        <p className="text-sm">Activities for this category haven't been completed yet.</p>
      </div>
    );
  }

  const hasNoData = data.totalVotes === 0 && data.totalStickers === 0 && data.totalReactions === 0;
  if (hasNoData) {
    return (
      <div className="text-center py-12 text-muted-foreground" data-testid="analysis-no-results">
        <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-40" />
        <p className="text-lg font-medium">No results yet</p>
        <p className="text-sm">No one has participated in activities for this category yet.</p>
      </div>
    );
  }

  const sortedParticipants = Object.entries(data.participantStats).sort(
    ([, a], [, b]) => (b.votes + b.stickers + b.reactions) - (a.votes + a.stickers + a.reactions)
  );

  const overallEngagement = data.topics.length > 0
    ? Math.round(
        data.topics.reduce((sum, t) => sum + t.engagementPct, 0) / data.topics.length
      )
    : 0;

  return (
    <div className="space-y-6" data-testid="analysis-tab-content">
      {data.topics.map((topic) => (
        <Card key={topic.topicId} data-testid={`topic-analysis-${topic.topicId}`}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold">{topic.topicTitle}</h3>
                <p className="text-xs text-muted-foreground">{topic.subtitle}</p>
              </div>
              <Badge variant={topic.engagementPct === 100 ? "default" : topic.engagementPct === 0 ? "destructive" : "secondary"} data-testid={`engagement-badge-${topic.topicId}`}>
                {topic.engagementPct}% engaged
              </Badge>
            </div>

            <div className="flex gap-4 text-xs text-muted-foreground mb-4">
              <span>{topic.totalVotes} votes</span>
              <span>{topic.totalStickers} stickers</span>
              <span>{topic.totalReactions} reactions</span>
              <span>{topic.engagedActivities}/{topic.totalActivities} activities</span>
            </div>

            <div className="space-y-4">
              {topic.activities.map((activity) => {
                const votes = topic.voteSummary[activity.id] || [];
                const stickers = topic.stickersBySection[activity.id] || [];
                const totalActivityVotes = votes.reduce((sum, v) => sum + v.voters.length, 0);
                const isZero = topic.zeroInteractionActivities.includes(activity.id);
                const isConsensus = votes.length === 1 && totalActivityVotes > 1;
                const isSplit = votes.length > 1 && totalActivityVotes > 1;

                return (
                  <div
                    key={activity.id}
                    className={`rounded-lg border p-3 ${isZero ? "border-destructive/30 bg-destructive/5" : ""}`}
                    data-testid={`activity-analysis-${activity.id}`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        {activity.type === "scenario" ? "Scenario" : activity.type === "agree-disagree" ? "Agree/Disagree" : activity.type === "reference" ? "Reference" : "Matching"}
                      </Badge>
                      <span className="text-sm font-medium">{activity.title}</span>
                      {isZero && (
                        <Badge variant="destructive" className="text-[10px] px-1.5 py-0 ml-auto" data-testid={`zero-badge-${activity.id}`}>
                          No participation
                        </Badge>
                      )}
                      {isConsensus && (
                        <Badge className="text-[10px] px-1.5 py-0 ml-auto bg-green-600" data-testid={`consensus-badge-${activity.id}`}>
                          Consensus
                        </Badge>
                      )}
                      {isSplit && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-auto" data-testid={`split-badge-${activity.id}`}>
                          Split
                        </Badge>
                      )}
                    </div>

                    {votes.length > 0 && (
                      <div className="space-y-1 mb-2">
                        {votes
                          .sort((a, b) => b.voters.length - a.voters.length)
                          .map((vote) => {
                            const optionLabel = activity.options.find((o) => o.id === vote.optionId)?.label || vote.optionId;
                            const pct = totalActivityVotes > 0 ? Math.round((vote.voters.length / totalActivityVotes) * 100) : 0;
                            return (
                              <div key={vote.optionId} className="flex items-center gap-2 text-xs">
                                <div className="w-24 truncate font-medium" title={optionLabel}>{optionLabel}</div>
                                <div className="flex-1 bg-muted rounded-full h-4 overflow-hidden">
                                  <div
                                    className="bg-primary h-full rounded-full transition-all"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-muted-foreground w-20 text-right">
                                  {vote.voters.length} vote{vote.voters.length !== 1 ? "s" : ""} ({pct}%)
                                </span>
                              </div>
                            );
                          })}
                        <p className="text-[10px] text-muted-foreground mt-1">
                          Voters: {[...new Set(votes.flatMap((v) => v.voters))].join(", ")}
                        </p>
                      </div>
                    )}

                    {stickers.length > 0 && (
                      <div className="space-y-2 mt-2">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                          <StickyNote className="h-3 w-3" /> Sticker Notes ({stickers.length})
                        </p>
                        {stickers.map((sticker, i) => (
                          <div
                            key={i}
                            className="text-xs border rounded p-2 bg-muted/30"
                            data-testid={`sticker-${activity.id}-${i}`}
                          >
                            <span className="font-medium">{sticker.authorName}:</span>{" "}
                            <span className="text-muted-foreground whitespace-pre-line">{sticker.content}</span>
                            {sticker.reactions.length > 0 && (
                              <div className="flex gap-1 mt-1">
                                {sticker.reactions.map((r, ri) => (
                                  <span key={ri} className="inline-flex items-center gap-0.5 text-[10px] bg-muted rounded px-1 py-0.5" title={`${r.authorName}`}>
                                    {r.type === "thumbsup" ? "👍" : r.type === "heart" ? "❤️" : r.type === "lightbulb" ? "💡" : "❓"}
                                    <span className="text-muted-foreground">{r.authorName}</span>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <ActivitySummary
                      activity={activity}
                      votes={votes}
                      stickers={stickers}
                      isZero={isZero}
                      topicTitle={topic.topicTitle}
                      category={category}
                    />

                    <ActivityNoteInput
                      category={category}
                      activityId={activity.id}
                      initialValue={notesMap.get(activity.id) || ""}
                    />
                  </div>
                );
              })}
            </div>

            {topic.zeroInteractionActivities.length > 0 && (
              <div className="mt-4 p-3 rounded-lg bg-destructive/5 border border-destructive/20" data-testid={`zero-interaction-summary-${topic.topicId}`}>
                <p className="text-xs font-medium text-destructive mb-1">
                  {topic.zeroInteractionActivities.length} activit{topic.zeroInteractionActivities.length === 1 ? "y" : "ies"} with no participation
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {topic.zeroInteractionActivities.join(", ")}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

const TEAM_FILTERS = ["Design", "Engineering", "Product"] as const;
type TeamFilter = typeof TEAM_FILTERS[number];

function AlignmentQuestionsTab({
  category,
  selectedQuestion,
  setSelectedQuestion,
}: {
  category: string;
  selectedQuestion: SelectedQuestion | null;
  setSelectedQuestion: (q: SelectedQuestion | null) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Set<TeamFilter>>(new Set());
  const [phaseFilter, setPhaseFilter] = useState<string>("phase1");

  const { data: response, isLoading } = useQuery<{ success: boolean; data: Decision[] }>({
    queryKey: ["/api/decisions", category],
    queryFn: async () => {
      const res = await fetch(`/api/decisions?category=${encodeURIComponent(category)}`);
      if (!res.ok) throw new Error("Failed to fetch decisions");
      return res.json();
    },
  });

  const decisions = response?.data ?? [];

  const toggleFilter = (team: TeamFilter) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(team)) {
        next.delete(team);
      } else {
        next.add(team);
      }
      return next;
    });
  };

  const filteredDecisions = useMemo(() => {
    let filtered = [...decisions];
    if (phaseFilter !== "all") {
      filtered = filtered.filter((d) => {
        const phase = (d as any).phase ?? "both";
        return phase === phaseFilter || phase === "both";
      });
    }
    if (activeFilters.size > 0) {
      filtered = filtered.filter((d) => {
        const resp = d.responsibility?.toLowerCase() ?? "";
        return Array.from(activeFilters).every((f) => resp.includes(f.toLowerCase()));
      });
    }
    return filtered;
  }, [decisions, activeFilters, phaseFilter]);

  if (isLoading) {
    return (
      <div className="space-y-3" data-testid="skeleton-decisions">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="tab-alignment-questions">
      <div className="flex items-center gap-2 flex-wrap">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-filter-team">
              Team: {activeFilters.size === 0 ? "All" : Array.from(activeFilters).join(", ")}
              <ChevronDown className="h-3.5 w-3.5 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[180px] p-2" align="end">
            <div className="space-y-1">
              <button
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover-elevate"
                onClick={() => setActiveFilters(new Set())}
                data-testid="filter-all"
              >
                <Check className={`h-3.5 w-3.5 ${activeFilters.size === 0 ? "opacity-100" : "opacity-0"}`} />
                All
              </button>
              {TEAM_FILTERS.map((team) => (
                <button
                  key={team}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover-elevate"
                  onClick={() => toggleFilter(team)}
                  data-testid={`filter-${team.toLowerCase()}`}
                >
                  <Check className={`h-3.5 w-3.5 ${activeFilters.has(team) ? "opacity-100" : "opacity-0"}`} />
                  {team}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <span className="text-xs text-muted-foreground" data-testid="text-decision-count">
          {filteredDecisions.length} of {decisions.length} questions
        </span>

        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="ml-auto" data-testid="button-new-question">
            <Plus className="h-4 w-4 mr-2" />
            New Question
          </Button>
        )}
      </div>

      {showForm && (
        <NewQuestionForm category={category} onCancel={() => setShowForm(false)} />
      )}

      {filteredDecisions.length > 0 ? (
        <div className="space-y-3" data-testid="list-decisions">
          {(() => {
            let counter = 0;
            return filteredDecisions.map((d) => {
              const label = (d as any).displayLabel as string | null;
              if (label) {
                const num = parseInt(label, 10);
                if (!isNaN(num) && num > counter) counter = num;
              } else {
                counter++;
              }
              return (
                <DecisionCard
                  key={d.id}
                  decision={d}
                  category={category}
                  number={counter}
                />
              );
            });
          })()}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 space-y-4" data-testid="empty-decisions">
          <p className="text-sm text-muted-foreground">
            {activeFilters.size > 0 ? "No questions match the selected filters" : "No alignment questions yet"}
          </p>
          {!showForm && activeFilters.size === 0 && (
            <Button variant="outline" onClick={() => setShowForm(true)} data-testid="button-add-first-question">
              Add the first one
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function SourceIcon({ source }: { source: string }) {
  if (source === "document") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <FileText className="h-4 w-4 text-muted-foreground" data-testid="icon-source-document" />
        </TooltipTrigger>
        <TooltipContent side="right"><p>Document</p></TooltipContent>
      </Tooltip>
    );
  }
  if (source === "link") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Link2 className="h-4 w-4 text-muted-foreground" data-testid="icon-source-link" />
        </TooltipTrigger>
        <TooltipContent side="right"><p>Article</p></TooltipContent>
      </Tooltip>
    );
  }
  if (source === "generated") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Sparkles className="h-4 w-4 text-muted-foreground" data-testid="icon-source-generated" />
        </TooltipTrigger>
        <TooltipContent side="right"><p>Generated</p></TooltipContent>
      </Tooltip>
    );
  }
  return null;
}

function ManagePhasesDialog({ customPhases }: { customPhases: CustomPhaseWithValues[] }) {
  const { toast } = useToast();
  const [newName, setNewName] = useState("");
  const [open, setOpen] = useState(false);

  const createMutation = useMutation({
    mutationFn: (data: { name: string; sortOrder: number }) =>
      apiRequest("POST", "/api/custom-phases", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-phases"] });
      setNewName("");
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/custom-phases/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-phases"] });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" data-testid="button-manage-phases">
          <Settings2 className="h-4 w-4 mr-2" />
          Manage Phases
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Custom Phases</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Add custom phases between Phase 1 (R105) and Goal to plan your progression.
          </p>
          <div className="space-y-2">
            {customPhases.map((phase) => (
              <div
                key={phase.id}
                className="flex items-center justify-between gap-2 p-2 border rounded-md"
                data-testid={`phase-item-${phase.id}`}
              >
                <span className="text-sm font-medium">{phase.name}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteMutation.mutate(phase.id)}
                  data-testid={`button-delete-phase-${phase.id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Phase name (e.g. Sprint 3)"
              data-testid="input-new-phase-name"
            />
            <Button
              onClick={() => {
                if (newName.trim()) {
                  createMutation.mutate({
                    name: newName.trim(),
                    sortOrder: customPhases.length,
                  });
                }
              }}
              disabled={!newName.trim() || createMutation.isPending}
              data-testid="button-add-phase"
            >
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface QuestionGuideData {
  overview: string;
  talkingPoints: string[];
  examples: Array<{ label: string; description: string }>;
  checklist: Array<{ item: string; detail: string }>;
  references: string[];
}

interface GuideItemExample {
  scenario: string;
  conversation: Array<{ speaker: "Employee" | "Bryte"; message: string }>;
  phaseNotes?: string;
}

function QuestionGuidePanel({
  question,
  onClose,
}: {
  question: SelectedQuestion;
  onClose: () => void;
}) {
  const [guideData, setGuideData] = useState<QuestionGuideData | null>(null);
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [followUp, setFollowUp] = useState("");
  const [checkedItems, setCheckedItems] = useState<Set<number>>(new Set());
  const [talkingPointExamples, setTalkingPointExamples] = useState<Record<number, GuideItemExample>>({});
  const [checklistExamples, setChecklistExamples] = useState<Record<number, GuideItemExample>>({});
  const [loadingExamples, setLoadingExamples] = useState<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const prevQuestionRef = useRef<string>("");

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const scrollToTop = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  };

  useEffect(() => {
    if (guideData) scrollToTop();
  }, [guideData]);

  useEffect(() => {
    if (messages.length > 0) scrollToBottom();
  }, [messages, isLoading]);

  const fetchGuide = async () => {
    setIsLoading(true);
    setMessages([]);
    setGuideData(null);
    setCheckedItems(new Set());
    try {
      const res = await fetch("/api/decisions/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.question,
          category: question.category,
          description: question.description,
          responsibility: question.responsibility,
          phase: "phase1",
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.structured) {
          setGuideData(data.structured);
        } else if (data.markdown) {
          setMessages([{ role: "assistant", content: data.markdown }]);
        }
      } else {
        toast({ title: "Error", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to generate discussion guide", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (question.id !== prevQuestionRef.current) {
      prevQuestionRef.current = question.id;
      setFollowUp("");
      setTalkingPointExamples({});
      setChecklistExamples({});
      setLoadingExamples(new Set());
      fetchGuide();
    }
  }, [question.id]);

  const fetchItemExample = async (itemText: string, itemType: "talkingPoint" | "checklist", idx: number) => {
    const key = `${itemType}-${idx}`;
    setLoadingExamples(prev => new Set(prev).add(key));
    try {
      const res = await fetch("/api/decisions/guide/example", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.question,
          category: question.category,
          itemText,
          itemType,
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (itemType === "talkingPoint") {
          setTalkingPointExamples(prev => ({ ...prev, [idx]: data.data }));
        } else {
          setChecklistExamples(prev => ({ ...prev, [idx]: data.data }));
        }
      } else {
        toast({ title: "Error", description: data.error || "Failed to generate example", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to generate example", variant: "destructive" });
    } finally {
      setLoadingExamples(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  const downloadDiscussionKit = () => {
    if (!guideData) return;
    let md = `# Discussion Guide\n\n`;
    md += `**Question:** ${question.question}\n`;
    md += `**Category:** ${question.category}\n`;
    if (question.responsibility) md += `**Responsible Team(s):** ${question.responsibility}\n`;
    md += `\n---\n\n`;

    md += `## Overview\n\n${guideData.overview}\n\n`;

    md += `## Key Talking Points\n\n`;
    guideData.talkingPoints.forEach((point, idx) => {
      md += `${idx + 1}. ${point}\n`;
      const ex = talkingPointExamples[idx];
      if (ex) {
        md += `\n   **Example: ${ex.scenario}**\n\n`;
        ex.conversation.forEach(turn => {
          md += `   > **${turn.speaker}:** ${turn.message}\n`;
        });
        if (ex.phaseNotes) md += `\n   *Phase Notes: ${ex.phaseNotes}*\n`;
        md += `\n`;
      }
    });

    md += `\n## Scenario Examples\n\n`;
    guideData.examples.forEach(ex => {
      md += `### ${ex.label}\n\n${ex.description}\n\n`;
    });

    md += `## Checklist\n\n`;
    guideData.checklist.forEach((item, idx) => {
      md += `- [ ] **${item.item}** — ${item.detail}\n`;
      const ex = checklistExamples[idx];
      if (ex) {
        md += `\n  **Example: ${ex.scenario}**\n\n`;
        ex.conversation.forEach(turn => {
          md += `  > **${turn.speaker}:** ${turn.message}\n`;
        });
        if (ex.phaseNotes) md += `\n  *Phase Notes: ${ex.phaseNotes}*\n`;
        md += `\n`;
      }
    });

    if (guideData.references.length > 0) {
      md += `\n## Related Criteria\n\n`;
      guideData.references.forEach(ref => { md += `- ${ref}\n`; });
    }

    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `discussion-guide-${question.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const askFollowUp = async () => {
    if (!followUp.trim() || isLoading) return;
    const userQuestion = followUp.trim();
    setFollowUp("");

    const existingMessages = guideData
      ? [{
          role: "assistant" as const,
          content: `Overview: ${guideData.overview}\n\nTalking Points:\n${guideData.talkingPoints.map(p => `- ${p}`).join("\n")}\n\nExamples:\n${guideData.examples.map(e => `**${e.label}**: ${e.description}`).join("\n\n")}\n\nChecklist:\n${guideData.checklist.map(c => `- ${c.item}: ${c.detail}`).join("\n")}`,
        }]
      : messages;

    const updatedMessages = [...existingMessages, { role: "user" as const, content: userQuestion }];
    setMessages(updatedMessages);
    setGuideData(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/decisions/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.question,
          category: question.category,
          description: question.description,
          responsibility: question.responsibility,
          conversationHistory: updatedMessages,
          followUpQuestion: userQuestion,
          phase: "phase1",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages([...updatedMessages, { role: "assistant", content: data.markdown || "Unable to generate response." }]);
      } else {
        toast({ title: "Error", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to get answer", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCheck = (idx: number) => {
    setCheckedItems(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const hasContent = guideData || messages.length > 0;

  return (
    <div
      className="fixed top-0 right-0 bottom-0 border-l flex flex-col bg-background z-50"
      style={{ width: "400px" }}
      data-testid="panel-question-guide"
    >
      <div className="flex items-start justify-between gap-2 p-4 border-b">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <StickyNote className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="text-[10px] font-medium uppercase tracking-wide text-primary">Discussion Guide</span>
          </div>
          <h3 className="text-sm font-semibold leading-snug" data-testid="text-guide-title">
            {question.question}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {question.category}
            {question.responsibility && ` · ${question.responsibility}`}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {guideData && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={downloadDiscussionKit}
                  data-testid="button-download-guide"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Download Discussion Kit</TooltipContent>
            </Tooltip>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-guide-panel"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
        data-testid="container-guide-content"
      >
        {guideData && (
          <div className="space-y-5">
            <div data-testid="section-guide-overview">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {guideData.overview}
              </p>
            </div>

            <div data-testid="section-guide-talking-points">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquareText className="h-4 w-4 text-primary shrink-0" />
                <h4 className="text-xs font-semibold uppercase tracking-wide">Key Talking Points</h4>
              </div>
              <ul className="space-y-3">
                {guideData.talkingPoints.map((point, idx) => {
                  const exKey = `talkingPoint-${idx}`;
                  const example = talkingPointExamples[idx];
                  const isExLoading = loadingExamples.has(exKey);
                  return (
                    <li key={idx} data-testid={`text-talking-point-${idx}`}>
                      <div className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed">
                        <span className="text-primary mt-0.5 shrink-0">&#8226;</span>
                        <div className="flex-1 min-w-0">
                          <span>{point}</span>
                          {!example && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="ml-1 h-auto py-0.5 px-1.5 text-[10px] text-primary"
                              onClick={() => fetchItemExample(point, "talkingPoint", idx)}
                              disabled={isExLoading}
                              data-testid={`button-gen-tp-example-${idx}`}
                            >
                              {isExLoading ? (
                                <Loader2 className="h-3 w-3 animate-spin mr-1" />
                              ) : (
                                <Sparkles className="h-3 w-3 mr-1" />
                              )}
                              {isExLoading ? "Generating..." : "Show Example"}
                            </Button>
                          )}
                        </div>
                      </div>
                      {example && (
                        <div className="ml-5 mt-2">
                          <Card className="border-primary/15 dark:border-primary/25">
                            <CardContent className="p-3 space-y-2">
                              <p className="text-[10px] font-medium uppercase tracking-wide text-primary">{example.scenario}</p>
                              <div className="space-y-1.5">
                                {example.conversation.map((turn, tIdx) => (
                                  <div
                                    key={tIdx}
                                    className={`flex ${turn.speaker === "Employee" ? "justify-end" : "justify-start"}`}
                                    data-testid={`tp-example-turn-${idx}-${tIdx}`}
                                  >
                                    <div className="max-w-[85%]">
                                      <span className={`text-[9px] font-medium uppercase tracking-wide text-muted-foreground ${turn.speaker === "Employee" ? "text-right block" : ""}`}>
                                        {turn.speaker}
                                      </span>
                                      <div className={`rounded-md px-2.5 py-1.5 text-xs leading-relaxed ${
                                        turn.speaker === "Employee"
                                          ? "bg-muted text-foreground"
                                          : "bg-primary/10 text-foreground dark:bg-primary/15"
                                      }`}>
                                        {turn.message}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                              {example.phaseNotes && (
                                <p className="text-[10px] text-muted-foreground italic mt-1">{example.phaseNotes}</p>
                              )}
                            </CardContent>
                          </Card>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div data-testid="section-guide-examples">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="h-4 w-4 text-primary shrink-0" />
                <h4 className="text-xs font-semibold uppercase tracking-wide">Examples</h4>
              </div>
              <div className="space-y-2">
                {guideData.examples.map((example, idx) => (
                  <Card key={idx} className="border-primary/15 dark:border-primary/25" data-testid={`card-guide-example-${idx}`}>
                    <CardContent className="p-3">
                      <p className="text-xs font-semibold mb-1">{example.label}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{example.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div data-testid="section-guide-checklist">
              <div className="flex items-center gap-2 mb-2">
                <ListChecks className="h-4 w-4 text-primary shrink-0" />
                <h4 className="text-xs font-semibold uppercase tracking-wide">
                  Checklist ({checkedItems.size}/{guideData.checklist.length})
                </h4>
              </div>
              <div className="space-y-2">
                {guideData.checklist.map((item, idx) => {
                  const exKey = `checklist-${idx}`;
                  const example = checklistExamples[idx];
                  const isExLoading = loadingExamples.has(exKey);
                  return (
                    <div key={idx} data-testid={`checklist-item-${idx}`}>
                      <button
                        onClick={() => toggleCheck(idx)}
                        className="flex items-start gap-2 w-full text-left rounded-md p-2 hover-elevate"
                      >
                        {checkedItems.has(idx) ? (
                          <CheckSquare className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        ) : (
                          <Square className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm leading-snug ${checkedItems.has(idx) ? "line-through text-muted-foreground" : ""}`}>
                            {item.item}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.detail}</p>
                        </div>
                      </button>
                      {!example && (
                        <div className="ml-8 mt-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-auto py-0.5 px-1.5 text-[10px] text-primary"
                            onClick={(e) => { e.stopPropagation(); fetchItemExample(item.item + ": " + item.detail, "checklist", idx); }}
                            disabled={isExLoading}
                            data-testid={`button-gen-cl-example-${idx}`}
                          >
                            {isExLoading ? (
                              <Loader2 className="h-3 w-3 animate-spin mr-1" />
                            ) : (
                              <Sparkles className="h-3 w-3 mr-1" />
                            )}
                            {isExLoading ? "Generating..." : "Show Example"}
                          </Button>
                        </div>
                      )}
                      {example && (
                        <div className="ml-8 mt-1.5">
                          <Card className="border-primary/15 dark:border-primary/25">
                            <CardContent className="p-3 space-y-2">
                              <p className="text-[10px] font-medium uppercase tracking-wide text-primary">{example.scenario}</p>
                              <div className="space-y-1.5">
                                {example.conversation.map((turn, tIdx) => (
                                  <div
                                    key={tIdx}
                                    className={`flex ${turn.speaker === "Employee" ? "justify-end" : "justify-start"}`}
                                    data-testid={`cl-example-turn-${idx}-${tIdx}`}
                                  >
                                    <div className="max-w-[85%]">
                                      <span className={`text-[9px] font-medium uppercase tracking-wide text-muted-foreground ${turn.speaker === "Employee" ? "text-right block" : ""}`}>
                                        {turn.speaker}
                                      </span>
                                      <div className={`rounded-md px-2.5 py-1.5 text-xs leading-relaxed ${
                                        turn.speaker === "Employee"
                                          ? "bg-muted text-foreground"
                                          : "bg-primary/10 text-foreground dark:bg-primary/15"
                                      }`}>
                                        {turn.message}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                              {example.phaseNotes && (
                                <p className="text-[10px] text-muted-foreground italic mt-1">{example.phaseNotes}</p>
                              )}
                            </CardContent>
                          </Card>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {guideData.references.length > 0 && (
              <div data-testid="section-guide-references">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpenCheck className="h-4 w-4 text-muted-foreground shrink-0" />
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Related Criteria</h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {guideData.references.map((ref, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="text-xs no-default-active-elevate"
                      data-testid={`badge-guide-reference-${idx}`}
                    >
                      {ref}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`${msg.role === "user" ? "flex justify-end" : ""}`}
            data-testid={`guide-message-${idx}`}
          >
            <div
              className={`rounded-md px-3 py-2.5 text-sm ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground max-w-[85%]"
                  : "bg-muted"
              }`}
            >
              {msg.role === "assistant" ? (
                <div className="prose prose-sm dark:prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{msg.content}</p>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground px-3 py-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{!hasContent ? "Preparing discussion guide..." : "Thinking..."}</span>
          </div>
        )}
      </div>

      {hasContent && (
        <form
          onSubmit={(e) => { e.preventDefault(); askFollowUp(); }}
          className="flex items-center gap-2 p-4 border-t"
        >
          <Input
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
            placeholder="Ask a follow-up question..."
            disabled={isLoading}
            className="flex-1 text-sm"
            data-testid="input-guide-followup"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!followUp.trim() || isLoading}
            data-testid="button-send-guide-followup"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      )}
    </div>
  );
}

function EvaluationCriteriaTab({
  category,
  selectedCriterion,
  setSelectedCriterion,
}: {
  category: string;
  selectedCriterion: SelectedCriterion | null;
  setSelectedCriterion: (c: SelectedCriterion | null) => void;
}) {
  const { toast } = useToast();

  const { data: frameworkData, isLoading } = useQuery<ExcelData | null>({
    queryKey: ["/api/framework"],
  });

  const { data: phasesResponse } = useQuery<{ success: boolean; data: CustomPhaseWithValues[] }>({
    queryKey: ["/api/custom-phases"],
  });

  const customPhases = phasesResponse?.data ?? [];

  const { data: bryteStatusResponse } = useQuery<{ success: boolean; criterionKeys: string[] }>({
    queryKey: ["/api/bryte-examples/status"],
  });
  const bryteExampleKeys = new Set(bryteStatusResponse?.criterionKeys ?? []);

  const { data: discussionFlagsResponse } = useQuery<{ success: boolean; data: { criterionKey: string; flagged: boolean }[] }>({
    queryKey: ["/api/discussion-flags", category],
    queryFn: () => fetch(`/api/discussion-flags/${encodeURIComponent(category)}`).then(r => r.json()),
  });
  const discussionFlagSet = new Set(
    (discussionFlagsResponse?.data ?? []).filter(f => f.flagged).map(f => f.criterionKey)
  );

  const toggleDiscussionFlagMutation = useMutation({
    mutationFn: ({ criterionKey }: { criterionKey: string }) =>
      apiRequest("POST", "/api/discussion-flags/toggle", { criterionKey, category }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/discussion-flags", category] });
    },
  });

  const [showAddCriterionForm, setShowAddCriterionForm] = useState(false);
  const [showAddSectionForm, setShowAddSectionForm] = useState(false);
  const [newCriterionName, setNewCriterionName] = useState("");
  const [newCriterionPhase1, setNewCriterionPhase1] = useState("");
  const [newCriterionGoal, setNewCriterionGoal] = useState("");
  const [newCriterionSource, setNewCriterionSource] = useState("document");
  const [newCriterionSubHeader, setNewCriterionSubHeader] = useState("");
  const [newSectionName, setNewSectionName] = useState("");

  const setValueMutation = useMutation({
    mutationFn: ({ phaseId, criterionKey, value }: { phaseId: string; criterionKey: string; value: string }) =>
      apiRequest("PUT", `/api/custom-phases/${phaseId}/values`, { criterionKey, value }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-phases"] });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteCustomPhaseMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/custom-phases/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-phases"] });
      toast({ title: "Phase removed" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const addCriterionMutation = useMutation({
    mutationFn: (data: { category: string; criterionName: string; phase1Value: string; goalValue: string; source: string; afterSubHeader?: string }) =>
      apiRequest("POST", "/api/framework/criteria", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/framework"] });
      setNewCriterionName("");
      setNewCriterionPhase1("");
      setNewCriterionGoal("");
      setNewCriterionSource("generated");
      setNewCriterionSubHeader("");
      setShowAddCriterionForm(false);
      toast({ title: "Criterion added" });
    },
    onError: (error) => {
      let description = "Something went wrong. Please try again.";
      try {
        const match = error.message.match(/^\d+:\s*(.+)$/);
        if (match) {
          const parsed = JSON.parse(match[1]);
          if (parsed.error) description = parsed.error;
        }
      } catch {}
      toast({ title: "Failed to add criterion", description, variant: "destructive" });
    },
  });

  const addSectionMutation = useMutation({
    mutationFn: (data: { category: string; sectionName: string }) =>
      apiRequest("POST", "/api/framework/section", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/framework"] });
      setNewSectionName("");
      setShowAddSectionForm(false);
      toast({ title: "Section added" });
    },
    onError: (error) => {
      let description = "Something went wrong. Please try again.";
      try {
        const match = error.message.match(/^\d+:\s*(.+)$/);
        if (match) {
          const parsed = JSON.parse(match[1]);
          if (parsed.error) description = parsed.error;
        }
      } catch {}
      toast({ title: "Failed to add section", description, variant: "destructive" });
    },
  });

  const deleteCriterionMutation = useMutation({
    mutationFn: (data: { category: string; criterionName: string }) =>
      apiRequest("POST", "/api/framework/criteria/delete", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/framework"] });
      toast({ title: "Criterion removed" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateCriterionMutation = useMutation({
    mutationFn: (data: { category: string; originalName: string; updates: { criterionName?: string; phase1Value?: string; goalValue?: string } }) =>
      apiRequest("POST", "/api/framework/criteria/update", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/framework"] });
      setEditingRowIndex(null);
      setEditDraft({});
      toast({ title: "Criterion updated" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const [editingRowIndex, setEditingRowIndex] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<{ criterionName?: string; phase1Value?: string; goalValue?: string; phaseValues?: Record<string, string> }>({});

  const filteredRows = useMemo(() => {
    if (!frameworkData?.rows) return [];
    const sectionHeaders = new Set(PRINCIPLE_CATEGORIES as readonly string[]);
    let capturing = false;
    const result: typeof frameworkData.rows = [];

    for (const row of frameworkData.rows) {
      const label = row["__EMPTY"] as string | undefined;
      if (label && sectionHeaders.has(label)) {
        if (label === category) {
          capturing = true;
          continue;
        } else if (capturing) {
          break;
        }
      }
      if (capturing && label) {
        result.push(row);
      }
    }
    return result;
  }, [frameworkData, category]);

  const subHeaders = useMemo(() => {
    return filteredRows
      .filter((row) => {
        const p1 = row["Phase 1 (R105)"] as string | undefined;
        const goal = row["Goal"] as string | undefined;
        return (!p1 || p1 === "") && (!goal || goal === "");
      })
      .map((row) => row["__EMPTY"] as string);
  }, [filteredRows]);

  if (isLoading) {
    return (
      <div className="space-y-2" data-testid="skeleton-criteria">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (!frameworkData || filteredRows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-8 text-center" data-testid="text-no-criteria">
        No evaluation criteria available
      </p>
    );
  }

  function isSubHeader(row: Record<string, unknown>) {
    const phase1 = row["Phase 1 (R105)"] as string | undefined;
    const goal = row["Goal"] as string | undefined;
    return (!phase1 || phase1 === "") && (!goal || goal === "");
  }

  function phaseClass(value: string | undefined) {
    if (value && value.startsWith("\u274c")) return "text-destructive/70";
    return "text-black";
  }

  function criterionKey(row: Record<string, unknown>) {
    return `${category}::${row["__EMPTY"] as string}`;
  }

  return (
    <div className="space-y-4" data-testid="tab-evaluation-criteria">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <ManagePhasesDialog customPhases={customPhases} />
        <div className="flex items-center gap-2 ml-auto flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => { setShowAddSectionForm(!showAddSectionForm); setShowAddCriterionForm(false); }}
            data-testid="button-add-section"
          >
            <Plus className="h-4 w-4 mr-1" />
            New Section
          </Button>
          <Button
            size="sm"
            onClick={() => { setShowAddCriterionForm(!showAddCriterionForm); setShowAddSectionForm(false); }}
            data-testid="button-add-criterion"
          >
            <Plus className="h-4 w-4 mr-1" />
            New Criterion
          </Button>
        </div>
      </div>
      {showAddSectionForm && (
        <Card data-testid="card-add-section-form">
          <CardContent className="space-y-3 py-4">
            <p className="text-sm font-medium">Add a new section to {category}</p>
            <Input
              value={newSectionName}
              onChange={(e) => setNewSectionName(e.target.value)}
              placeholder="Section name (e.g. Response Formatting)"
              data-testid="input-new-section-name"
            />
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                onClick={() => {
                  if (newSectionName.trim()) {
                    addSectionMutation.mutate({ category, sectionName: newSectionName.trim() });
                  }
                }}
                disabled={!newSectionName.trim() || addSectionMutation.isPending}
                data-testid="button-submit-section"
              >
                {addSectionMutation.isPending ? "Adding..." : "Add Section"}
              </Button>
              <Button variant="outline" onClick={() => { setShowAddSectionForm(false); setNewSectionName(""); }} data-testid="button-cancel-section">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      {showAddCriterionForm && (
        <Card data-testid="card-add-criterion-form">
          <CardContent className="space-y-3 py-4">
            <p className="text-sm font-medium">Add a new criterion to {category}</p>
            <Input
              value={newCriterionName}
              onChange={(e) => setNewCriterionName(e.target.value)}
              placeholder="Criterion name"
              data-testid="input-new-criterion-name"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                value={newCriterionPhase1}
                onChange={(e) => setNewCriterionPhase1(e.target.value)}
                placeholder="Phase 1 (R105) value"
                data-testid="input-new-criterion-phase1"
              />
              <Input
                value={newCriterionGoal}
                onChange={(e) => setNewCriterionGoal(e.target.value)}
                placeholder="Goal value"
                data-testid="input-new-criterion-goal"
              />
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {subHeaders.length > 0 && (
                <Select value={newCriterionSubHeader} onValueChange={setNewCriterionSubHeader}>
                  <SelectTrigger className="w-[200px]" data-testid="select-new-criterion-subheader">
                    <SelectValue placeholder="Add under section (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__end__">End of category</SelectItem>
                    {subHeaders.map((sh) => (
                      <SelectItem key={sh} value={sh}>{sh}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                onClick={() => {
                  if (newCriterionName.trim()) {
                    addCriterionMutation.mutate({
                      category,
                      criterionName: newCriterionName.trim(),
                      phase1Value: newCriterionPhase1.trim(),
                      goalValue: newCriterionGoal.trim(),
                      source: newCriterionSource,
                      afterSubHeader: newCriterionSubHeader && newCriterionSubHeader !== "__end__" ? newCriterionSubHeader : undefined,
                    });
                  }
                }}
                disabled={!newCriterionName.trim() || addCriterionMutation.isPending}
                data-testid="button-submit-criterion"
              >
                {addCriterionMutation.isPending ? "Adding..." : "Add Criterion"}
              </Button>
              <Button variant="outline" onClick={() => { setShowAddCriterionForm(false); setNewCriterionName(""); setNewCriterionPhase1(""); setNewCriterionGoal(""); }} data-testid="button-cancel-criterion">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="py-3.5 pr-1 pl-3 w-[32px]" />
              <th className="text-left py-2 pr-4 font-medium min-w-[200px]">Criteria</th>
              <th className="text-left py-2 font-medium whitespace-nowrap pl-[8px] pr-[8px]">Example</th>
              <th className="text-left py-2 pr-4 font-medium min-w-[200px]">R105</th>
              {customPhases.map((phase) => (
                <th key={phase.id} className="text-left py-2 pr-4 font-medium min-w-[180px]">
                  <div className="flex items-center gap-1">
                    <span>{phase.name}</span>
                    <button
                      className="inline-flex items-center justify-center rounded-sm opacity-40 hover:opacity-100 hover:text-destructive transition-opacity ml-1 shrink-0"
                      onClick={() => deleteCustomPhaseMutation.mutate(phase.id)}
                      data-testid={`button-delete-phase-col-${phase.id}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </th>
              ))}
              <th className="text-left py-2 font-medium min-w-[200px]">Goal</th>
              <th className="py-3.5 w-[32px]" />
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row, i) => {
              const label = row["__EMPTY"] as string;
              const p1 = (row["Phase 1 (R105)"] as string) ?? "";
              const goal = (row["Goal"] as string) ?? "";
              const source = (row["source"] as string) ?? "";
              const subHeader = isSubHeader(row);
              const key = criterionKey(row);
              const isSelected = selectedCriterion?.criterionName === label;
              const hasBryteExample = bryteExampleKeys.has(key);
              const isEditing = editingRowIndex === i;

              const handleStartEdit = () => {
                setEditingRowIndex(i);
                const currentPhaseValues: Record<string, string> = {};
                customPhases.forEach((phase) => {
                  currentPhaseValues[phase.id] = phase.values[key] ?? "";
                });
                setEditDraft({ criterionName: label, phase1Value: p1, goalValue: goal, phaseValues: currentPhaseValues });
              };

              const handleCancelEdit = () => {
                setEditingRowIndex(null);
                setEditDraft({});
              };

              const handleSaveEdit = () => {
                const updates: { criterionName?: string; phase1Value?: string; goalValue?: string } = {};
                if (editDraft.criterionName !== undefined && editDraft.criterionName !== label) updates.criterionName = editDraft.criterionName;
                if (editDraft.phase1Value !== undefined && editDraft.phase1Value !== p1) updates.phase1Value = editDraft.phase1Value;
                if (editDraft.goalValue !== undefined && editDraft.goalValue !== goal) updates.goalValue = editDraft.goalValue;

                if (editDraft.phaseValues) {
                  customPhases.forEach((phase) => {
                    const originalVal = phase.values[key] ?? "";
                    const draftVal = editDraft.phaseValues?.[phase.id] ?? "";
                    if (draftVal !== originalVal) {
                      setValueMutation.mutate({ phaseId: phase.id, criterionKey: key, value: draftVal.trim() });
                    }
                  });
                }

                if (Object.keys(updates).length > 0) {
                  updateCriterionMutation.mutate({ category, originalName: label, updates });
                } else {
                  handleCancelEdit();
                }
              };

              return (
                <tr
                  key={i}
                  className={`group ${
                    subHeader
                      ? "font-semibold bg-muted/50"
                      : isEditing
                        ? "bg-accent/30"
                        : isSelected
                          ? "bg-accent/50"
                          : "hover-elevate"
                  }`}
                  data-testid={`row-criteria-${i}`}
                >
                  <td className="py-3.5 pr-1 pl-3 align-top">
                    {!subHeader && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => toggleDiscussionFlagMutation.mutate({ criterionKey: key })}
                            className="p-0 border-0 bg-transparent cursor-pointer"
                            data-testid={`button-discussion-flag-${i}`}
                          >
                            <MessageCircle
                              className={`h-4 w-4 ${discussionFlagSet.has(key) ? "text-red-500 fill-red-500" : "text-muted-foreground"}`}
                            />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                          <p>{discussionFlagSet.has(key) ? "Needs discussion — click to unflag" : "Click to flag for discussion"}</p>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </td>
                  <td className="py-3.5 pr-4 align-top">
                    {isEditing ? (
                      <Input
                        value={editDraft.criterionName ?? ""}
                        onChange={(e) => setEditDraft((d) => ({ ...d, criterionName: e.target.value }))}
                        className="h-7 text-xs"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Escape") handleCancelEdit();
                        }}
                        data-testid="input-edit-criterion-name"
                      />
                    ) : label}
                  </td>
                  <td className="py-3.5 pl-[16px] pr-[16px] align-top">
                    {!subHeader && label !== "Track which agents have been visited" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0"
                        onClick={() =>
                          setSelectedCriterion(
                            isSelected
                              ? null
                              : { criterionName: label, category, phase1Value: p1, goalValue: goal }
                          )
                        }
                        data-testid={`button-example-${label}`}
                      >
                        {hasBryteExample ? (
                          <BookOpen className={`h-4 w-4 ${isSelected ? "text-primary" : "text-chart-2"}`} />
                        ) : (
                          <BookMarked className={`h-4 w-4 ${isSelected ? "text-primary" : "text-purple-500"}`} />
                        )}
                      </Button>
                    )}
                  </td>
                  {subHeader ? (
                    <>
                      <td className="py-3.5 pr-4" />
                      {customPhases.map((phase) => (
                        <td key={phase.id} className="py-3.5 pr-4" />
                      ))}
                      <td className="py-3.5" />
                      <td className="py-3.5">
                        <div className="invisible group-hover:visible">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 shrink-0"
                                onClick={() => {
                                  if (window.confirm(`Remove section "${label}"?`)) {
                                    deleteCriterionMutation.mutate({ category, criterionName: label });
                                  }
                                }}
                                data-testid={`button-delete-section-${label}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Remove section</TooltipContent>
                          </Tooltip>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className={`py-2 pr-4 align-top ${isEditing ? "" : phaseClass(p1)}`}>
                        {isEditing ? (
                          <Input
                            value={editDraft.phase1Value ?? ""}
                            onChange={(e) => setEditDraft((d) => ({ ...d, phase1Value: e.target.value }))}
                            className="h-7 text-xs"
                            onKeyDown={(e) => {
                              if (e.key === "Escape") handleCancelEdit();
                            }}
                            data-testid="input-edit-phase1"
                          />
                        ) : p1}
                      </td>
                      {customPhases.map((phase) => {
                        const val = phase.values[key] ?? "";
                        return (
                          <td key={phase.id} className="py-3.5 pr-4 align-top">
                            {isEditing ? (
                              <Input
                                value={editDraft.phaseValues?.[phase.id] ?? ""}
                                onChange={(e) =>
                                  setEditDraft((d) => ({
                                    ...d,
                                    phaseValues: { ...d.phaseValues, [phase.id]: e.target.value },
                                  }))
                                }
                                className="h-7 text-xs"
                                onKeyDown={(e) => {
                                  if (e.key === "Escape") handleCancelEdit();
                                  if (e.key === "Enter") handleSaveEdit();
                                }}
                                data-testid={`input-edit-phase-${phase.id}`}
                              />
                            ) : (
                              <EditablePhaseCell
                                value={val}
                                onSave={(value) =>
                                  setValueMutation.mutate({
                                    phaseId: phase.id,
                                    criterionKey: key,
                                    value,
                                  })
                                }
                              />
                            )}
                          </td>
                        );
                      })}
                      <td className={`py-2 align-top ${isEditing ? "" : phaseClass(goal)}`}>
                        {isEditing ? (
                          <Input
                            value={editDraft.goalValue ?? ""}
                            onChange={(e) => setEditDraft((d) => ({ ...d, goalValue: e.target.value }))}
                            className="h-7 text-xs"
                            onKeyDown={(e) => {
                              if (e.key === "Escape") handleCancelEdit();
                              if (e.key === "Enter") handleSaveEdit();
                            }}
                            data-testid="input-edit-goal"
                          />
                        ) : goal}
                      </td>
                      <td className="py-3.5 align-top">
                        <div className={`flex items-center gap-0.5 ${isEditing ? "" : "invisible group-hover:visible"}`}>
                          {isEditing ? (
                            <>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 shrink-0"
                                    onClick={handleSaveEdit}
                                    disabled={updateCriterionMutation.isPending}
                                    data-testid="button-save-edit"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Save</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 shrink-0"
                                    onClick={handleCancelEdit}
                                    data-testid="button-cancel-edit"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Cancel</TooltipContent>
                              </Tooltip>
                            </>
                          ) : (
                            <>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 shrink-0"
                                    onClick={handleStartEdit}
                                    data-testid={`button-edit-criterion-${label}`}
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Edit criterion</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 shrink-0"
                                    onClick={() => {
                                      if (window.confirm(`Remove criterion "${label}"?`)) {
                                        deleteCriterionMutation.mutate({ category, criterionName: label });
                                      }
                                    }}
                                    data-testid={`button-delete-criterion-${label}`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Remove criterion</TooltipContent>
                              </Tooltip>
                            </>
                          )}
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EditablePhaseCell({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const handleSave = () => {
    if (draft !== value && draft.trim()) {
      onSave(draft.trim());
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="h-7 text-xs"
          autoFocus
          onBlur={handleSave}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSave();
            }
            if (e.key === "Escape") {
              setDraft(value);
              setEditing(false);
            }
          }}
          data-testid="input-phase-value"
        />
      </div>
    );
  }

  return (
    <span
      className="cursor-pointer text-muted-foreground hover:text-foreground transition-colors block min-h-[1.5rem]"
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      data-testid="text-phase-value"
    >
      {value || "—"}
    </span>
  );
}

export default function PrinciplePage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug ?? "";
  const category = slugToCategory(slug);
  const Icon = category ? getCategoryIcon(category) : MessageCircle;
  const [selectedCriterion, setSelectedCriterion] = useState<SelectedCriterion | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<SelectedQuestion | null>(null);

  const handleSelectCriterion = (c: SelectedCriterion | null) => {
    setSelectedCriterion(c);
    if (c) setSelectedQuestion(null);
  };

  const handleSelectQuestion = (q: SelectedQuestion | null) => {
    setSelectedQuestion(q);
    if (q) setSelectedCriterion(null);
  };

  const hasPanelOpen = selectedCriterion !== null || selectedQuestion !== null;

  if (!category) {
    return (
      <div className="flex-1 overflow-y-auto p-6 space-y-4" data-testid="page-principle-not-found">
        <Link href="/" data-testid="link-back-dashboard">
          <span className="text-sm text-muted-foreground cursor-pointer">
            <ArrowLeft className="h-4 w-4 inline mr-1" />
            Back to Dashboard
          </span>
        </Link>
        <p className="text-sm text-muted-foreground">Category not found.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden" data-testid="page-principle">
      <div
        className="flex-1 overflow-y-auto p-6 space-y-6 min-w-0 transition-[margin] duration-200"
        style={hasPanelOpen ? { marginRight: "400px" } : undefined}
      >
        <Link href="/" data-testid="link-back-dashboard">
          <span className="text-sm text-muted-foreground cursor-pointer inline-flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Icon className="h-6 w-6 text-muted-foreground" data-testid="icon-principle" />
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-principle-title">
            {category}
          </h1>
        </div>

        <Tabs defaultValue={(() => { const tab = new URLSearchParams(window.location.search).get("tab"); if (tab === "alignment") return "alignment"; if (tab === "analysis") return "analysis"; return "criteria"; })()} data-testid="tabs-principle">
          <TabsList data-testid="tabs-list">
            <TabsTrigger value="criteria" data-testid="tab-trigger-criteria">
              Evaluation Criteria
            </TabsTrigger>
            <TabsTrigger value="alignment" data-testid="tab-trigger-alignment">
              Alignment Questions
            </TabsTrigger>
            <TabsTrigger value="analysis" data-testid="tab-trigger-analysis">
              Analysis
            </TabsTrigger>
          </TabsList>

          <TabsContent value="criteria" className="mt-4">
            <EvaluationCriteriaTab
              category={category}
              selectedCriterion={selectedCriterion}
              setSelectedCriterion={handleSelectCriterion}
            />
          </TabsContent>

          <TabsContent value="alignment" className="mt-4">
            <AlignmentQuestionsTab
              category={category}
              selectedQuestion={selectedQuestion}
              setSelectedQuestion={handleSelectQuestion}
            />
          </TabsContent>

          <TabsContent value="analysis" className="mt-4">
            <AnalysisTab category={category} />
          </TabsContent>

        </Tabs>
      </div>

      {selectedCriterion && (
        <ExamplePanel
          criterion={selectedCriterion}
          onClose={() => setSelectedCriterion(null)}
        />
      )}

      {selectedQuestion && (
        <QuestionGuidePanel
          question={selectedQuestion}
          onClose={() => setSelectedQuestion(null)}
        />
      )}
    </div>
  );
}
