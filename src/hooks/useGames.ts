"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import type { Game } from "@/types/api";

const PUBLIC_BASE = process.env.NEXT_PUBLIC_API_URL + "/api/v1";

// Catalog công khai — không cần cookie/credentials.
const publicClient = axios.create({
  baseURL: PUBLIC_BASE,
  headers: { Accept: "application/json" },
});

export function useGames() {
  return useQuery({
    queryKey: ["games"],
    queryFn: async (): Promise<Game[]> => {
      // Endpoint không phân trang → trả mảng phẳng.
      const { data } = await publicClient.get<Game[]>("/games");
      return data;
    },
    staleTime: 10 * 60 * 1000,
  });
}

export function useGame(slug: string | undefined) {
  return useQuery({
    queryKey: ["game", slug],
    queryFn: async (): Promise<Game> => {
      const { data } = await publicClient.get<Game>(`/games/${slug}`);
      return data;
    },
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
  });
}
