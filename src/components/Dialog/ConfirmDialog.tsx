"use client";
import { useTranslations } from "next-intl";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  message?: string;
}

export default function ConfirmDialog({ open, onConfirm, onCancel, message = "Are you sure?" }: ConfirmDialogProps) {
  const T = useTranslations("confirmDialog");
  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent>
        <DialogHeader className="mt-4 mb-4">
          <DialogTitle>Confirm Action</DialogTitle>
          <DialogDescription>
            {message}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex justify-end gap-2">
          <Button variant="outline" className="cursor-pointer" onClick={onCancel}>{T("Cancel")}</Button>
          <Button className="bg-red-600 text-white hover:bg-red-700 cursor-pointer" onClick={onConfirm}>{T("Ok")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}