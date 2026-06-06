"use client";

import { useState, useEffect, useCallback } from "react";
import { useMe, useResendVerification } from "@/hooks/useAuth";
import { normalizeApiError } from "@/lib/errors";
import { toast } from "@/stores/ui";
import { MailWarning, X } from "lucide-react";

export function EmailVerifyBanner() {
  const { data: user } = useMe();
  const resend = useResendVerification();
  const [dismissed, setDismissed] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleResend = useCallback(() => {
    resend.mutate(undefined, {
      onSuccess: () => {
        toast.success("Đã gửi lại email xác minh. Kiểm tra hộp thư của bạn.");
        setCooldown(60);
      },
      onError: (err) => {
        const e = normalizeApiError(err);
        if (e.status === 429) {
          setCooldown(e.retryAfter ?? 60);
          toast.error("Bạn gửi quá nhiều lần, vui lòng chờ.");
        } else {
          toast.error(e.message);
        }
      },
    });
  }, [resend]);

  // Chỉ hiện khi đã đăng nhập + chưa verify email
  if (!user || user.email_verified_at || dismissed) return null;

  return (
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 p-3">
      <MailWarning className="mt-0.5 size-5 shrink-0 text-warning" />
      <div className="flex-1 text-sm">
        <p className="font-medium text-foreground">
          Email của bạn chưa được xác minh
        </p>
        <p className="mt-0.5 text-muted">
          Xác minh email để bảo vệ tài khoản.{" "}
          <button
            onClick={handleResend}
            disabled={resend.isPending || cooldown > 0}
            className="font-semibold text-warning underline disabled:no-underline disabled:opacity-60"
          >
            {cooldown > 0
              ? `Gửi lại sau ${cooldown}s`
              : resend.isPending
                ? "Đang gửi..."
                : "Gửi lại email"}
          </button>
        </p>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-muted hover:text-foreground"
        aria-label="Đóng"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
