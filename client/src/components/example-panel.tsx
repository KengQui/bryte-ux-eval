import { useState, useRef, useEffect } from "react";
import {
  X,
  Send,
  Loader2,
  GraduationCap,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ConversationExampleRenderer } from "@/components/conversation-example-renderer";
import type { ConversationExampleA2UI } from "@shared/schema";

export type SelectedCriterion = {
  criterionName: string;
  category: string;
  phase1Value: string;
  goalValue: string;
};

export function ExamplePanel({
  criterion,
  onClose,
}: {
  criterion: SelectedCriterion;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([]);
  const [a2uiData, setA2uiData] = useState<ConversationExampleA2UI | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [followUp, setFollowUp] = useState("");
  const [designNote, setDesignNote] = useState<{ title: string; companionCriterion: string; summary: string; keyPoints: string[] } | null>(null);
  const [designNoteExpanded, setDesignNoteExpanded] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const prevCriterionRef = useRef<string>("");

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
    if (a2uiData) {
      scrollToTop();
    }
  }, [a2uiData]);

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages, isLoading]);

  const generateExample = async () => {
    setIsLoading(true);
    setMessages([]);
    setA2uiData(null);
    try {
      const res = await fetch("/api/criteria/example", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          criterionName: criterion.criterionName,
          category: criterion.category,
          phase1Value: criterion.phase1Value,
          goalValue: criterion.goalValue,
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.a2ui) {
          setA2uiData(data.a2ui);
        } else {
          setMessages([{ role: "assistant", content: data.example }]);
        }
      } else {
        toast({ title: "Error", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to generate example", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (criterion.criterionName !== prevCriterionRef.current) {
      prevCriterionRef.current = criterion.criterionName;
      setFollowUp("");
      setDesignNoteExpanded(true);
      generateExample();
      fetch(`/api/design-notes/${encodeURIComponent(criterion.criterionName)}`)
        .then(r => r.json())
        .then(data => {
          if (data.success && data.note) {
            setDesignNote(data.note);
          } else {
            setDesignNote(null);
          }
        })
        .catch(() => setDesignNote(null));
    }
  }, [criterion.criterionName]);

  const askFollowUp = async () => {
    if (!followUp.trim() || isLoading) return;
    const question = followUp.trim();
    setFollowUp("");

    const formatTurns = (turns: Array<{speaker: string; message: string; actions?: Array<{label: string}>}>) =>
      turns.map(t => `${t.speaker}: ${t.message}${t.actions?.length ? ` [Actions: ${t.actions.map(a => a.label).join(", ")}]` : ""}`).join(" | ");

    const phase1Example = a2uiData?.phase1GoodExample || a2uiData?.goodExample;
    const goalExample = a2uiData?.goalGoodExample || a2uiData?.goodExample;

    const existingMessages = a2uiData
      ? [{ role: "assistant" as const, content: `Explanation: ${a2uiData.explanation}\n\nBad Example (${a2uiData.badExample.label}): ${formatTurns(a2uiData.badExample.turns)}\n\nPhase 1 Good Example (${phase1Example?.label || "Phase 1"}): ${formatTurns(phase1Example?.turns || [])}\n\nGoal Good Example (${goalExample?.label || "Goal"}): ${formatTurns(goalExample?.turns || [])}\n\nImpact: ${a2uiData.impact}` }]
      : messages;

    const updatedMessages = [...existingMessages, { role: "user" as const, content: question }];
    setMessages(updatedMessages);
    setA2uiData(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/criteria/example", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          criterionName: criterion.criterionName,
          category: criterion.category,
          phase1Value: criterion.phase1Value,
          goalValue: criterion.goalValue,
          conversationHistory: updatedMessages,
          followUpQuestion: question,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages([...updatedMessages, { role: "assistant", content: data.example }]);
      } else {
        toast({ title: "Error", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to get answer", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const hasContent = a2uiData || messages.length > 0;

  return (
    <div
      className="fixed top-0 right-0 bottom-0 border-l flex flex-col bg-background z-50"
      style={{ width: "400px" }}
      data-testid="panel-example"
    >
      <div className="flex items-start justify-between gap-2 p-4 border-b">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-snug" data-testid="text-example-title">
            {criterion.criterionName}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {criterion.category}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="shrink-0"
          data-testid="button-close-panel"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 p-4"
        data-testid="container-example-messages"
      >
        {a2uiData && (
          <ConversationExampleRenderer data={a2uiData} />
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`${msg.role === "user" ? "flex justify-end" : ""}`}
            data-testid={`example-message-${idx}`}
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
            <span>{!hasContent ? "Generating example..." : "Thinking..."}</span>
          </div>
        )}

        {designNote && hasContent && !isLoading && (
          <Card className="border-primary/20 dark:border-primary/30" data-testid="card-design-note">
            <CardContent className="p-3 space-y-2">
              <button
                onClick={() => setDesignNoteExpanded(!designNoteExpanded)}
                className="flex items-center gap-2 w-full text-left"
                data-testid="button-toggle-design-note"
              >
                <GraduationCap className="h-4 w-4 text-primary shrink-0" />
                <span className="text-xs font-semibold flex-1">{designNote.title}</span>
                {designNoteExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                )}
              </button>
              {designNoteExpanded && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs text-muted-foreground leading-relaxed" data-testid="text-design-note-summary">
                    {designNote.summary}
                  </p>
                  <ul className="space-y-1.5 pl-1" data-testid="list-design-note-points">
                    {designNote.keyPoints.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
                        <span className="text-primary mt-0.5 shrink-0">&#8226;</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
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
            data-testid="input-example-followup"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!followUp.trim() || isLoading}
            data-testid="button-send-followup"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      )}
    </div>
  );
}
