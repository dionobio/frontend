"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Order } from "@/types/api";

function action(code: string, endpoint: string, hasIdempotency = false) {
  const headers: Record<string, string> = {};
  if (hasIdempotency) headers["Idempotency-Key"] = `${code}-${endpoint}-${Date.now()}`;
  return api.post<Order | { ok: boolean }>(`/orders/${code}/${endpoint}`, {}, { headers });
}

function useOrderMutation(
  endpoint: string,
  opts: { idempotent?: boolean; returnsOrder?: boolean } = {}
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (code: string) => {
      const { data } = await action(code, endpoint, opts.idempotent);
      return data;
    },
    onSuccess: (data, code) => {
      if (opts.returnsOrder) {
        qc.setQueryData(["order-detail", code], (old: { order: Order; isParticipant: boolean } | undefined) =>
          old ? { ...old, order: data as Order } : old
        );
      }
      qc.invalidateQueries({ queryKey: ["order-detail", code] });
      qc.invalidateQueries({ queryKey: ["my-orders"] });
    },
  });
}

export const useAcceptOrder  = () => useOrderMutation("accept",   { returnsOrder: true });
export const useStartOrder   = () => useOrderMutation("start",    { returnsOrder: true });
export const useSubmitOrder  = () => useOrderMutation("submit",   { returnsOrder: true });
export const useCompleteOrder = () => useOrderMutation("complete", { idempotent: true });
export const useCancelOrder  = () => useOrderMutation("cancel",   { idempotent: true });
