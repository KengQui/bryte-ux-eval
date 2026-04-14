import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { getTopicByCategory } from "@/lib/discussion-data";
import type { TopicConfig, Scenario, AgreeDisagreeStatement, ReferenceDisplay } from "@/lib/discussion-data";
import type { ActivitySticker, ActivityReaction, ActivityScenarioVote } from "@shared/schema";
import { SectionBoard } from "./section-board";
import { ScenarioCard } from "./scenario-card";
import { AgreeDisagreeCard } from "./agree-disagree-card";
import { ReferenceDisplayCard } from "./reference-display-card";
import { UserNameDialog } from "./user-name-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, UserCircle, ChevronLeft, ChevronRight, Layers, MessageSquareText, Eye } from "lucide-react";

type Activity =
  | { type: "scenario"; data: Scenario }
  | { type: "agree-disagree"; data: AgreeDisagreeStatement }
  | { type: "reference-display"; data: ReferenceDisplay };

interface QuestionPage {
  talkingPoint: { id: string; number: number; text: string };
  activities: Activity[];
}

function buildPages(topic: TopicConfig): QuestionPage[] {
  return topic.talkingPoints.map((tp) => {
    const activities: Activity[] = [];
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

interface ActivityBoardTabProps {
  category: string;
}

export function ActivityBoardTab({ category }: ActivityBoardTabProps) {
  const topic = getTopicByCategory(category);
  const [currentUser, setCurrentUser] = useState<string>("");
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [showNameDialog, setShowNameDialog] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  const pages = useMemo(() => (topic ? buildPages(topic) : []), [topic]);

  const POLL_INTERVAL = 3000;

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
    mutationFn: (data: { scenarioId: string; optionId: string; authorName: string; authorId: string }) =>
      apiRequest("POST", "/api/activity/votes", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activity/votes"] });
    },
  });

  if (!topic) {
    return (
      <div className="text-center py-12 text-muted-foreground" data-testid="activity-no-topic">
        <p className="text-sm">No activity board available for this category yet.</p>
      </div>
    );
  }

  const isLoading = stickersQuery.isLoading || reactionsQuery.isLoading || votesQuery.isLoading;

  const handleAddSticker = (data: { sectionId: string; content: string; authorName: string; color: string }) => {
    addStickerMutation.mutate({ ...data, authorName: currentUser, authorId: currentUserId });
  };

  const handleAddReaction = (stickerId: string, type: string) => {
    addReactionMutation.mutate({ stickerId, type, authorName: currentUser, authorId: currentUserId });
  };

  const handleDeleteSticker = (stickerId: string) => {
    deleteStickerMutation.mutate(stickerId);
  };

  const handleVote = (scenarioId: string, optionId: string) => {
    voteMutation.mutate({ scenarioId, optionId, authorName: currentUser, authorId: currentUserId });
  };


  const handleExport = () => {
    window.open(`/api/activity/export/${topic.id}`, "_blank");
  };

  const stickers = stickersQuery.data || [];
  const reactions = reactionsQuery.data || [];
  const votes = votesQuery.data || [];
  const totalSlides = pages.length;
  const page = pages[currentPage];
  const canGoPrev = currentPage > 0;
  const canGoNext = currentPage < totalSlides - 1;

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="activity-board-loading">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-24 rounded-md" />
        <Skeleton className="h-40 rounded-md" />
        <Skeleton className="h-32 rounded-md" />
      </div>
    );
  }

  return (
    <div className="space-y-8" data-testid="activity-board">
      <UserNameDialog open={showNameDialog} onSubmit={handleNameSubmit} />

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1 min-w-0">
          <h2 className="text-lg font-semibold" data-testid="text-activity-title">{topic.title}</h2>
          <p className="text-sm text-muted-foreground" data-testid="text-activity-subtitle">{topic.subtitle}</p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Badge variant="secondary" className="no-default-active-elevate">{topic.team}</Badge>
            {currentUser && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <UserCircle className="w-3.5 h-3.5" />
                <span data-testid="text-current-user">{currentUser}</span>
              </span>
            )}
          </div>
        </div>
        <Button
          variant="outline"
          onClick={handleExport}
          data-testid="button-export-activity"
        >
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>

      {page && (
        <div className="space-y-8">
          <div className="flex items-start gap-3" data-testid={`question-${page.talkingPoint.id}`}>
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground shrink-0 mt-0.5">
              <span className="text-sm font-bold">{page.talkingPoint.number}</span>
            </div>
            <p className="text-base leading-relaxed font-medium pt-1">{page.talkingPoint.text}</p>
          </div>

          {page.activities.length > 0 ? (
            <div className="space-y-10">
              {page.activities.map((activity, actIdx) => {
                const activityNumber = actIdx + 1;
                const activityId = activity.type === "scenario" ? activity.data.id : activity.data.id;

                return (
                  <div key={activityId} className="space-y-5" data-testid={`activity-${activityId}`}>
                    <h3 className="text-lg font-semibold">Activity {activityNumber}</h3>

                    {activity.type === "scenario" && (
                      <>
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
                      </>
                    )}

                    {activity.type === "reference-display" && (
                      <>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          Reference
                        </p>
                        <ReferenceDisplayCard display={activity.data} />
                      </>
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

      {totalSlides > 1 && (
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
      )}

    </div>
  );
}
