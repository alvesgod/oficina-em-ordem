import { useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type FormDialogProps = {
  trigger: ReactNode;
  title: string;
  description?: string;
  submitLabel?: string;
  /** Return true (or a resolved true) to close the dialog after submitting. */
  onSubmit: () => boolean | void | Promise<boolean | void>;
  children: ReactNode;
};

export function FormDialog({ trigger, title, description, submitLabel = "Salvar", onSubmit, children }: FormDialogProps) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handle(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const close = await onSubmit();
      if (close) setOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <form onSubmit={handle} noValidate>
          <DialogHeader>
            <DialogTitle className="font-display text-xl">{title}</DialogTitle>
            {description && <DialogDescription className="text-base">{description}</DialogDescription>}
          </DialogHeader>
          <div className="grid gap-5 py-6 sm:grid-cols-2">{children}</div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={submitting}>{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
