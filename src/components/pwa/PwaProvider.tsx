"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "xboost-install-dismissed";

export function PwaProvider() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);

  // Đăng ký service worker (chỉ production để tránh nhiễu HMR khi dev).
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      process.env.NODE_ENV !== "production"
    ) {
      return;
    }
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // SW thất bại không chặn app.
    });
  }, []);

  // Bắt sự kiện install prompt.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem(DISMISS_KEY)) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setShow(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setShow(false);
    setDeferred(null);
  };

  const dismiss = () => {
    setShow(false);
    localStorage.setItem(DISMISS_KEY, "1");
  };

  if (!show) return null;

  return (
    <div className="fixed inset-x-0 bottom-20 z-[80] mx-auto flex max-w-sm items-center gap-3 rounded-2xl border border-border bg-surface-2 px-4 py-3 shadow-lg sm:bottom-6">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient">
        <Download className="size-5 text-white" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">Cài đặt XBOOST</p>
        <p className="text-xs text-muted">Thêm vào màn hình chính để truy cập nhanh.</p>
      </div>
      <button
        onClick={install}
        className="shrink-0 rounded-lg bg-brand-gradient px-3 py-1.5 text-xs font-semibold text-white"
      >
        Cài
      </button>
      <button onClick={dismiss} className="shrink-0 text-muted hover:text-foreground" aria-label="Đóng">
        <X className="size-4" />
      </button>
    </div>
  );
}
