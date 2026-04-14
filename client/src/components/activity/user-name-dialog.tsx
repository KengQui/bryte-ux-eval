import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users } from "lucide-react";

const nameSchema = z.object({
  name: z.string().min(1, "Please enter your name").max(50, "Name is too long"),
});

type NameFormValues = z.infer<typeof nameSchema>;

interface UserNameDialogProps {
  open: boolean;
  onSubmit: (name: string) => void;
  title?: string;
  description?: string;
  buttonText?: string;
}

export function UserNameDialog({ open, onSubmit, title, description, buttonText }: UserNameDialogProps) {
  const form = useForm<NameFormValues>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: "" },
  });

  const handleSubmit = (values: NameFormValues) => {
    onSubmit(values.name.trim());
  };

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 dark:bg-primary/20">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <DialogTitle>{title || "Join the Discussion"}</DialogTitle>
          </div>
          <DialogDescription>
            {description || "Enter your full name to start adding notes and voting on ideas with your team."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 mt-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g. Jane Smith"
                      autoFocus
                      data-testid="input-activity-user-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end">
              <Button type="submit" data-testid="button-activity-join">
                {buttonText || "Join Board"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
