import type { ReferenceDisplay } from "@/lib/discussion-data";
import { Badge } from "@/components/ui/badge";
import { Info } from "lucide-react";

interface ReferenceDisplayCardProps {
  display: ReferenceDisplay;
}

export function ReferenceDisplayCard({ display }: ReferenceDisplayCardProps) {
  return (
    <div className="space-y-4" data-testid={`reference-display-${display.id}`}>
      <div className="rounded-md border bg-card p-4 space-y-4">
        <h4 className="text-sm font-semibold" data-testid={`text-ref-title-${display.id}`}>
          {display.title}
        </h4>
        <div className="flex flex-wrap gap-2" data-testid={`tags-${display.id}`}>
          {display.tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="no-default-active-elevate"
              data-testid={`tag-${display.id}-${tag.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {tag}
            </Badge>
          ))}
        </div>
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <p data-testid={`text-ref-desc-${display.id}`}>{display.description}</p>
        </div>
      </div>
    </div>
  );
}
