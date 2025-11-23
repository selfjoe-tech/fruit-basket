// app/components/(dashboard)/categories/edit-category-dialog.tsx
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateCategoryAction } from "@/app/lib/actions/dashboard-info/category";

interface Props {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  category: { id: string; name?: string; description?: string } | null;
  onUpdated?: () => void;
  // optimistic callbacks:
  onOptimisticUpdate?: (newName: string) => void;
  onRevert?: (prevName: string) => void;
}

export default function EditCategoryDialog({
  open,
  onOpenChange,
  onClose,
  category,
  onUpdated,
  onOptimisticUpdate,
  onRevert,
}: Props) {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [isPending, setIsPending] = React.useState(false);

  React.useEffect(() => {
    if (open && category) {
      setName(category.name ?? "");
      setDescription(category.description ?? "");
    }
  }, [open, category]);

  const handleClose = React.useCallback(() => {
    if (onOpenChange) onOpenChange(false);
    else onClose?.();
  }, [onOpenChange, onClose]);

  const dialogOnOpenChange = React.useCallback(
    (v: boolean) => {
      if (onOpenChange) onOpenChange(v);
      else if (!v) onClose?.();
    },
    [onOpenChange, onClose]
  );

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!category) return;

    const trimmed = (name ?? "").trim();
    if (!trimmed) {
      alert("Name is required");
      return;
    }

    const prevName = category.name ?? "";

    // Optimistically update the name in parent/row before server call
    try {
      onOptimisticUpdate?.(trimmed);
    } catch (err) {
      // swallow (parent may not provide)
    }

    setIsPending(true);

    try {
      const res = await updateCategoryAction(category.id, { name: trimmed, description });
      if (!res?.success) {
        // server rejected — revert via callback and show message
        onRevert?.(prevName);
        alert(res?.error || "Failed to update category");
        return;
      }

      // success — optionally inform parent to refresh later
      onUpdated?.();
      handleClose();
      // we may refresh whole list (optional)
      router.refresh();
    } catch (err) {
      console.error("update error", err);
      // revert optimistic change
      onRevert?.(prevName);
      alert("Failed to update category. Reverting change.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={dialogOnOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit category</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Category name" required />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Description</label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" />
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => handleClose()}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
