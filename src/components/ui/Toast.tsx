"use client";

import { useUiStore } from "@/stores/ui";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";

const config = {
  success: { icon: CheckCircle2, cls: "border-success/40 text-success" },
  error: { icon: XCircle, cls: "border-danger/40 text-danger" },
  info: { icon: Info, cls: "border-primary/40 text-primary" },
} as const;

export function ToastViewport() {
  const toasts = useUiStore((s) => s.toasts);
  const remove = useUiStore((s) => s.removeToast);

  return (
    <div className="fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-4 pointer-events-none">
      {toasts.map((t) => {
        const { icon: Icon, cls } = config[t.type];
        return (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border bg-surface-2 px-4 py-3 shadow-lg",
              cls
            )}
          >
            <Icon className="size-5 shrink-0" />
            <p className="flex-1 text-sm text-foreground">{t.message}</p>
            <button
              onClick={() => remove(t.id)}
              className="text-muted hover:text-foreground"
              aria-label="Đóng"
            >
              <X className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
