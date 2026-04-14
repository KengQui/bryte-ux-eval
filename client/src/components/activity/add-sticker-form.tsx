import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { STICKER_COLORS } from "@/lib/discussion-data";
import { Plus, X } from "lucide-react";

const stickerFormSchema = z.object({
  content: z.string().min(1, "Note content is required").max(500, "Note is too long"),
});

type StickerFormValues = z.infer<typeof stickerFormSchema>;

interface AddStickerFormProps {
  sectionId: string;
  currentUser: string;
  onAdd: (data: { sectionId: string; content: string; authorName: string; color: string }) => void;
}

export function AddStickerForm({ sectionId, currentUser, onAdd }: AddStickerFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState("yellow");

  const form = useForm<StickerFormValues>({
    resolver: zodResolver(stickerFormSchema),
    defaultValues: { content: "" },
  });

  const handleSubmit = (values: StickerFormValues) => {
    onAdd({
      sectionId,
      content: values.content.trim(),
      authorName: currentUser,
      color: selectedColor,
    });
    form.reset();
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <Button
        variant="ghost"
        onClick={() => setIsOpen(true)}
        className="border border-dashed border-muted-foreground/30 text-muted-foreground"
        data-testid={`button-add-sticker-${sectionId}`}
      >
        <Plus className="w-4 h-4" />
        Add a note
      </Button>
    );
  }

  return (
    <div className="rounded-md border bg-card p-3 space-y-3" data-testid={`form-add-sticker-${sectionId}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">New note</span>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => { setIsOpen(false); form.reset(); }}
          data-testid={`button-cancel-sticker-${sectionId}`}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-3">
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Share your thoughts..."
                    className="text-sm resize-none"
                    rows={3}
                    autoFocus
                    data-testid={`input-sticker-content-${sectionId}`}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground mr-1">Color:</span>
            {STICKER_COLORS.map((color) => (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColor(color.name)}
                className={`w-6 h-6 rounded-full ${color.bg} border ${color.border} transition-shadow ${
                  selectedColor === color.name ? "ring-2 ring-foreground ring-offset-1 ring-offset-background" : ""
                }`}
                data-testid={`button-color-${color.name}-${sectionId}`}
                aria-label={`Select ${color.name} color`}
              />
            ))}
          </div>

          <div className="flex justify-end">
            <Button
              size="sm"
              type="submit"
              data-testid={`button-submit-sticker-${sectionId}`}
            >
              Add Note
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
