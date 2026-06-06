"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Order, Paginated } from "@/types/api";

/** Đơn của tôi (customer hoặc booster) — cần đăng nhập. */
export function useMyOrders() {
  return useQuery({
    queryKey: ["my-orders"],
    queryFn: async (): Promise<Paginated<Order>> => {
      const { data } = await api.get<Paginated<Order>>("/orders");
      return data;
    },
  });
}

/** Chi tiết đơn cho participant (kèm description). 403 nếu không phải participant. */
export function useOrder(code: string | undefined) {
  return useQuery({
    queryKey: ["order", code],
    queryFn: async (): Promise<Order> => {
      const { data } = await api.get<Order>(`/orders/${code}`);
      return data;
    },
    enabled: !!code,
    retry: false,
  });
}
