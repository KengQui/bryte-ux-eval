import { Button } from "@/components/ui/button";
import type { AgreeDisagreeStatement } from "@/lib/discussion-data";
import type { ActivityScenarioVote } from "@shared/schema";
import { ThumbsUp, ThumbsDown, User, Bot, Info } from "lucide-react";

interface AgreeDisagreeCardProps {
  statement: AgreeDisagreeStatement;
  votes: ActivityScenarioVote[];
  currentUser: string;
  currentUserId: string;
  onVote: (statementId: string, choice: string) => void;
}

export function AgreeDisagreeCard({ statement, votes, currentUser, currentUserId, onVote }: AgreeDisagreeCardProps) {
  const statementVotes = votes.filter((v) => v.scenarioId === statement.id);
  const agreeCount = statementVotes.filter((v) => v.optionId === "agree").length;
  const disagreeCount = statementVotes.filter((v) => v.optionId === "disagree").length;
  const userVote = statementVotes.find((v) => v.authorId === currentUserId);

  return (
    <div className="space-y-4" data-testid={`agree-disagree-${statement.id}`}>
      <div className="rounded-md border bg-card p-4 space-y-4">
        <p className="text-sm leading-relaxed font-medium" data-testid={`text-statement-${statement.id}`}>
          {statement.statement}
        </p>

        {statement.dialogue && statement.dialogue.length > 0 && (
          <div className="space-y-2.5 rounded-md border bg-muted/30 p-4" data-testid={`dialogue-${statement.id}`}>
            {statement.dialogue.map((line, idx) => (
              line.speaker === "context" ? (
                <div key={idx} className="flex items-start gap-2.5 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 p-2.5">
                  <div className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5 bg-amber-100 dark:bg-amber-900/40">
                    <Info className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      Context
                    </span>
                    <p className="text-sm leading-relaxed text-amber-800 dark:text-amber-200 italic">{line.text}</p>
                  </div>
                </div>
              ) : (
                <div key={idx} className="flex items-start gap-2.5">
                  <div className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5 ${
                    line.speaker === "user" ? "bg-muted" : "bg-primary/10 dark:bg-primary/20"
                  }`}>
                    {line.speaker === "user" ? (
                      <User className="w-3.5 h-3.5 text-muted-foreground" />
                    ) : (
                      <Bot className="w-3.5 h-3.5 text-primary" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {line.speaker === "user" ? "User" : "Bryte"}
                    </span>
                    <p className="text-sm leading-relaxed">{line.text}</p>
                  </div>
                </div>
              )
            ))}
          </div>
        )}

        <div className="flex items-center gap-3 flex-wrap">
          <Button
            variant={userVote?.optionId === "agree" ? "default" : "outline"}
            className="gap-2"
            onClick={() => onVote(statement.id, "agree")}
            data-testid={`button-agree-${statement.id}`}
          >
            <ThumbsUp className="w-4 h-4" />
            Agree
            <span className="ml-1 text-xs opacity-80" data-testid={`count-agree-${statement.id}`}>{agreeCount}</span>
          </Button>
          <Button
            variant={userVote?.optionId === "disagree" ? "default" : "outline"}
            className="gap-2"
            onClick={() => onVote(statement.id, "disagree")}
            data-testid={`button-disagree-${statement.id}`}
          >
            <ThumbsDown className="w-4 h-4" />
            Disagree
            <span className="ml-1 text-xs opacity-80" data-testid={`count-disagree-${statement.id}`}>{disagreeCount}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
