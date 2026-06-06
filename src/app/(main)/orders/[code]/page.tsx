"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOrderDetail } from "@/hooks/useOrderDetail";
import { useMe } from "@/hooks/useAuth";
import {
  useAcceptOrder,
  useStartOrder,
  useSubmitOrder,
  useCompleteOrder,
  useCancelOrder,
} from "@/hooks/useOrderActions";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { OrderStatusBadge } from "@/components/order/OrderStatusBadge";
import { formatVND, formatDate } from "@/lib/utils";
import { deadlineLabel } from "@/lib/order";
import { toast } from "@/stores/ui";
import { normalizeApiError } from "@/lib/errors";
import type { Order, User } from "@/types/api";
import {
  Gamepad2, Clock, ArrowRight, Server, Swords,
  FileText, Lock, ArrowLeft,
} from "lucide-react";

export default function OrderDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const { data, isLoading, isError, refetch } = useOrderDetail(code);
  const { data: me } = useMe();

  if (isLoading) return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-8 w-32" /><Skeleton className="h-40" /><Skeleton className="h-24" />
    </div>
  );

  if (isError || !data) return (
    <ErrorState title="Không tìm thấy đơn" description="Đơn không tồn tại, đã bị huỷ, hoặc bạn không có quyền xem." onRetry={() => refetch()} />
  );

  const { order, isParticipant } = data;
  const full = isParticipant ? (order as Order) : null;
  const deadline = deadlineLabel(order.deadline_at);

  return (
    <div className="flex flex-col gap-4">
      <Link href="/marketplace" className="flex w-fit items-center gap-1 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="size-4" /> Chợ đơn
      </Link>

      <Card className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-muted">#{order.code}</p>
            <h1 className="mt-1 text-lg font-bold">{order.title}</h1>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted">
          <Gamepad2 className="size-4 text-primary" />
          {order.game?.name ?? "—"}
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        {(order.current_rank || order.target_rank) && (
          <Detail label="Hạng" icon={<Swords className="size-4" />}>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-surface-2 px-2 py-1 text-xs">{order.current_rank?.name ?? "?"}</span>
              <ArrowRight className="size-4 text-muted" />
              <span className="rounded-md bg-primary/15 px-2 py-1 text-xs text-primary">{order.target_rank?.name ?? "?"}</span>
            </div>
          </Detail>
        )}
        {order.server && <Detail label="Server" icon={<Server className="size-4" />}>{order.server.name}</Detail>}
        {order.mode && <Detail label="Chế độ" icon={<Gamepad2 className="size-4" />}>{order.mode.name}</Detail>}
        {deadline && (
          <Detail label="Hạn chót" icon={<Clock className="size-4" />}>
            {deadline}
            {order.deadline_at && <span className="ml-1 text-xs text-muted">({formatDate(order.deadline_at)})</span>}
          </Detail>
        )}
      </Card>

      {full?.description && (
        <Card className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <FileText className="size-4 text-primary" /> Mô tả yêu cầu
          </div>
          <p className="whitespace-pre-wrap text-sm text-muted">{full.description}</p>
        </Card>
      )}

      {!isParticipant && (
        <Card className="flex items-center gap-3 bg-surface-2">
          <Lock className="size-4 shrink-0 text-muted" />
          <p className="text-xs text-muted">Thông tin chi tiết chỉ hiển thị sau khi bạn nhận đơn.</p>
        </Card>
      )}

      <Card className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">Giá đơn</span>
          <span className="text-xl font-bold text-brand-gradient">{formatVND(order.price)}</span>
        </div>
        {full && (
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Phí nền tảng</span>
            <span>{formatVND(full.platform_fee)}</span>
          </div>
        )}
        {me && <OrderActions order={order} full={full} me={me} isParticipant={isParticipant} />}
        {!me && order.status === "open" && (
          <Link href="/login"><Button fullWidth variant="outline">Đăng nhập để nhận đơn</Button></Link>
        )}
      </Card>
    </div>
  );
}

// ─── Action panel ─────────────────────────────────────────────────────────────

function OrderActions({
  order, full, me, isParticipant,
}: {
  order: Order | ReturnType<typeof Object.assign>;
  full: Order | null;
  me: User;
  isParticipant: boolean;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState<string | null>(null);

  const accept   = useAcceptOrder();
  const start    = useStartOrder();
  const submit   = useSubmitOrder();
  const complete = useCompleteOrder();
  const cancel   = useCancelOrder();

  const run = async (
    label: string,
    mutation: { mutateAsync: (code: string) => Promise<unknown>; isPending: boolean },
    successMsg: string,
    redirectOrders = false,
  ) => {
    try {
      await mutation.mutateAsync(order.code);
      toast.success(successMsg);
      if (redirectOrders) router.push("/orders");
    } catch (err) {
      toast.error(normalizeApiError(err).message);
    } finally {
      setConfirming(null);
    }
  };

  const isCustomer = me.id === (full as Order)?.customer_id;
  const isBooster  = me.id === (full as Order)?.booster_id;
  const status = order.status;

  // Booster: nhận đơn open (chưa phải participant)
  if (me.role === "booster" && status === "open" && !isParticipant) {
    return (
      <ConfirmAction
        id="accept"
        confirming={confirming}
        setConfirming={setConfirming}
        label="Nhận đơn"
        confirmLabel="Xác nhận nhận đơn?"
        loading={accept.isPending}
        onConfirm={() => run("accept", accept, "Nhận đơn thành công!")}
      />
    );
  }

  if (!isParticipant) return null;

  return (
    <div className="flex flex-col gap-2">
      {/* Booster actions */}
      {isBooster && status === "accepted" && (
        <Button fullWidth onClick={() => run("start", start, "Bắt đầu làm việc!")} loading={start.isPending}>
          Bắt đầu làm
        </Button>
      )}
      {isBooster && status === "in_progress" && (
        <ConfirmAction
          id="submit"
          confirming={confirming}
          setConfirming={setConfirming}
          label="Nộp bài"
          confirmLabel="Xác nhận đã hoàn thành?"
          loading={submit.isPending}
          onConfirm={() => run("submit", submit, "Đã nộp bài, chờ customer xác nhận.")}
        />
      )}
      {isBooster && (status === "accepted" || status === "in_progress") && (
        <ConfirmAction
          id="booster-cancel"
          confirming={confirming}
          setConfirming={setConfirming}
          label="Bỏ đơn"
          confirmLabel="Bỏ đơn sẽ bị phạt phí. Chắc chắn?"
          variant="danger"
          loading={cancel.isPending}
          onConfirm={() => run("booster-cancel", cancel, "Đã bỏ đơn.", true)}
        />
      )}

      {/* Customer actions */}
      {isCustomer && status === "submitted" && (
        <>
          <ConfirmAction
            id="complete"
            confirming={confirming}
            setConfirming={setConfirming}
            label="Xác nhận hoàn thành"
            confirmLabel="Xác nhận và giải phóng tiền escrow?"
            loading={complete.isPending}
            onConfirm={() => run("complete", complete, "Đơn hoàn thành! Tiền đã được giải phóng.", true)}
          />
          <Link href={`/orders/${order.code}/dispute`}>
            <Button fullWidth variant="outline">Khiếu nại</Button>
          </Link>
        </>
      )}
      {isCustomer && status === "open" && (
        <ConfirmAction
          id="customer-cancel"
          confirming={confirming}
          setConfirming={setConfirming}
          label="Huỷ đơn"
          confirmLabel="Huỷ đơn sẽ hoàn tiền (trừ phí). Chắc chắn?"
          variant="danger"
          loading={cancel.isPending}
          onConfirm={() => run("customer-cancel", cancel, "Đã huỷ đơn.", true)}
        />
      )}
    </div>
  );
}

function ConfirmAction({
  id, confirming, setConfirming, label, confirmLabel,
  variant = "primary", loading, onConfirm,
}: {
  id: string;
  confirming: string | null;
  setConfirming: (v: string | null) => void;
  label: string;
  confirmLabel: string;
  variant?: "primary" | "danger" | "outline";
  loading: boolean;
  onConfirm: () => void;
}) {
  if (confirming === id) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-center text-sm text-muted">{confirmLabel}</p>
        <div className="flex gap-2">
          <Button fullWidth variant="secondary" onClick={() => setConfirming(null)}>Huỷ</Button>
          <Button fullWidth variant={variant === "outline" ? "primary" : variant} loading={loading} onClick={onConfirm}>
            Xác nhận
          </Button>
        </div>
      </div>
    );
  }
  return (
    <Button fullWidth variant={variant} onClick={() => setConfirming(id)}>{label}</Button>
  );
}

function Detail({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-sm text-muted">{icon}{label}</span>
      <div className="text-sm font-medium">{children}</div>
    </div>
  );
}
