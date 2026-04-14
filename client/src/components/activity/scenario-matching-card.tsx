import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { User, Bot, Sparkles, Send, PenLine, HelpCircle } from "lucide-react";
import type { ScenarioMatching } from "@/lib/discussion-data";
import type { ActivityScenarioVote, ActivitySticker } from "@shared/schema";

interface ScenarioMatchingCardProps {
  matching: ScenarioMatching;
  votes: ActivityScenarioVote[];
  stickers?: ActivitySticker[];
  currentUser: string;
  currentUserId: string;
  onVote: (cardId: string, bucketId: string, reason?: string) => void;
  onFeedback?: (sectionId: string, content: string) => void;
}

const BUCKET_COLORS: Record<string, { bg: string; border: string; selectedBg: string; text: string; ring: string }> = {
  emerald: {
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-800/50",
    selectedBg: "bg-emerald-100 dark:bg-emerald-900/50",
    text: "text-emerald-700 dark:text-emerald-300",
    ring: "ring-emerald-400 dark:ring-emerald-500",
  },
  sky: {
    bg: "bg-sky-50 dark:bg-sky-950/30",
    border: "border-sky-200 dark:border-sky-800/50",
    selectedBg: "bg-sky-100 dark:bg-sky-900/50",
    text: "text-sky-700 dark:text-sky-300",
    ring: "ring-sky-400 dark:ring-sky-500",
  },
  amber: {
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800/50",
    selectedBg: "bg-amber-100 dark:bg-amber-900/50",
    text: "text-amber-700 dark:text-amber-300",
    ring: "ring-amber-400 dark:ring-amber-500",
  },
};

function getVoteDistribution(cardId: string, buckets: ScenarioMatching["buckets"], votes: ActivityScenarioVote[]) {
  const cardVotes = votes.filter((v) => v.scenarioId === cardId);
  const total = cardVotes.length;
  return buckets.map((bucket) => {
    const count = cardVotes.filter((v) => v.optionId === bucket.id).length;
    return { bucketId: bucket.id, count, percentage: total > 0 ? Math.round((count / total) * 100) : 0 };
  });
}

export function ScenarioMatchingCard({ matching, votes, stickers = [], currentUser, currentUserId, onVote, onFeedback }: ScenarioMatchingCardProps) {
  const [revealedCards, setRevealedCards] = useState<Set<string>>(new Set());
  const [debriefInputs, setDebriefInputs] = useState<Record<string, string>>({});
  const [submittedDebriefs, setSubmittedDebriefs] = useState<Set<string>>(new Set());

  const handleVote = (cardId: string, bucketId: string) => {
    onVote(cardId, bucketId);
    setRevealedCards((prev) => new Set(prev).add(cardId));
  };

  const allCardsVoted = matching.cards.every((card) =>
    votes.some((v) => v.scenarioId === card.id && v.authorId === currentUserId)
  );

  const requiresReasonBucketIds = new Set(
    matching.buckets.filter((b) => b.requiresReason).map((b) => b.id)
  );
  const itDependsCards = matching.cards
    .filter((card) => {
      const userVote = votes.find((v) => v.scenarioId === card.id && v.authorId === currentUserId);
      return userVote && requiresReasonBucketIds.has(userVote.optionId);
    })
    .map((card) => {
      const userVote = votes.find((v) => v.scenarioId === card.id && v.authorId === currentUserId)!;
      const bucket = matching.buckets.find((b) => b.id === userVote.optionId)!;
      return { card, bucket };
    });

  return (
    <div className="space-y-5" data-testid={`scenario-matching-${matching.id}`}>
      <p className="text-xs text-muted-foreground">{matching.instruction}</p>

      <div className="flex gap-2 flex-wrap" data-testid="matching-buckets-legend">
        {matching.buckets.map((bucket) => {
          const colors = BUCKET_COLORS[bucket.color] || BUCKET_COLORS.sky;
          return (
            <div
              key={bucket.id}
              className={`flex-1 min-w-[140px] rounded-lg border p-3 ${colors.bg} ${colors.border}`}
              data-testid={`bucket-legend-${bucket.id}`}
            >
              <p className={`text-xs font-bold ${colors.text}`}>{bucket.label}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{bucket.description}</p>
            </div>
          );
        })}
      </div>

      <div className="space-y-3">
        {matching.cards.map((card, cardIdx) => {
          const userVote = votes.find((v) => v.scenarioId === card.id && v.authorId === currentUserId);
          const isRevealed = revealedCards.has(card.id) || !!userVote;
          const distribution = getVoteDistribution(card.id, matching.buckets, votes);
          const totalVotes = distribution.reduce((sum, d) => sum + d.count, 0);

          return (
            <div
              key={card.id}
              className="rounded-lg border bg-card overflow-hidden transition-all duration-300"
              data-testid={`matching-card-${card.id}`}
            >
              <div className="p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-7 h-7 rounded-full bg-muted shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-relaxed italic" data-testid={`card-quote-${card.id}`}>
                      "{card.userQuote}"
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <Badge variant="outline" className="no-default-active-elevate gap-1 text-[14px]">
                        {card.contextLabel}
                      </Badge>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-muted-foreground/50 shrink-0">#{cardIdx + 1}</span>
                </div>

                {card.detail && (
                  <div className="flex items-start gap-3 pl-10" data-testid={`card-detail-${card.id}`}>
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 dark:bg-primary/20 shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1 rounded-md border bg-muted/30 p-3">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Bryte's Response</span>
                      <p className="text-sm leading-relaxed mt-1">{card.detail}</p>
                    </div>
                  </div>
                )}

                {card.bryteExamples && (
                  <div className="pl-10 space-y-2" data-testid={`card-examples-${card.id}`}>
                    <div className="flex items-center gap-1.5">
                      <Bot className="w-3.5 h-3.5 text-primary" />
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">How would Bryte respond?</span>
                    </div>
                    {([
                      { key: "neverRepeat" as const, label: "Never Repeat", color: "emerald" },
                      { key: "contextDependent" as const, label: "Context-Dependent", color: "amber" },
                      { key: "alwaysBridge" as const, label: "Always Bridge", color: "sky" },
                    ] as const).map(({ key, label, color }) => {
                      const bucketColors = BUCKET_COLORS[color] || BUCKET_COLORS.sky;
                      return (
                        <div
                          key={key}
                          className={`rounded-md border p-2.5 ${bucketColors.bg} ${bucketColors.border}`}
                          data-testid={`card-example-${card.id}-${key}`}
                        >
                          <span className={`text-[10px] font-bold ${bucketColors.text}`}>{label}</span>
                          <p className="text-xs leading-relaxed mt-0.5">"{card.bryteExamples![key]}"</p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex gap-2 flex-wrap pl-10">
                  {matching.buckets.map((bucket) => {
                    const colors = BUCKET_COLORS[bucket.color] || BUCKET_COLORS.sky;
                    const isSelected = userVote?.optionId === bucket.id;
                    const dist = distribution.find((d) => d.bucketId === bucket.id);

                    return (
                      <div
                        key={bucket.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleVote(card.id, bucket.id)}
                        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") handleVote(card.id, bucket.id); }}
                        className={`
                          relative flex-1 min-w-[100px] rounded-md border text-left cursor-pointer transition-all duration-200 hover-elevate
                          ${isSelected
                            ? `${colors.selectedBg} ${colors.border} ring-2 ${colors.ring}`
                            : "bg-muted/20 border-border"
                          }
                        `}
                        style={{ padding: "8px 12px" }}
                        data-testid={`vote-${card.id}-${bucket.id}`}
                      >
                        <span className={`text-xs font-semibold ${isSelected ? colors.text : "text-foreground/70"}`}>
                          {bucket.label}
                        </span>
                        {isRevealed && totalVotes > 0 && (
                          <div className="mt-1.5 space-y-1">
                            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  bucket.color === "emerald" ? "bg-emerald-400 dark:bg-emerald-500" :
                                  bucket.color === "sky" ? "bg-sky-400 dark:bg-sky-500" :
                                  "bg-amber-400 dark:bg-amber-500"
                                }`}
                                style={{ width: `${dist?.percentage || 0}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-muted-foreground">
                              {dist?.count || 0} vote{(dist?.count || 0) !== 1 ? "s" : ""} ({dist?.percentage || 0}%)
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {allCardsVoted && (
        <div className="space-y-4">
          <div className="rounded-lg border border-dashed border-primary/30 bg-primary/5 p-4 space-y-2" data-testid="matching-summary">
            <p className="text-sm font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              All sorted! Look at the results — what pattern do you see?
            </p>
            {matching.debriefPrompts && matching.debriefPrompts.length > 0 ? (
              <p className="text-xs text-muted-foreground pl-6">
                Now define the rule. Complete each statement below based on the patterns you noticed.
              </p>
            ) : (
              <p className="text-xs text-muted-foreground pl-6">
                Do the team's answers suggest a rule? For example: "Single-field, low-risk changes get inline confirm. Multi-field or destructive actions get summary + confirm."
              </p>
            )}
          </div>

          {(matching.debriefPrompts?.length || itDependsCards.length > 0) && (
            <div className="space-y-3" data-testid="debrief-prompts">
              {(matching.debriefPrompts || []).map((dp) => {
                const mySticker = stickers.find(
                  (s) => s.sectionId === dp.id && s.authorId === currentUserId
                );
                const otherStickers = stickers.filter(
                  (s) => s.sectionId === dp.id && s.authorId !== currentUserId
                );
                const hasSubmitted = submittedDebriefs.has(dp.id) || !!mySticker;

                return (
                  <div
                    key={dp.id}
                    className="rounded-lg border bg-card p-4 space-y-3"
                    data-testid={`debrief-prompt-${dp.id}`}
                  >
                    <div className="flex items-center gap-2">
                      <PenLine className="w-3.5 h-3.5 text-primary shrink-0" />
                      <p className="text-sm font-medium">{dp.prompt}</p>
                    </div>

                    {!hasSubmitted ? (
                      <div className="flex gap-2 items-start pl-5">
                        <Textarea
                          placeholder={dp.placeholder || "Type your answer..."}
                          value={debriefInputs[dp.id] || ""}
                          onChange={(e) => {
                            setDebriefInputs((prev) => ({ ...prev, [dp.id]: e.target.value }));
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              const text = debriefInputs[dp.id]?.trim();
                              if (text && onFeedback) {
                                onFeedback(dp.id, text);
                                setSubmittedDebriefs((prev) => new Set(prev).add(dp.id));
                                setDebriefInputs((prev) => { const next = { ...prev }; delete next[dp.id]; return next; });
                              }
                            }
                          }}
                          className="flex-1 resize-none"
                          rows={1}
                          data-testid={`debrief-input-${dp.id}`}
                        />
                        <Button
                          size="icon"
                          variant="default"
                          onClick={() => {
                            const text = debriefInputs[dp.id]?.trim();
                            if (text && onFeedback) {
                              onFeedback(dp.id, text);
                              setSubmittedDebriefs((prev) => new Set(prev).add(dp.id));
                              setDebriefInputs((prev) => { const next = { ...prev }; delete next[dp.id]; return next; });
                            }
                          }}
                          disabled={!debriefInputs[dp.id]?.trim()}
                          className="shrink-0"
                          data-testid={`debrief-submit-${dp.id}`}
                        >
                          <Send className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <div className="pl-5 space-y-1.5">
                        {mySticker && (
                          <p className="text-[11px] text-primary bg-primary/5 border border-primary/20 rounded-md px-3 py-1.5" data-testid={`debrief-my-response-${dp.id}`}>
                            <span className="font-semibold">You:</span> {mySticker.content}
                          </p>
                        )}
                      </div>
                    )}

                    {otherStickers.length > 0 && (
                      <div className="pl-5 space-y-1.5">
                        {otherStickers.map((s) => (
                          <p key={s.id} className="text-[11px] text-muted-foreground bg-muted/30 rounded-md px-3 py-1.5" data-testid={`debrief-response-${dp.id}-${s.id}`}>
                            <span className="font-semibold">{s.authorName}:</span> {s.content}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {itDependsCards.length > 0 && (
                <div className="space-y-3 pt-2" data-testid="debrief-it-depends">
                  <div className="flex items-center gap-2 pl-1">
                    <HelpCircle className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                    <p className="text-xs font-medium text-muted-foreground">
                      You marked {itDependsCards.length} {itDependsCards.length === 1 ? "card" : "cards"} as "{itDependsCards[0]?.bucket.label}" — explain each one:
                    </p>
                  </div>
                  {itDependsCards.map(({ card, bucket }) => {
                    const debriefKey = `${matching.id}-depends-${card.id}`;
                    const mySticker = stickers.find(
                      (s) => s.sectionId === debriefKey && s.authorId === currentUserId
                    );
                    const otherStickers = stickers.filter(
                      (s) => s.sectionId === debriefKey && s.authorId !== currentUserId
                    );
                    const hasSubmitted = submittedDebriefs.has(debriefKey) || !!mySticker;
                    const promptText = bucket.reasonPrompt || "What makes this one context-dependent?";

                    return (
                      <div
                        key={debriefKey}
                        className="rounded-lg border bg-card p-4 space-y-3"
                        data-testid={`debrief-depends-${card.id}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-sky-100 dark:bg-sky-950/40 shrink-0 mt-0.5">
                            <User className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium italic">"{card.userQuote}"</p>
                            <p className="text-xs text-muted-foreground mt-1">{promptText}</p>
                          </div>
                        </div>

                        {!hasSubmitted ? (
                          <div className="flex gap-2 items-start pl-9">
                            <Textarea
                              placeholder={bucket.reasonPrompt || "e.g., it depends on whether they need just the deadline or the full enrollment steps..."}
                              value={debriefInputs[debriefKey] || ""}
                              onChange={(e) => {
                                setDebriefInputs((prev) => ({ ...prev, [debriefKey]: e.target.value }));
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                  e.preventDefault();
                                  const text = debriefInputs[debriefKey]?.trim();
                                  if (text && onFeedback) {
                                    onFeedback(debriefKey, text);
                                    setSubmittedDebriefs((prev) => new Set(prev).add(debriefKey));
                                    setDebriefInputs((prev) => { const next = { ...prev }; delete next[debriefKey]; return next; });
                                  }
                                }
                              }}
                              className="flex-1 resize-none"
                              rows={1}
                              data-testid={`debrief-depends-input-${card.id}`}
                            />
                            <Button
                              size="icon"
                              variant="default"
                              onClick={() => {
                                const text = debriefInputs[debriefKey]?.trim();
                                if (text && onFeedback) {
                                  onFeedback(debriefKey, text);
                                  setSubmittedDebriefs((prev) => new Set(prev).add(debriefKey));
                                  setDebriefInputs((prev) => { const next = { ...prev }; delete next[debriefKey]; return next; });
                                }
                              }}
                              disabled={!debriefInputs[debriefKey]?.trim()}
                              className="shrink-0"
                              data-testid={`debrief-depends-submit-${card.id}`}
                            >
                              <Send className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <div className="pl-9 space-y-1.5">
                            {mySticker && (
                              <p className="text-[11px] text-primary bg-primary/5 border border-primary/20 rounded-md px-3 py-1.5" data-testid={`debrief-depends-response-${card.id}`}>
                                <span className="font-semibold">You:</span> {mySticker.content}
                              </p>
                            )}
                          </div>
                        )}

                        {otherStickers.length > 0 && (
                          <div className="pl-9 space-y-1.5">
                            {otherStickers.map((s) => (
                              <p key={s.id} className="text-[11px] text-muted-foreground bg-muted/30 rounded-md px-3 py-1.5">
                                <span className="font-semibold">{s.authorName}:</span> {s.content}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
