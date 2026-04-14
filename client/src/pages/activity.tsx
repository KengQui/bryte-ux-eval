import { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { getTopicById } from "@/lib/discussion-data";
import type { TopicConfig, Scenario, AgreeDisagreeStatement, ReferenceDisplay, ScenarioMatching } from "@/lib/discussion-data";
import type { ActivitySticker, ActivityReaction, ActivityChecklistItem, ActivityScenarioVote } from "@shared/schema";
import { SectionBoard } from "@/components/activity/section-board";
import { ScenarioCard } from "@/components/activity/scenario-card";
import { AgreeDisagreeCard } from "@/components/activity/agree-disagree-card";
import { ReferenceDisplayCard } from "@/components/activity/reference-display-card";
import { ScenarioMatchingCard } from "@/components/activity/scenario-matching-card";
import { UserNameDialog } from "@/components/activity/user-name-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { ArrowLeft, Download, UserCircle, ChevronLeft, ChevronRight, Layers, MessageSquareText, Eye, Shuffle, ClipboardList, CheckSquare, Square } from "lucide-react";

type Activity =
  | { type: "scenario"; data: Scenario }
  | { type: "agree-disagree"; data: AgreeDisagreeStatement }
  | { type: "reference-display"; data: ReferenceDisplay }
  | { type: "scenario-matching"; data: ScenarioMatching };

interface QuestionPage {
  talkingPoint: { id: string; number: number; text: string };
  activities: Activity[];
}

function buildPages(topic: TopicConfig): QuestionPage[] {
  return topic.talkingPoints.map((tp) => {
    const activities: Activity[] = [];
    for (const sm of topic.scenarioMatchings || []) {
      if (sm.relatedTalkingPointId === tp.id) {
        activities.push({ type: "scenario-matching", data: sm });
      }
    }
    for (const s of topic.scenarios) {
      if (s.relatedTalkingPointId === tp.id) {
        activities.push({ type: "scenario", data: s });
      }
    }
    for (const ref of topic.referenceDisplays || []) {
      if (ref.relatedTalkingPointId === tp.id) {
        activities.push({ type: "reference-display", data: ref });
      }
    }
    for (const ad of topic.agreeDisagreeStatements) {
      if (ad.relatedTalkingPointId === tp.id) {
        activities.push({ type: "agree-disagree", data: ad });
      }
    }
    return { talkingPoint: tp, activities };
  });
}

function getOrCreateUserId(): string {
  let id = localStorage.getItem("discussion-user-id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("discussion-user-id", id);
  }
  return id;
}

export default function ActivityPage() {
  const params = useParams<{ topicId: string }>();
  const topic = getTopicById(params.topicId ?? "");
  const [currentUser, setCurrentUser] = useState<string>("");
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [showNameDialog, setShowNameDialog] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  const pages = useMemo(() => (topic ? buildPages(topic) : []), [topic]);

  useEffect(() => {
    const storedName = localStorage.getItem("discussion-user");
    const userId = getOrCreateUserId();
    setCurrentUserId(userId);
    if (storedName) {
      setCurrentUser(storedName);
    } else {
      setShowNameDialog(true);
    }
  }, []);

  const handleNameSubmit = (name: string) => {
    setCurrentUser(name);
    localStorage.setItem("discussion-user", name);
    setShowNameDialog(false);
  };

  const POLL_INTERVAL = 3000;

  const stickersQuery = useQuery<ActivitySticker[]>({
    queryKey: ["/api/activity/stickers"],
    refetchInterval: POLL_INTERVAL,
  });

  const reactionsQuery = useQuery<ActivityReaction[]>({
    queryKey: ["/api/activity/reactions"],
    refetchInterval: POLL_INTERVAL,
  });

  const votesQuery = useQuery<ActivityScenarioVote[]>({
    queryKey: ["/api/activity/votes"],
    refetchInterval: POLL_INTERVAL,
  });

  const checklistQuery = useQuery<ActivityChecklistItem[]>({
    queryKey: ["/api/activity/checklist", topic?.id],
    queryFn: async () => {
      const res = await fetch(`/api/activity/checklist?topicId=${topic?.id}`);
      if (!res.ok) throw new Error("Failed to fetch checklist");
      return res.json();
    },
    enabled: !!topic,
    refetchInterval: POLL_INTERVAL,
  });

  useEffect(() => {
    if (topic && checklistQuery.data && checklistQuery.data.length === 0) {
      apiRequest("POST", `/api/activity/seed-checklist/${topic.id}`).then(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/activity/checklist", topic.id] });
      });
    }
  }, [topic, checklistQuery.data]);

  useEffect(() => {
    if (topic && stickersQuery.data) {
      const topicSectionIds = new Set([
        ...topic.scenarios.map((s) => s.id),
        ...topic.agreeDisagreeStatements.map((a) => a.id),
        ...(topic.referenceDisplays || []).map((r) => r.id),
        ...(topic.scenarioMatchings || []).map((sm) => sm.id),
        ...(topic.scenarioMatchings || []).flatMap((sm) => sm.debriefPrompts?.map((dp) => dp.id) || []),
        ...topic.talkingPoints.map((tp) => tp.id),
      ]);
      const topicStickers = stickersQuery.data.filter((s) => topicSectionIds.has(s.sectionId));
      if (topicStickers.length === 0) {
        apiRequest("POST", `/api/activity/seed-stickers/${topic.id}`).then(() => {
          queryClient.invalidateQueries({ queryKey: ["/api/activity/stickers"] });
        });
      }
    }
  }, [topic, stickersQuery.data]);

  const addStickerMutation = useMutation({
    mutationFn: (data: { sectionId: string; content: string; authorName: string; authorId: string; color: string }) =>
      apiRequest("POST", "/api/activity/stickers", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activity/stickers"] });
    },
  });

  const deleteStickerMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/activity/stickers/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activity/stickers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activity/reactions"] });
    },
  });

  const addReactionMutation = useMutation({
    mutationFn: (data: { stickerId: string; type: string; authorName: string; authorId: string }) =>
      apiRequest("POST", "/api/activity/reactions", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activity/reactions"] });
    },
  });

  const voteMutation = useMutation({
    mutationFn: (data: { scenarioId: string; optionId: string; authorName: string; authorId: string; reason?: string | null }) =>
      apiRequest("POST", "/api/activity/votes", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activity/votes"] });
    },
  });

  const toggleChecklistMutation = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      apiRequest("PATCH", `/api/activity/checklist/${id}`, { completed }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activity/checklist", topic?.id] });
    },
  });

  if (!topic) {
    return (
      <div className="p-6 space-y-4" data-testid="activity-not-found">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover-elevate rounded px-2 py-1">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <p className="text-center text-muted-foreground">Activity not found.</p>
      </div>
    );
  }

  const isLoading = stickersQuery.isLoading || reactionsQuery.isLoading || votesQuery.isLoading || checklistQuery.isLoading;

  const handleAddSticker = (data: { sectionId: string; content: string; authorName: string; color: string }) => {
    addStickerMutation.mutate({ ...data, authorName: currentUser, authorId: currentUserId });
  };

  const handleAddReaction = (stickerId: string, type: string) => {
    addReactionMutation.mutate({ stickerId, type, authorName: currentUser, authorId: currentUserId });
  };

  const handleDeleteSticker = (stickerId: string) => {
    deleteStickerMutation.mutate(stickerId);
  };

  const handleVote = (scenarioId: string, optionId: string, reason?: string) => {
    voteMutation.mutate({ scenarioId, optionId, authorName: currentUser, authorId: currentUserId, reason: reason || null });
  };

  const handleToggleChecklist = (id: string, completed: boolean) => {
    toggleChecklistMutation.mutate({ id, completed });
  };

  const handleExport = () => {
    window.open(`/api/activity/export/${topic.id}`, "_blank");
  };

  const stickers = stickersQuery.data || [];
  const reactions = reactionsQuery.data || [];
  const votes = votesQuery.data || [];
  const checklistItems = checklistQuery.data || [];

  const totalSlides = pages.length;
  const page = pages[currentPage] || null;
  const canGoPrev = currentPage > 0;
  const canGoNext = currentPage < totalSlides - 1;

  const categorySlug = topic.category.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-");

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 max-w-4xl mx-auto" data-testid="activity-loading">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-24 rounded-md" />
        <Skeleton className="h-40 rounded-md" />
        <Skeleton className="h-32 rounded-md" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-4xl mx-auto" data-testid="activity-page">
      <UserNameDialog open={showNameDialog} onSubmit={handleNameSubmit} />
      <Link
        href={`/principle/${categorySlug}?tab=alignment`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover-elevate rounded px-2 py-1"
        data-testid="link-back-to-category"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Alignment Questions
      </Link>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1 min-w-0">
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-activity-title">{topic.title}</h1>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Badge variant="outline" className="no-default-active-elevate">{topic.category}</Badge>
            {currentUser && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <UserCircle className="w-3.5 h-3.5" />
                <span data-testid="text-current-user">{currentUser}</span>
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                data-testid="button-checklist-dropdown"
              >
                <ClipboardList className="w-4 h-4 mr-2" />
                Checklist
                {checklistItems.length > 0 && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    {checklistItems.filter((i) => i.completed).length}/{checklistItems.length}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-3 space-y-1" data-testid="checklist-dropdown-content">
              {checklistItems.length > 0 && (
                <div className="h-1.5 rounded-full bg-muted mb-3 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400 transition-all duration-500"
                    style={{ width: `${checklistItems.length > 0 ? (checklistItems.filter((i) => i.completed).length / checklistItems.length) * 100 : 0}%` }}
                    data-testid="checklist-progress"
                  />
                </div>
              )}
              {[...checklistItems].sort((a, b) => a.orderIndex - b.orderIndex).map((item) => (
                <button
                  key={item.id}
                  className="flex items-start gap-3 w-full text-left px-2 py-1.5 rounded-md hover:bg-accent transition-colors"
                  onClick={() => handleToggleChecklist(item.id, !item.completed)}
                  data-testid={`checklist-item-${item.id}`}
                >
                  {item.completed ? (
                    <CheckSquare className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  )}
                  <span
                    className={`text-sm leading-relaxed ${
                      item.completed ? "line-through text-muted-foreground" : ""
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              ))}
              {checklistItems.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-2">No checklist items</p>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="outline"
            onClick={handleExport}
            data-testid="button-export-activity"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>
      <div className="rounded-md border bg-muted/30 p-4" data-testid="activity-overview">
        <p className="text-[#4c4c4c] text-[12px]">{topic.overview}</p>
      </div>
      {page && (
        <div className="space-y-8">
          <div className="flex items-start gap-3" data-testid={`question-${page.talkingPoint.id}`}>
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground shrink-0 mt-0.5">
              <span className="text-sm font-bold">{page.talkingPoint.number}</span>
            </div>
            <p className="font-medium pt-1 text-[16px]">{page.talkingPoint.text}</p>
          </div>

          {page.activities.length > 0 ? (
            <div className="space-y-10">
              {page.activities.map((activity, actIdx) => {
                const activityNumber = actIdx + 1;
                const activityId = activity.type === "scenario" ? activity.data.id : activity.data.id;

                return (
                  <div key={activityId} className="space-y-5" data-testid={`activity-${activityId}`}>
                    <h3 className="text-[14px] font-bold">Activity {activityNumber}{page.activities.length > 1 ? ` / ${page.activities.length}` : ''}{activity.data.activityTitle ? ` — ${activity.data.activityTitle}` : ''}</h3>
                    {activity.type === "scenario" && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5" />
                          Example Scenario
                        </p>
                        <ScenarioCard
                          scenario={activity.data}
                          votes={votes}
                          currentUser={currentUser}
                          currentUserId={currentUserId}
                          onVote={handleVote}
                        />
                      </div>
                    )}
                    {activity.type === "reference-display" && (
                      <ReferenceDisplayCard display={activity.data} />
                    )}
                    {activity.type === "scenario-matching" && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Shuffle className="w-3.5 h-3.5" />
                          Sort the Scenarios
                        </p>
                        <ScenarioMatchingCard
                          matching={activity.data}
                          votes={votes}
                          stickers={stickers}
                          currentUser={currentUser}
                          currentUserId={currentUserId}
                          onVote={handleVote}
                          onFeedback={(sectionId, content) => handleAddSticker({ sectionId, content, authorName: currentUser, color: "yellow" })}
                        />
                      </div>
                    )}
                    {activity.type === "agree-disagree" && (
                      <>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <MessageSquareText className="w-3.5 h-3.5" />
                          Agree or Disagree
                        </p>
                        <AgreeDisagreeCard
                          statement={activity.data}
                          votes={votes}
                          currentUser={currentUser}
                          currentUserId={currentUserId}
                          onVote={handleVote}
                        />
                      </>
                    )}
                    <SectionBoard
                      sectionId={activityId}
                      stickers={stickers}
                      reactions={reactions}
                      currentUser={currentUser}
                      currentUserId={currentUserId}
                      onAddSticker={handleAddSticker}
                      onAddReaction={handleAddReaction}
                      onDeleteSticker={handleDeleteSticker}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <SectionBoard
              sectionId={page.talkingPoint.id}
              stickers={stickers}
              reactions={reactions}
              currentUser={currentUser}
              currentUserId={currentUserId}
              onAddSticker={handleAddSticker}
              onAddReaction={handleAddReaction}
              onDeleteSticker={handleDeleteSticker}
            />
          )}
        </div>
      )}
      <div className="flex items-center justify-between gap-4 border-t pt-6">
        <Button
          variant="outline"
          disabled={!canGoPrev}
          onClick={() => setCurrentPage((p) => p - 1)}
          data-testid="button-prev-page"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Previous
        </Button>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalSlides }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentPage(idx)}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                idx === currentPage
                  ? "bg-primary"
                  : "bg-muted-foreground/30"
              }`}
              aria-label={`Go to question ${idx + 1}`}
              data-testid={`dot-page-${idx}`}
            />
          ))}
        </div>

        <Button
          variant="outline"
          disabled={!canGoNext}
          onClick={() => setCurrentPage((p) => p + 1)}
          data-testid="button-next-page"
        >
          Next
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
