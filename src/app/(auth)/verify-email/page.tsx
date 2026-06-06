"use client";

import { useMe, useResendVerification } from "@/hooks/useAuth";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { normalizeApiError } from "@/lib/errors";
import { toast } from "@/stores/ui";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MailCheck, MailWarning } from "lucide-react";

export default function VerifyEmailPage() {
  const { data: user, isLoading } = useMe();
  const resend = useResendVerification();
  const router = useRouter();
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleResend = () => {
    resend.mutate(undefined, {
      onSuccess: () => {
        toast.success("Đã gửi lại email xác minh.");
        setCooldown(60);
      },
      onError: (err) => {
        const e = normalizeApiError(err);
        if (e.status === 429) setCooldown(e.retryAfter ?? 60);
        toast.error(e.message);
      },
    });
  };

  if (isLoading) return <Skeleton className="h-48" />;

  const verified = !!user?.email_verified_at;

  return (
    <Card className="flex flex-col items-center gap-4 py-8 text-center">
      {verified ? (
        <>
          <MailCheck className="size-12 text-success" />
          <h1 className="text-lg font-bold">Email đã được xác minh</h1>
          <Button onClick={() => router.replace("/")}>Về trang chủ</Button>
        </>
      ) : (
        <>
          <MailWarning className="size-12 text-warning" />
          <h1 className="text-lg font-bold">Xác minh email của bạn</h1>
          <p className="max-w-xs text-sm text-muted">
            Chúng tôi đã gửi link xác minh tới{" "}
            <span className="font-medium text-foreground">{user?.email}</span>.
            Mở email và bấm vào link để hoàn tất.
          </p>
          <Button
            fullWidth
            loading={resend.isPending}
            disabled={cooldown > 0}
            onClick={handleResend}
          >
            {cooldown > 0 ? `Gửi lại sau ${cooldown}s` : "Gửi lại email"}
          </Button>
        </>
      )}
    </Card>
  );
}
