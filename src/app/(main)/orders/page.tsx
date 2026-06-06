"use client";

import { useState } from "react";
import Link from "next/link";
import { useMyOrders } from "@/hooks/useOrders";
import { OrderCard } from "@/components/order/OrderCard";
import { OrderCardSkeleton } from "@/components/order/OrderCardSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { ORDER_STATUS_LABEL } from "@/lib/order";
import type { OrderStatus } from "@/types/api";
import { ClipboardList, Plus } from "lucide-react";

const FILTER_TABS: Array<{ label: string; value: OrderStatus | "all" }> = [
  { label: "Tất cả", value: "all" },
  { label: "Đang mở", value: "open" },
  { label: "Đang cày", value: "in_progress" },
  { label: "Chờ xác nhận", value: "submitted" },
  { label: "Hoàn thành", value: "completed" },
  { label: "Đã huỷ", value: "cancelled" },
];

export default function OrdersPage() {
  const [tab, setTab] = useState<OrderStatus | "all">("all");
  const { data, isLoading, isError, refetch } = useMyOrders();

  const orders =
    !data || tab === "all"
      ? data?.data ?? []
      : data.data.filter((o) => o.status === tab);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Đơn của tôi</h1>
        <Link href="/orders/new">
          <Button size="sm" variant="secondary">
            <Plus className="size-4" /> Tạo đơn
          </Button>
        </Link>
      </div>

      {/* Status filter tabs */}
      <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4">
        {FILTER_TABS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              tab === value
                ? "bg-surface-2 text-primary"
                : "text-muted hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <OrderCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          description="Không thể tải danh sách đơn."
          onRetry={() => refetch()}
        />
      ) : orders.length > 0 ? (
        <div className="flex flex-col gap-3">
          {orders.map((order) => (
            <OrderCard key={order.code} order={order} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<ClipboardList className="size-12" />}
          title={tab === "all" ? "Bạn chưa có đơn nào" : `Không có đơn "${ORDER_STATUS_LABEL[tab as OrderStatus]}"`}
          description={
            tab === "all"
              ? "Tạo đơn đầu tiên hoặc nhận đơn từ chợ."
              : "Thử chọn trạng thái khác."
          }
          action={
            tab === "all" ? (
              <Link href="/orders/new">
                <Button size="sm">Tạo đơn mới</Button>
              </Link>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
