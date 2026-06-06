"use client";

import { useState } from "react";
import { useAdminOrders } from "@/hooks/useAdmin";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatVND, formatDate } from "@/lib/utils";
import Link from "next/link";

const STATUSES = ["", "pending", "accepted", "in_progress", "submitted", "completed", "cancelled", "disputed"];

const STATUS_LABEL: Record<string, string> = {
  "": "Tất cả", pending: "Chờ", accepted: "Đã nhận", in_progress: "Đang làm",
  submitted: "Đã nộp", completed: "Hoàn thành", cancelled: "Huỷ", disputed: "Tranh chấp",
};

const STATUS_TONE: Record<string, "default"|"warning"|"success"|"danger"> = {
  pending: "default", accepted: "default", in_progress: "warning",
  submitted: "warning", completed: "success", cancelled: "default", disputed: "danger",
};

export default function AdminOrdersPage() {
  const [status, setStatus] = useState("");
  const { data, isLoading } = useAdminOrders(status || undefined);

  const items = data?.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Quản lý đơn hàng</h1>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              status === s ? "bg-surface-2 text-primary" : "text-muted hover:text-foreground"
            }`}
          >
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted">Không có đơn nào.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((o) => (
            <Link key={o.code} href={`/orders/${o.code}`} target="_blank">
              <Card className="flex flex-col gap-2 hover:border-primary/50 transition-colors cursor-pointer">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted font-mono">#{o.code} · {o.game?.name ?? "—"}</p>
                    <p className="mt-0.5 font-medium line-clamp-1">{o.title}</p>
                  </div>
                  <Badge tone={STATUS_TONE[o.status] ?? "default"}>{STATUS_LABEL[o.status] ?? o.status}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>{formatDate(o.created_at)}</span>
                  <span className="font-semibold text-foreground">{formatVND(o.price)}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
