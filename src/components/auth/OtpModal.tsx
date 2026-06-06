"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useSendOtp, useVerifyOtp } from "@/hooks/useOtp";
import { normalizeApiError } from "@/lib/errors";
import { toast } from "@/stores/ui";

export function OtpModal({
  open,
  onClose,
  phone,
}: {
  open: boolean;
  onClose: () => void;
  phone: string;
}) {
  const [step, setStep] = useState<"send" | "verify">("send");
  const [code, setCode] = useState("");
  const [codeErr, setCodeErr] = useState<string>();
  const send = useSendOtp();
  const verify = useVerifyOtp();

  const handleSend = () => {
    send.mutate(phone, {
      onSuccess: (data) => {
        setStep("verify");
        if (data.debug_code) {
          toast.info(`Mã OTP (dev): ${data.debug_code}`);
        } else {
          toast.success("Đã gửi mã OTP đến số điện thoại của bạn.");
        }
      },
      onError: (err) => {
        const e = normalizeApiError(err);
        toast.error(
          e.status === 429
            ? e.retryAfter
              ? `Thử lại sau ${e.retryAfter}s`
              : "Bạn gửi quá nhiều lần."
            : e.message
        );
      },
    });
  };

  const handleVerify = () => {
    setCodeErr(undefined);
    if (code.length < 4) {
      setCodeErr("Vui lòng nhập mã OTP");
      return;
    }
    verify.mutate(
      { phone, code },
      {
        onSuccess: () => {
          toast.success("Xác minh số điện thoại thành công");
          reset();
          onClose();
        },
        onError: (err) => {
          const e = normalizeApiError(err);
          setCodeErr(e.message);
        },
      }
    );
  };

  const reset = () => {
    setStep("send");
    setCode("");
    setCodeErr(undefined);
  };

  const close = () => {
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={close} title="Xác minh số điện thoại">
      {step === "send" ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted">
            Chúng tôi sẽ gửi mã OTP đến số{" "}
            <span className="font-semibold text-foreground">{phone}</span>.
          </p>
          <Button fullWidth loading={send.isPending} onClick={handleSend}>
            Gửi mã OTP
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <Input
            id="otp-code"
            label="Mã OTP"
            inputMode="numeric"
            placeholder="Nhập mã 6 số"
            maxLength={6}
            value={code}
            error={codeErr}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          <Button fullWidth loading={verify.isPending} onClick={handleVerify}>
            Xác minh
          </Button>
          <button
            type="button"
            onClick={handleSend}
            disabled={send.isPending}
            className="text-center text-sm text-primary disabled:opacity-60"
          >
            Gửi lại mã
          </button>
        </div>
      )}
    </Modal>
  );
}
