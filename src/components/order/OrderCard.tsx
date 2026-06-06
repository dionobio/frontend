import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { formatVND } from "@/lib/utils";
import { deadlineLabel } from "@/lib/order";
import type { MarketplaceOrder } from "@/types/api";
import { Gamepad2, Clock, ArrowRight } from "lucide-react";

export function OrderCard({ order }: { order: MarketplaceOrder }) {
  const deadline = deadlineLabel(order.deadline_at);
  const overdue = deadline === "Đã quá hạn";

  return (
    <Link href={`/orders/${order.code}`}>
      <Card className="flex flex-col gap-3 transition-colors hover:bg-surface-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-sm font-semibold">{order.title}</h3>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="flex items-center gap-2 text-xs text-muted">
          <Gamepad2 className="size-4 text-primary" />
          <span className="truncate">{order.game?.name ?? "—"}</span>
        </div>

        {(order.current_rank || order.target_rank) && (
          <div className="flex items-center gap-2 text-sm">
            <span className="rounded-md bg-surface-2 px-2 py-1 text-xs">
              {order.current_rank?.name ?? "?"}
            </span>
            <ArrowRight className="size-4 text-muted" />
            <span className="rounded-md bg-primary/15 px-2 py-1 text-xs text-primary">
              {order.target_rank?.name ?? "?"}
            </span>
          </div>
        )}

        <div className="mt-1 flex items-center justify-between border-t border-border pt-3">
          <span className="font-bold text-brand-gradient">
            {formatVND(order.price)}
          </span>
          {deadline && (
            <span
              className={`flex items-center gap-1 text-xs ${
                overdue ? "text-danger" : "text-muted"
              }`}
            >
              <Clock className="size-3.5" />
              {deadline}
            </span>
          )}
        </div>
      </Card>
    </Link>
  );
}
