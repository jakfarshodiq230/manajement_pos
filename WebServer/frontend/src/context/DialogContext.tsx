"use client";

import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import GlobalDialogModal, {
  DialogMode,
  DialogVariant,
} from "@/components/GlobalDialogModal";
import { ApiError } from "@/lib/api";
import { ValidationErrors } from "@/types";

export interface ConfirmOptions {
  title?: string;
  message: React.ReactNode;
  details?: string[];
  confirmText?: string;
  cancelText?: string;
  variant?: DialogVariant;
  onConfirm?: () => Promise<void> | void;
}

export interface AlertOptions {
  title?: string;
  message: React.ReactNode;
  details?: string[];
  confirmText?: string;
  variant?: DialogVariant;
}

interface DialogState {
  open: boolean;
  mode: DialogMode;
  variant: DialogVariant;
  title: string;
  message: React.ReactNode;
  details?: string[];
  confirmText: string;
  cancelText: string;
  onConfirm?: () => Promise<void> | void;
}

export interface DialogContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  showAlert: (options: AlertOptions) => Promise<void>;
  showSuccess: (message: React.ReactNode, title?: string) => Promise<void>;
  showError: (
    message: React.ReactNode,
    title?: string,
    details?: string[]
  ) => Promise<void>;
  showWarning: (
    message: React.ReactNode,
    title?: string,
    details?: string[]
  ) => Promise<void>;
  showValidationError: (
    errors: ValidationErrors,
    message?: string,
    title?: string
  ) => Promise<void>;
  showApiError: (err: unknown, fallbackMessage?: string) => Promise<void>;
}

const DialogContext = createContext<DialogContextValue | undefined>(undefined);

const INITIAL_STATE: DialogState = {
  open: false,
  mode: "alert",
  variant: "info",
  title: "",
  message: "",
  details: undefined,
  confirmText: "OK",
  cancelText: "Batal",
};

function flattenValidationErrors(errors: ValidationErrors): string[] {
  return Object.values(errors)
    .flat()
    .filter((msg): msg is string => typeof msg === "string" && msg.length > 0);
}

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DialogState>(INITIAL_STATE);
  const [loading, setLoading] = useState(false);

  const resolverRef = useRef<{
    resolve: (value: boolean) => void;
    reject: (reason?: unknown) => void;
  } | null>(null);

  const openDialog = useCallback((nextState: DialogState): Promise<boolean> => {
    return new Promise<boolean>((resolve, reject) => {
      resolverRef.current = { resolve, reject };
      setLoading(false);
      setState(nextState);
    });
  }, []);

  const confirm = useCallback(
    (options: ConfirmOptions): Promise<boolean> => {
      return openDialog({
        open: true,
        mode: "confirm",
        variant: options.variant ?? "primary",
        title: options.title ?? "Konfirmasi",
        message: options.message,
        details: options.details,
        confirmText: options.confirmText ?? "Ya",
        cancelText: options.cancelText ?? "Batal",
        onConfirm: options.onConfirm,
      });
    },
    [openDialog]
  );

  const showAlert = useCallback(
    async (options: AlertOptions): Promise<void> => {
      await openDialog({
        open: true,
        mode: "alert",
        variant: options.variant ?? "info",
        title: options.title ?? "Informasi",
        message: options.message,
        details: options.details,
        confirmText: options.confirmText ?? "OK",
        cancelText: "Batal",
      });
    },
    [openDialog]
  );

  const showSuccess = useCallback(
    (message: React.ReactNode, title = "Berhasil") =>
      showAlert({ title, message, variant: "success", confirmText: "OK" }),
    [showAlert]
  );

  const showError = useCallback(
    (message: React.ReactNode, title = "Terjadi Kesalahan", details?: string[]) =>
      showAlert({ title, message, details, variant: "error", confirmText: "Tutup" }),
    [showAlert]
  );

  const showWarning = useCallback(
    (message: React.ReactNode, title = "Peringatan", details?: string[]) =>
      showAlert({
        title,
        message,
        details,
        variant: "warning",
        confirmText: "Mengerti",
      }),
    [showAlert]
  );

  const showValidationError = useCallback(
    (
      errors: ValidationErrors,
      message = "Periksa kembali data yang Anda masukkan.",
      title = "Validasi Gagal"
    ) => {
      const details = flattenValidationErrors(errors);
      return showAlert({
        title,
        message,
        details,
        variant: "warning",
        confirmText: "Perbaiki",
      });
    },
    [showAlert]
  );

  const showApiError = useCallback(
    (err: unknown, fallbackMessage = "Terjadi kesalahan saat menghubungi server.") => {
      if (err instanceof ApiError) {
        if (err.status === 422 && err.errors) {
          return showValidationError(err.errors, err.message);
        }
        if (err.status === 403) {
          return showWarning(err.message, "Akses Ditolak");
        }
        if (err.status === 404) {
          return showWarning(err.message, "Data Tidak Ditemukan");
        }
        return showError(err.message);
      }
      return showError(fallbackMessage);
    },
    [showError, showValidationError, showWarning]
  );

  const handleCancel = useCallback(() => {
    if (loading) return;
    setState(INITIAL_STATE);
    resolverRef.current?.resolve(false);
    resolverRef.current = null;
  }, [loading]);

  const handleConfirm = useCallback(async () => {
    if (loading) return;
    const action = state.onConfirm;

    if (!action) {
      setState(INITIAL_STATE);
      resolverRef.current?.resolve(true);
      resolverRef.current = null;
      return;
    }

    setLoading(true);
    try {
      await action();
      setState(INITIAL_STATE);
      resolverRef.current?.resolve(true);
    } catch (err) {
      setState(INITIAL_STATE);
      resolverRef.current?.reject(err);
    } finally {
      setLoading(false);
      resolverRef.current = null;
    }
  }, [loading, state.onConfirm]);

  const contextValue = useMemo<DialogContextValue>(
    () => ({
      confirm,
      showAlert,
      showSuccess,
      showError,
      showWarning,
      showValidationError,
      showApiError,
    }),
    [
      confirm,
      showAlert,
      showSuccess,
      showError,
      showWarning,
      showValidationError,
      showApiError,
    ]
  );

  return (
    <DialogContext.Provider value={contextValue}>
      {children}
      <GlobalDialogModal
        open={state.open}
        mode={state.mode}
        variant={state.variant}
        title={state.title}
        message={state.message}
        details={state.details}
        confirmText={state.confirmText}
        cancelText={state.cancelText}
        loading={loading}
        onCancel={handleCancel}
        onConfirm={handleConfirm}
      />
    </DialogContext.Provider>
  );
}

export function useDialog(): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new Error("useDialog must be used within a DialogProvider");
  }
  return ctx;
}
