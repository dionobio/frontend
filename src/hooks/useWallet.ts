"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Wallet } from "@/types/api";

export function useWallet() {
  return useQuery({
    queryKey: ["wallet"],
    queryFn: async (): Promise<Wallet> => {
      const { data } = await api.get<Wallet>("/wallet");
      return data;
    },
    staleTime: 30 * 1000,
  });
}
