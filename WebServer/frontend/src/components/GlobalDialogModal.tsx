"use client";

import React from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  HelpCircle,
  Info,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

export type DialogVariant = "success" | "error" | "warning" | "info" | "primary";
export type DialogMode = "confirm" | "alert";

interface GlobalDialogModalProps {
  open: boolean;
  mode: DialogMode;
  variant: DialogVariant;
  title: string;
  message: React.ReactNode;
  details?: string[];
  confirmText: string;
  cancelText: string;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const CONFIRM_BTN_CLASS: Record<DialogVariant, string> = {
  success: "btn-success",
  error: "btn-error",
  warning: "btn-warning",
  info: "btn-info",
  primary: "btn-primary",
};

function VariantIcon({ variant }: { variant: DialogVariant }) {
  switch (variant) {
    case "success":
      return <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />;
    case "error":
      return <XCircle className="h-5 w-5 shrink-0 text-error" />;
    case "warning":
      return <AlertTriangle className="h-5 w-5 shrink-0 text-warning" />;
    case "info":
      return <Info className="h-5 w-5 shrink-0 text-info" />;
    default:
      return <HelpCircle className="h-5 w-5 shrink-0 text-primary" />;
  }
}

export default function GlobalDialogModal({
  open,
  mode,
  variant,
  title,
  message,
  details,
  confirmText,
  cancelText,
  loading,
  onCancel,
  onConfirm,
}: GlobalDialogModalProps) {
  if (!open) return null;

  return (
    <dialog open className="modal modal-open">
      <div className="modal-box max-w-md space-y-3">
        <div className="flex items-center gap-2.5">
          <VariantIcon variant={variant} />
          <h3 className="font-semibold text-base">{title}</h3>
        </div>

        <div className="text-sm text-base-content/85">{message}</div>

        {details && details.length > 0 && (
          <ul className="list-disc pl-5 text-xs text-error space-y-1 bg-error/5 border border-error/20 rounded-box p-3">
            {details.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        )}

        <div className="modal-action mt-2">
          {mode === "confirm" && (
            <button
              type="button"
              className="btn btn-ghost btn-sm gap-1"
              onClick={onCancel}
              disabled={loading}
            >
              <X className="h-3.5 w-3.5" />
              <span>{cancelText}</span>
            </button>
          )}
          <button
            type="button"
            className={`btn btn-sm gap-1 ${CONFIRM_BTN_CLASS[variant]}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <span className="loading loading-spinner loading-xs" />
            ) : mode === "confirm" && variant === "error" ? (
              <Trash2 className="h-3.5 w-3.5" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
      <div
        className="modal-backdrop"
        onClick={loading ? undefined : mode === "confirm" ? onCancel : onConfirm}
      />
    </dialog>
  );
}
