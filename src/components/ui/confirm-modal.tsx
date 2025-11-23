// components/ui/confirm-modal.tsx
"use client";

import React from "react";

type ConfirmModalProps = {
  open: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmIntent?: "danger" | "primary";
  isProcessing?: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
};

export default function ConfirmModal({
  open,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  confirmIntent = "danger",
  isProcessing = false,
  onClose,
  onConfirm,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={() => {
          if (!isProcessing) onClose();
        }}
      />
      <div className="relative z-10 w-[92%] max-w-md rounded-lg bg-white p-6 shadow-lg">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-gray-600">{description}</p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={() => !isProcessing && onClose()}
            className="px-4 py-2 rounded-md border border-gray-300 bg-white text-sm hover:bg-gray-50 transition"
            disabled={isProcessing}
          >
            {cancelLabel}
          </button>

          <button
            onClick={async () => {
              if (isProcessing) return;
              await onConfirm();
            }}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              confirmIntent === "danger"
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-sky-600 text-white hover:bg-sky-700"
            } ${isProcessing ? "opacity-70 cursor-not-allowed" : ""}`}
            disabled={isProcessing}
          >
            {isProcessing ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
