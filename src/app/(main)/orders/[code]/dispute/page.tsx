"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOpenDispute } from "@/hooks/useDispute";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { toast } from "@/stores/ui";
import { normalizeApiError } from "@/lib/errors";
import { ArrowLeft, AlertTriangle } from "lucide-react";

export default function DisputePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();
  const [reason, setReason] = useState("");
  const { mutateAsync, isPending } = useOpenDispute(code);

  const valid = reason.trim().length >= 10;

  const handleSubmit = async () => {
    try {
      await mutateAsync(reason.trim());
      toast.success("Đã gửi khiếu nại. Admin sẽ xem xét sớm.");
      router.push(`/orders/${code}`);
    } catch (err) {
      toast.error(normalizeApiError(err).message);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Link
        href={`/orders/${code}`}
        className="flex w-fit items-center gap-1 text-sm text-muted hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Quay lại đơn
      </Link>

      <div className="flex items-center gap-2">
        <AlertTriangle className="size-5 text-warning" />
        <h1 className="text-xl font-bold">Mở khiếu nại</h1>
      </div>

      <Card className="flex items-start gap-3 bg-warning/5">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
        <p className="text-xs text-muted">
          Khiếu nại sẽ tạm giữ tiền escrow và chuyển đơn sang trạng thái tranh chấp.
          Admin sẽ xem xét và đưa ra phán quyết. Hãy mô tả vấn đề rõ ràng, kèm bằng chứng nếu có.
        </p>
      </Card>

      <Card className="flex flex-col gap-3">
        <label htmlFor="reason" className="text-sm font-medium">
          Lý do khiếu nại <span className="text-danger">*</span>
        </label>
        <textarea
          id="reason"
          className="min-h-[140px] rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm text-foreground placeholder:text-muted outline-none focus:border-primary resize-none"
          placeholder="VD: Booster chưa hoàn thành đúng yêu cầu, rank chưa đạt mục tiêu..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={2000}
        />
        <div className="flex justify-between text-xs text-muted">
          <span>{reason.length < 10 ? "Tối thiểu 10 ký tự" : ""}</span>
          <span>{reason.length}/2000</span>
        </div>
      </Card>

      <Button
        fullWidth
        variant="danger"
        loading={isPending}
        disabled={!valid}
        onClick={handleSubmit}
      >
        Gửi khiếu nại
      </Button>
    </div>
  );
}
