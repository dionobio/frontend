"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import type { MarketplaceOrder, Paginated } from "@/types/api";

const PUBLIC_BASE = process.env.NEXT_PUBLIC_API_URL + "/api/v1";

const publicClient = axios.create({
  baseURL: PUBLIC_BASE,
  headers: { Accept: "application/json" },
});

export interface MarketplaceFilters {
  game?: string;
  min_price?: number;
  max_price?: number;
  sort?: "newest" | "price_asc" | "price_desc";
}

export function useMarketplace(filters: MarketplaceFilters = {}) {
  return useQuery({
    queryKey: ["marketplace", filters],
    queryFn: async (): Promise<Paginated<MarketplaceOrder>> => {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== undefined && v !== "")
      );
      const { data } = await publicClient.get<Paginated<MarketplaceOrder>>(
        "/marketplace",
        { params }
      );
      return data;
    },
    staleTime: 30 * 1000,
  });
}

export function useMarketplaceOrder(code: string | undefined) {
  return useQuery({
    queryKey: ["marketplace-order", code],
    queryFn: async (): Promise<MarketplaceOrder> => {
      const { data } = await publicClient.get<MarketplaceOrder>(
        `/marketplace/${code}`
      );
      return data;
    },
    enabled: !!code,
  });
}
