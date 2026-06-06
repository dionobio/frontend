"use client";

import { useAdminWithdrawals, useApproveWithdrawal, useRejectWithdrawal } from "@/hooks/useAdmin";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { toast } from "@/stores/ui";
import { normalizeApiError } from "@/lib/errors";
import { formatVND, formatDate } from "@/lib/utils";
import type { AdminWithdrawal } from "@/hooks/useAdmin";

export default function AdminWithdrawalsPage() {
  const { data, isLoading } = useAdminWithdrawals();

  if (isLoading) return <div className="flex flex-col gap-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-20"/>)}</div>;

  const items = data?.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Yêu cầu rút tiền</h1>
      {items.length === 0 ? (
        <p className="text-sm text-muted">Không có yêu cầu nào.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((d) => <WithdrawalRow key={d.id} withdrawal={d} />)}
        </div>
      )}
    </div>
  );
}

function WithdrawalRow({ withdrawal: d }: { withdrawal: AdminWithdrawal }) {
  const approve = useApproveWithdrawal(d.id);
  const reject  = useRejectWithdrawal(d.id);

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    try { await fn(); toast.success(msg); }
    catch (err) { toast.error(normalizeApiError(err).message); }
  };

  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{formatVND(d.amount)}</p>
          <p className="text-xs text-muted">Phí: {formatVND(d.fee)} · {d.bank_name ?? "—"}</p>
          <p className="text-xs text-muted">{formatDate(d.created_at)}</p>
        </div>
        <Badge tone={d.status === "pending" ? "warning" : d.status === "approved" ? "success" : "danger"}>
          {d.status}
        </Badge>
      </div>
      {d.status === "pending" && (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" loading={reject.isPending} onClick={() => run(() => reject.mutateAsync(undefined), "Đã từ chối rút tiền.")}>
            Từ chối
          </Button>
          <Button size="sm" loading={approve.isPending} onClick={() => run(() => approve.mutateAsync(undefined), "Đã duyệt rút tiền.")}>
            Duyệt
          </Button>
        </div>
      )}
    </Card>
  );
}
