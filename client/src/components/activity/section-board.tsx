import type { ActivitySticker, ActivityReaction } from "@shared/schema";
import { StickerNote } from "./sticker-note";
import { AddStickerForm } from "./add-sticker-form";
import { MessageCircle } from "lucide-react";

interface SectionBoardProps {
  sectionId: string;
  stickers: ActivitySticker[];
  reactions: ActivityReaction[];
  currentUser: string;
  currentUserId: string;
  onAddSticker: (data: { sectionId: string; content: string; authorName: string; color: string }) => void;
  onAddReaction: (stickerId: string, type: string) => void;
  onDeleteSticker: (stickerId: string) => void;
}

export function SectionBoard({
  sectionId,
  stickers,
  reactions,
  currentUser,
  currentUserId,
  onAddSticker,
  onAddReaction,
  onDeleteSticker,
}: SectionBoardProps) {
  const sectionStickers = stickers.filter((s) => s.sectionId === sectionId);

  return (
    <div className="space-y-3" data-testid={`notes-section-${sectionId}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
        <MessageCircle className="w-3.5 h-3.5" />
        Notes
      </p>
      {sectionStickers.length === 0 ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MessageCircle className="w-4 h-4 opacity-50" />
          <span className="opacity-70">No notes yet. Be the first to share your thoughts.</span>
        </div>
      ) : (
        <div className="flex flex-wrap gap-4">
          {sectionStickers.map((sticker) => (
            <div key={sticker.id} className="w-[240px]">
              <StickerNote
                sticker={sticker}
                reactions={reactions.filter((r) => r.stickerId === sticker.id)}
                currentUser={currentUser}
                currentUserId={currentUserId}
                onAddReaction={onAddReaction}
                onDelete={onDeleteSticker}
              />
            </div>
          ))}
        </div>
      )}
      <AddStickerForm sectionId={sectionId} currentUser={currentUser} onAdd={onAddSticker} />
    </div>
  );
}
