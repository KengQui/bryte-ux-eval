import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, ChevronLeft, ChevronRight, User, Bot } from "lucide-react";
import type { Scenario } from "@/lib/discussion-data";
import type { ActivityScenarioVote } from "@shared/schema";

interface ScenarioCardProps {
  scenario: Scenario;
  votes: ActivityScenarioVote[];
  currentUser: string;
  currentUserId: string;
  onVote: (scenarioId: string, optionId: string) => void;
}

export function ScenarioCard({ scenario, votes, currentUser, currentUserId, onVote }: ScenarioCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const userVote = votes.find((v) => v.authorId === currentUserId && v.scenarioId === scenario.id);

  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < scenario.options.length - 1;

  return (
    <div className="space-y-4" data-testid={`scenario-card-${scenario.id}`}>
      <p className="text-sm text-muted-foreground">{scenario.context}</p>

      {scenario.dialogue.length > 0 && (
      <div className="space-y-2.5 rounded-md border bg-muted/30 p-4" data-testid={`dialogue-${scenario.id}`}>
        {scenario.dialogue.map((line, idx) => (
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
        ))}
      </div>
      )}

      {scenario.options.length > 0 && (
        <>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            How should Bryte respond?
          </p>
          <div className="relative">
            <div className="overflow-hidden rounded-md">
              <div
                className="flex transition-transform duration-300 ease-in-out"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              >
                {scenario.options.map((option) => (
                  <div key={option.id} className="w-full flex-shrink-0">
                    <div className="rounded-md border bg-muted/20 p-4 space-y-2">
                      <h5 className="text-sm font-semibold">{option.cardLabel || option.label}</h5>
                      <div className="flex items-start gap-2">
                        <div className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5 bg-primary/10 dark:bg-primary/20">
                          <Bot className="w-3 h-3 text-primary" />
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {option.description}
                        </p>
                      </div>
                      {option.exampleDialogue && option.exampleDialogue.length > 0 && (
                        <div className="space-y-1.5 mt-2 rounded border bg-muted/30 p-3">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Example</span>
                          {option.exampleDialogue.map((line, idx) => (
                            <div key={idx} className="flex items-start gap-2">
                              <div className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5 ${
                                line.speaker === "user" ? "bg-muted" : "bg-primary/10 dark:bg-primary/20"
                              }`}>
                                {line.speaker === "user" ? (
                                  <User className="w-3 h-3 text-muted-foreground" />
                                ) : (
                                  <Bot className="w-3 h-3 text-primary" />
                                )}
                              </div>
                              <p className="text-sm leading-relaxed">{line.text}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      {option.clarification && (
                        <p className="text-xs text-foreground/60 pl-7 italic">
                          {option.clarification}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground mr-1">
              {currentIndex + 1} / {scenario.options.length}
            </span>
            <Button
              size="icon"
              variant="outline"
              disabled={!canGoPrev}
              onClick={() => setCurrentIndex((i) => i - 1)}
              data-testid={`button-prev-${scenario.id}`}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              size="icon"
              variant="outline"
              disabled={!canGoNext}
              onClick={() => setCurrentIndex((i) => i + 1)}
              data-testid={`button-next-${scenario.id}`}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {scenario.options.map((option) => {
              const optionVotes = votes.filter((v) => v.optionId === option.id);
              const isSelected = userVote?.optionId === option.id;

              return (
                <Button
                  key={option.id}
                  variant={isSelected ? "default" : "outline"}
                  className="gap-2"
                  onClick={() => onVote(scenario.id, option.id)}
                  data-testid={`button-vote-${option.id}`}
                >
                  {isSelected && <Check className="w-4 h-4" />}
                  {option.label}
                  <span className="ml-1 text-xs opacity-80" data-testid={`count-votes-${option.id}`}>{optionVotes.length}</span>
                </Button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
