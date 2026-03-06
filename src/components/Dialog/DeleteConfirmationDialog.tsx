"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

interface DeleteConfirmationDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
}

export default function DeleteConfirmationDialog({
  open,
  onConfirm,
  onCancel,
  title,
  description,
  confirmText,
  cancelText,
}: DeleteConfirmationDialogProps) {
  const T = useTranslations("deleteDialog");

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="max-w-md p-8 rounded-2xl">
        <div className="flex justify-center">
          <AlertTriangle size={70} className="text-orange-500" />
        </div>

        <DialogTitle className="text-[#212121] text-center text-base font-semibold leading-normal">
          {title || T("title")}
        </DialogTitle>
        <DialogDescription className="text-center text-xs text-[#757575]">
          {description || T("description")}
        </DialogDescription>

        <div className="flex justify-center gap-3">
          <Button
            variant="outline"
            onClick={onCancel}
            className="px-6 py-2 text-sm text-[#9E9E9E] bg-[#E0E0E0] font-medium border-[#E0E0E0] hover:bg-gray-300"
          >
            {cancelText || T("cancel")}
          </Button>
          <Button
            onClick={onConfirm}
            className="px-6 py-2 text-sm font-medium bg-[#EC6D62] text-white hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            {confirmText || T("confirm")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
