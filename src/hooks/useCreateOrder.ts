"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Order } from "@/types/api";

export interface CreateOrderPayload {
  game_id: number;
  server_id?: number | null;
  mode_id?: number | null;
  current_rank_id?: number | null;
  target_rank_id?: number | null;
  title: string;
  description?: string | null;
  game_account?: string | null;
  price: number;
  deadline_at?: string | null;
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateOrderPayload): Promise<Order> => {
      const { data } = await api.post<Order>("/orders", payload);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-orders"] });
    },
  });
}
