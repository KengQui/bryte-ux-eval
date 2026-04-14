import { useState } from "react";
import { STICKER_COLORS } from "@/lib/discussion-data";
import type { ActivitySticker, ActivityReaction } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { ThumbsUp, Heart, Lightbulb, HelpCircle, Trash2 } from "lucide-react";

const REACTION_TYPES = [
  { type: "thumbsup", icon: ThumbsUp, label: "Agree" },
  { type: "heart", icon: Heart, label: "Love it" },
  { type: "lightbulb", icon: Lightbulb, label: "Idea" },
  { type: "question", icon: HelpCircle, label: "Question" },
];

interface StickerNoteProps {
  sticker: ActivitySticker;
  reactions: ActivityReaction[];
  currentUser: string;
  currentUserId: string;
  onAddReaction: (stickerId: string, type: string) => void;
  onDelete: (stickerId: string) => void;
}

export function StickerNote({ sticker, reactions, currentUser, currentUserId, onAddReaction, onDelete }: StickerNoteProps) {
  const [showReactions, setShowReactions] = useState(false);
  const colorConfig = STICKER_COLORS.find((c) => c.name === sticker.color) || STICKER_COLORS[0];

  const reactionCounts = REACTION_TYPES.map((rt) => ({
    ...rt,
    count: reactions.filter((r) => r.type === rt.type).length,
    hasReacted: reactions.some((r) => r.type === rt.type && r.authorId === currentUserId),
  }));

  const rotation = ((sticker.positionX + sticker.positionY) % 5) - 2;

  return (
    <div
      className={`relative group rounded-md ${colorConfig.bg} ${colorConfig.border} border p-3 transition-transform duration-200 overflow-hidden`}
      style={{ transform: `rotate(${rotation}deg)` }}
      data-testid={`sticker-${sticker.id}`}
      onMouseEnter={() => setShowReactions(true)}
      onMouseLeave={() => setShowReactions(false)}
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-6 h-2 bg-amber-300/50 dark:bg-amber-600/30 rounded-sm" />

      {sticker.isExample && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
          data-testid={`sticker-example-watermark-${sticker.id}`}
        >
          <span className="text-2xl font-bold uppercase tracking-widest opacity-[0.15] rotate-[-20deg] text-black dark:text-white">
            Example
          </span>
        </div>
      )}

      <p className={`text-sm leading-relaxed ${colorConfig.text} whitespace-pre-wrap break-words relative`} data-testid={`sticker-content-${sticker.id}`}>
        {sticker.content}
      </p>

      <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-black/5 dark:border-white/5">
        <span className={`text-xs ${colorConfig.text} opacity-60`} data-testid={`sticker-author-${sticker.id}`}>
          {sticker.authorName}
        </span>
        <div
          className="transition-opacity duration-200"
          style={{ visibility: showReactions ? "visible" : "hidden", opacity: showReactions ? 1 : 0 }}
        >
          <Button
            size="icon"
            variant="ghost"
            className="opacity-60"
            onClick={() => onDelete(sticker.id)}
            data-testid={`button-delete-sticker-${sticker.id}`}
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {reactionCounts.some((r) => r.count > 0) && (
        <div className="flex flex-wrap gap-1 mt-2" data-testid={`sticker-reactions-${sticker.id}`}>
          {reactionCounts
            .filter((r) => r.count > 0)
            .map((r) => (
              <Button
                key={r.type}
                size="sm"
                variant={r.hasReacted ? "secondary" : "ghost"}
                className="gap-1 text-xs"
                onClick={() => onAddReaction(sticker.id, r.type)}
                data-testid={`button-reaction-${r.type}-${sticker.id}`}
              >
                <r.icon className="w-3 h-3" />
                <span>{r.count}</span>
              </Button>
            ))}
        </div>
      )}

      <div
        className="flex gap-1 mt-1 transition-all duration-200"
        style={{ visibility: showReactions ? "visible" : "hidden", opacity: showReactions ? 1 : 0 }}
      >
        {reactionCounts.map((r) => (
          <Button
            key={r.type}
            size="sm"
            variant={r.hasReacted ? "secondary" : "ghost"}
            className="gap-1 text-xs"
            onClick={() => onAddReaction(sticker.id, r.type)}
            title={r.label}
            data-testid={`button-add-reaction-${r.type}-${sticker.id}`}
          >
            <r.icon className="w-3 h-3" />
          </Button>
        ))}
      </div>
    </div>
  );
}
