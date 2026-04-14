import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckSquare, Square } from "lucide-react";
import type { ActivityChecklistItem } from "@shared/schema";

interface DiscussionChecklistProps {
  items: ActivityChecklistItem[];
  onToggle: (id: string, completed: boolean) => void;
}

export function DiscussionChecklist({ items, onToggle }: DiscussionChecklistProps) {
  const sortedItems = [...items].sort((a, b) => a.orderIndex - b.orderIndex);
  const completedCount = items.filter((i) => i.completed).length;
  const totalCount = items.length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <Card className="overflow-visible" data-testid="checklist-card">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <CardTitle className="text-base">Discussion Checklist</CardTitle>
        <span className="text-sm text-muted-foreground">
          {completedCount}/{totalCount}
        </span>
      </CardHeader>
      <CardContent className="space-y-1">
        <div className="h-1.5 rounded-full bg-muted mb-4 overflow-visible">
          <div
            className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
            data-testid="checklist-progress"
          />
        </div>

        {sortedItems.map((item) => (
          <Button
            key={item.id}
            variant="ghost"
            className="flex items-start gap-3 w-full justify-start text-left whitespace-normal"
            onClick={() => onToggle(item.id, !item.completed)}
            data-testid={`checklist-item-${item.id}`}
          >
            {item.completed ? (
              <CheckSquare className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Square className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
            )}
            <span
              className={`text-sm leading-relaxed ${
                item.completed ? "line-through text-muted-foreground" : ""
              }`}
            >
              {item.label}
            </span>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
