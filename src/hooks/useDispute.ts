"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Dispute {
  id: number;
  order_id: number;
  reason: string;
  status: string;
  resolution: string | null;
  split_customer_amount: number | null;
  split_booster_amount: number | null;
  resolved_at: string | null;
  created_at: string;
}

/** Customer mở tranh chấp trên đơn Submitted. */
export function useOpenDispute(code: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (reason: string): Promise<Dispute> => {
      const { data } = await api.post<Dispute>(`/orders/${code}/disputes`, { reason });
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["order-detail", code] });
      qc.invalidateQueries({ queryKey: ["my-orders"] });
    },
  });
}
