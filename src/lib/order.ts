import type { OrderStatus } from "@/types/api";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  draft: "Nháp",
  waiting_payment: "Chờ thanh toán",
  open: "Đang mở",
  accepted: "Đã nhận",
  in_progress: "Đang cày",
  submitted: "Chờ xác nhận",
  completed: "Hoàn thành",
  cancelled: "Đã huỷ",
  disputed: "Tranh chấp",
  refunded: "Đã hoàn tiền",
};

type Tone = "default" | "primary" | "success" | "warning" | "danger" | "accent";

export const ORDER_STATUS_TONE: Record<OrderStatus, Tone> = {
  draft: "default",
  waiting_payment: "warning",
  open: "primary",
  accepted: "accent",
  in_progress: "accent",
  submitted: "warning",
  completed: "success",
  cancelled: "default",
  disputed: "danger",
  refunded: "default",
};

/** "còn 3 ngày", "còn 5 giờ", "đã quá hạn" */
export function deadlineLabel(iso: string | null): string | null {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return "Đã quá hạn";
  const days = Math.floor(diff / 86_400_000);
  if (days >= 1) return `Còn ${days} ngày`;
  const hours = Math.floor(diff / 3_600_000);
  if (hours >= 1) return `Còn ${hours} giờ`;
  const mins = Math.max(1, Math.floor(diff / 60_000));
  return `Còn ${mins} phút`;
}
