"use client";

import React from "react";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  variant?: "light" | "dark";
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm Delete",
  cancelLabel = "Cancel",
  isLoading = false,
  variant = "light",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  const isDark = variant === "dark";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`max-w-md w-full p-6 shadow-2xl border animate-in zoom-in-95 duration-150 ${
          isDark
            ? "bg-[#161b22] border-neutral-700 text-neutral-200"
            : "bg-white border-neutral-200 text-neutral-900"
        }`}
      >
        <div
          className={`flex items-start justify-between gap-3 pb-4 border-b ${
            isDark ? "border-neutral-800" : "border-neutral-100"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                isDark ? "bg-red-950/60 text-red-400" : "bg-red-50 text-red-600"
              }`}
            >
              <AlertTriangle size={18} />
            </div>
            <h3
              className={`text-sm font-extrabold uppercase tracking-tight ${
                isDark ? "text-white" : "text-neutral-900"
              }`}
            >
              {title}
            </h3>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="text-neutral-400 hover:text-neutral-600 p-1 disabled:opacity-40 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <p
          className={`py-4 text-xs leading-relaxed ${
            isDark ? "text-neutral-300" : "text-neutral-600"
          }`}
        >
          {description}
        </p>

        <div
          className={`pt-4 border-t flex items-center justify-end gap-2.5 ${
            isDark ? "border-neutral-800" : "border-neutral-100"
          }`}
        >
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className={`px-4 py-2 border text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer ${
              isDark
                ? "border-neutral-700 text-neutral-300 hover:bg-neutral-800"
                : "border-neutral-300 text-neutral-700 hover:bg-neutral-100"
            }`}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Trash2 size={13} />
            )}
            <span>{isLoading ? "Deleting..." : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
