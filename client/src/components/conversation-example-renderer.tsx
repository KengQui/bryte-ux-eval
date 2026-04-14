import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle2, Lightbulb, Info, ExternalLink, Layers, Target, Star, CircleSlash } from "lucide-react";
import type { ConversationExampleA2UI, ConversationTurn } from "@shared/schema";

function renderInlineMarkdown(text: string) {
  const parts: (string | JSX.Element)[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    if (boldMatch && boldMatch.index !== undefined) {
      if (boldMatch.index > 0) {
        parts.push(remaining.slice(0, boldMatch.index));
      }
      parts.push(<strong key={key++}>{boldMatch[1]}</strong>);
      remaining = remaining.slice(boldMatch.index + boldMatch[0].length);
    } else {
      parts.push(remaining);
      break;
    }
  }

  return <>{parts}</>;
}

function ConversationBubble({
  turn,
  variant,
  index,
}: {
  turn: ConversationTurn;
  variant: "bad" | "good" | "phase1" | "goal";
  index: number;
}) {
  const isEmployee = turn.speaker === "Employee";
  const colorVariant = variant === "bad" ? "bad" : "good";

  return (
    <div
      className={`flex ${isEmployee ? "justify-end" : "justify-start"}`}
      data-testid={`bubble-${variant}-${turn.speaker.toLowerCase()}-${index}`}
    >
      <div className="max-w-[85%] flex flex-col gap-0.5">
        <span
          className={`text-[10px] font-medium uppercase tracking-wide ${
            isEmployee ? "text-right" : "text-left"
          } text-muted-foreground`}
          data-testid={`text-speaker-${variant}-${index}`}
        >
          {turn.speaker}
        </span>
        <div
          className={`rounded-md px-3 py-2 text-sm leading-relaxed ${
            isEmployee
              ? "bg-muted text-foreground"
              : colorVariant === "bad"
                ? "bg-destructive/10 text-foreground dark:bg-destructive/15"
                : "bg-primary/10 text-foreground dark:bg-primary/15"
          }`}
          data-testid={`text-message-${variant}-${index}`}
        >
          {renderInlineMarkdown(turn.message)}
          {turn.actions && turn.actions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2" data-testid={`actions-${variant}-${index}`}>
              {turn.actions.map((action, actionIdx) => (
                <Button
                  key={actionIdx}
                  variant="outline"
                  size="sm"
                  className="pointer-events-none text-xs"
                  data-testid={`action-${variant}-${index}-${actionIdx}`}
                >
                  {action.type === "link" && (
                    <ExternalLink className="h-3 w-3 mr-1 shrink-0" />
                  )}
                  {action.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConversationBlock({
  label,
  turns,
  variant,
  icon,
}: {
  label: string;
  turns: ConversationTurn[];
  variant: "bad" | "good" | "phase1" | "goal";
  icon?: "bad" | "phase1" | "goal";
}) {
  const colorVariant = variant === "bad" ? "bad" : "good";

  return (
    <div data-testid={`block-${variant}-example`}>
      <div className="flex items-center gap-2 mb-2">
        {(icon || variant) === "bad" ? (
          <AlertTriangle className="h-3.5 w-3.5 text-foreground shrink-0" />
        ) : (icon || variant) === "phase1" ? (
          <Target className="h-3.5 w-3.5 text-foreground shrink-0" />
        ) : (
          <Star className="h-3.5 w-3.5 text-foreground shrink-0" />
        )}
        <span className="text-sm font-semibold" data-testid={`text-label-${variant}`}>{label}</span>
      </div>
      <Card
        className={`${
          colorVariant === "bad"
            ? "border-destructive/20 dark:border-destructive/30"
            : "border-primary/20 dark:border-primary/30"
        }`}
      >
        <CardContent className="p-3 space-y-2.5">
          {turns.map((turn, idx) => (
            <ConversationBubble key={idx} turn={turn} variant={variant} index={idx} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function RelatedCriteriaSection({
  criteria,
  phaseLabel,
  testIdPrefix,
}: {
  criteria: string[];
  phaseLabel: string;
  testIdPrefix: string;
}) {
  if (!criteria || criteria.length === 0) return null;

  return (
    <div className="flex items-start gap-2 px-1" data-testid={`${testIdPrefix}-related-criteria-section`}>
      <Layers className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
      <div className="space-y-1.5">
        <p className="text-xs text-muted-foreground font-medium">
          Also demonstrated in {phaseLabel} example:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {criteria.map((criterion, idx) => (
            <Badge
              key={idx}
              variant="secondary"
              className="text-xs no-default-active-elevate"
              data-testid={`badge-${testIdPrefix}-related-criterion-${idx}`}
            >
              {criterion}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ConversationExampleRenderer({
  data,
}: {
  data: ConversationExampleA2UI;
}) {
  const hasNewFormat = data.phase1GoodExample?.turns?.length > 0 && data.goalGoodExample?.turns;
  const legacyGoodExample = data.goodExample || (data.phase1GoodExample?.turns?.length > 0 ? data.phase1GoodExample : null);
  const isNotImplemented = data.notImplementedInPhase1;

  return (
    <div className="space-y-4" data-testid="a2ui-conversation-example">
      <div className="flex items-start gap-2 px-1">
        <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-a2ui-explanation">
          {renderInlineMarkdown(data.explanation)}
        </p>
      </div>

      {isNotImplemented && (
        <div className="flex items-start gap-2 px-1" data-testid="notice-not-implemented">
          <CircleSlash className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            This criterion is <strong>not being implemented in Phase 1</strong>. The example below shows the current state, followed by what the Goal implementation would look like.
          </p>
        </div>
      )}

      <ConversationBlock
        label={data.badExample.label}
        turns={data.badExample.turns}
        variant="bad"
        icon="bad"
      />

      {data.badExample.reason && (
        <div className="flex items-start gap-2 px-1">
          <AlertTriangle className="h-4 w-4 text-destructive/70 shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-bad-example-reason">
            {renderInlineMarkdown(data.badExample.reason)}
          </p>
        </div>
      )}

      {isNotImplemented ? (
        <>
          <ConversationBlock
            label={data.goalGoodExample.label}
            turns={data.goalGoodExample.turns}
            variant="goal"
            icon="goal"
          />

          <RelatedCriteriaSection
            criteria={data.goalRelatedCriteria || []}
            phaseLabel="Goal"
            testIdPrefix="goal"
          />
        </>
      ) : hasNewFormat ? (
        <>
          <ConversationBlock
            label={data.phase1GoodExample.label}
            turns={data.phase1GoodExample.turns}
            variant="phase1"
            icon="phase1"
          />

          <RelatedCriteriaSection
            criteria={data.phase1RelatedCriteria || []}
            phaseLabel="Phase 1"
            testIdPrefix="phase1"
          />

          <ConversationBlock
            label={data.goalGoodExample.label}
            turns={data.goalGoodExample.turns}
            variant="goal"
            icon="goal"
          />

          <RelatedCriteriaSection
            criteria={data.goalRelatedCriteria || []}
            phaseLabel="Goal"
            testIdPrefix="goal"
          />
        </>
      ) : legacyGoodExample ? (
        <>
          <ConversationBlock
            label={legacyGoodExample.label}
            turns={legacyGoodExample.turns}
            variant="good"
          />

          {data.relatedCriteria && data.relatedCriteria.length > 0 && (
            <RelatedCriteriaSection
              criteria={data.relatedCriteria}
              phaseLabel="this"
              testIdPrefix="legacy"
            />
          )}
        </>
      ) : null}

      <div className="flex items-start gap-2 px-1">
        <Lightbulb className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <p className="text-sm leading-relaxed" data-testid="text-a2ui-impact">
          {renderInlineMarkdown(data.impact)}
        </p>
      </div>
    </div>
  );
}
