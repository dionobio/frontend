"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, fetchCsrf } from "@/lib/api";
import type { User } from "@/types/api";

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: async (): Promise<User | null> => {
      try {
        const { data } = await api.get<User>("/me");
        return data;
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

interface LoginPayload {
  login: string; // email hoặc số điện thoại
  password: string;
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      await fetchCsrf();
      const { data } = await api.post<User>("/auth/login", payload);
      return data;
    },
    onSuccess: (user) => {
      qc.setQueryData(["me"], user);
    },
  });
}

interface RegisterPayload {
  display_name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
  role: "customer" | "booster";
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      await fetchCsrf();
      const { data } = await api.post<User>("/auth/register", payload);
      return data;
    },
    onSuccess: (user) => {
      qc.setQueryData(["me"], user);
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await api.post("/auth/logout");
    },
    onSuccess: () => {
      qc.setQueryData(["me"], null);
      qc.clear();
    },
  });
}

export function useUpdateMe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      display_name?: string;
      avatar_url?: string | null;
      bio?: string | null;
    }) => {
      const { data } = await api.patch<User>("/me", payload);
      return data;
    },
    onSuccess: (user) => {
      qc.setQueryData(["me"], user);
    },
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: async () => {
      await api.post("/auth/email/verification-notification");
    },
  });
}
