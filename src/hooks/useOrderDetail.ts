"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { api } from "@/lib/api";
import type { Order, MarketplaceOrder } from "@/types/api";

export interface OrderDetailResult {
  order: Order | MarketplaceOrder;
  /** true nếu lấy được bản đầy đủ (participant) — có description, *_at. */
  isParticipant: boolean;
}

/**
 * Chi tiết đơn cho trang /orders/[code].
 * Thử endpoint participant trước (đầy đủ). Nếu 401/403 (không phải participant)
 * thì fallback sang preview công khai /marketplace/{code} (đơn Open).
 */
export function useOrderDetail(code: string | undefined) {
  return useQuery({
    queryKey: ["order-detail", code],
    enabled: !!code,
    retry: false,
    queryFn: async (): Promise<OrderDetailResult> => {
      try {
        const { data } = await api.get<Order>(`/orders/${code}`);
        return { order: data, isParticipant: true };
      } catch (err) {
        const status = axios.isAxiosError(err) ? err.response?.status : 0;
        if (status === 401 || status === 403) {
          const { data } = await axios.get<MarketplaceOrder>(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/marketplace/${code}`,
            { headers: { Accept: "application/json" } }
          );
          return { order: data, isParticipant: false };
        }
        throw err;
      }
    },
  });
}
