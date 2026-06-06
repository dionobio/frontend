"use client";

import { useAdminDeposits, useApproveDeposit, useRejectDeposit } from "@/hooks/useAdmin";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { toast } from "@/stores/ui";
import { normalizeApiError } from "@/lib/errors";
import { formatVND, formatDate } from "@/lib/utils";
import type { AdminDeposit } from "@/hooks/useAdmin";

export default function AdminDepositsPage() {
  const { data, isLoading } = useAdminDeposits();

  if (isLoading) return <div className="flex flex-col gap-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-20"/>)}</div>;

  const items = data?.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Yêu cầu nạp tiền</h1>
      {items.length === 0 ? (
        <p className="text-sm text-muted">Không có yêu cầu nào.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((d) => <DepositRow key={d.id} deposit={d} />)}
        </div>
      )}
    </div>
  );
}

function DepositRow({ deposit: d }: { deposit: AdminDeposit }) {
  const approve = useApproveDeposit(d.id);
  const reject  = useRejectDeposit(d.id);

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    try { await fn(); toast.success(msg); }
    catch (err) { toast.error(normalizeApiError(err).message); }
  };

  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{formatVND(d.amount)}</p>
          <p className="text-xs text-muted">{d.bank_name ?? "—"} · {d.transfer_ref ?? "no ref"}</p>
          <p className="text-xs text-muted">{formatDate(d.created_at)}</p>
        </div>
        <Badge tone={d.status === "pending" ? "warning" : d.status === "approved" ? "success" : "danger"}>
          {d.status}
        </Badge>
      </div>
      {d.status === "pending" && (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" loading={reject.isPending} onClick={() => run(() => reject.mutateAsync(undefined), "Đã từ chối nạp tiền.")}>
            Từ chối
          </Button>
          <Button size="sm" loading={approve.isPending} onClick={() => run(() => approve.mutateAsync(undefined), "Đã duyệt nạp tiền.")}>
            Duyệt
          </Button>
        </div>
      )}
    </Card>
  );
}
