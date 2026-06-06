"use client";

import { useState } from "react";
import { useAdminDisputes, useResolveDispute } from "@/hooks/useAdmin";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { toast } from "@/stores/ui";
import { normalizeApiError } from "@/lib/errors";
import { formatVND, formatDate } from "@/lib/utils";
import type { AdminDispute } from "@/hooks/useAdmin";

export default function AdminDisputesPage() {
  const { data, isLoading } = useAdminDisputes();
  const [selected, setSelected] = useState<AdminDispute | null>(null);

  if (isLoading) return <div className="flex flex-col gap-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-20"/>)}</div>;

  const items = data?.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Tranh chấp</h1>

      {items.length === 0 ? (
        <p className="text-sm text-muted">Không có tranh chấp nào.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((d) => (
            <Card key={d.id} className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted font-mono">Đơn #{d.order_id} · Dispute #{d.id}</p>
                  <p className="mt-1 line-clamp-2 text-sm">{d.reason}</p>
                </div>
                <StatusBadge status={d.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted">{formatDate(d.created_at)}</span>
                {d.status === "open" && (
                  <Button size="sm" onClick={() => setSelected(d)}>Xử lý</Button>
                )}
                {d.resolution && (
                  <span className="text-xs text-muted">Phán quyết: <strong>{d.resolution}</strong></span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {selected && (
        <ResolveModal dispute={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function ResolveModal({ dispute, onClose }: { dispute: AdminDispute; onClose: () => void }) {
  const [resolution, setResolution] = useState<"refund"|"pay"|"split">("refund");
  const [splitCustomer, setSplitCustomer] = useState("");
  const [splitBooster, setSplitBooster] = useState("");

  const { mutateAsync, isPending } = useResolveDispute(
    dispute.id,
    resolution,
    resolution === "split" ? parseInt(splitCustomer) || 0 : undefined,
    resolution === "split" ? parseInt(splitBooster) || 0 : undefined,
  );

  const handleSubmit = async () => {
    try {
      await mutateAsync();
      toast.success("Đã xử lý tranh chấp.");
      onClose();
    } catch (err) {
      toast.error(normalizeApiError(err).message);
    }
  };

  return (
    <Modal open title={`Xử lý Dispute #${dispute.id}`} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted line-clamp-3">{dispute.reason}</p>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Phán quyết</label>
          <div className="flex gap-2">
            {(["refund","pay","split"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setResolution(r)}
                className={`flex-1 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                  resolution === r ? "border-primary bg-primary/15 text-primary" : "border-border text-muted"
                }`}
              >
                {r === "refund" ? "Hoàn customer" : r === "pay" ? "Trả booster" : "Chia đôi"}
              </button>
            ))}
          </div>
        </div>

        {resolution === "split" && (
          <div className="flex gap-3">
            <Input id="sc" label="Customer nhận (VND)" value={splitCustomer} onChange={e=>setSplitCustomer(e.target.value)} placeholder="0"/>
            <Input id="sb" label="Booster nhận (VND)" value={splitBooster} onChange={e=>setSplitBooster(e.target.value)} placeholder="0"/>
          </div>
        )}

        <div className="flex gap-2">
          <Button fullWidth variant="secondary" onClick={onClose}>Huỷ</Button>
          <Button fullWidth loading={isPending} onClick={handleSubmit}>Xác nhận</Button>
        </div>
      </div>
    </Modal>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, "warning"|"success"|"danger"|"default"> = {
    open: "warning", resolved: "success", cancelled: "default",
  };
  return <Badge tone={map[status] ?? "default"}>{status}</Badge>;
}
