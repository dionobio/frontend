"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface SendOtpResponse {
  ok: boolean;
  debug_code?: string; // chỉ có ở non-production
}

export function useSendOtp() {
  return useMutation({
    mutationFn: async (phone: string) => {
      const { data } = await api.post<SendOtpResponse>("/auth/otp/send", {
        phone,
      });
      return data;
    },
  });
}

export function useVerifyOtp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { phone: string; code: string }) => {
      const { data } = await api.post<{ ok: boolean }>(
        "/auth/otp/verify",
        payload
      );
      return data;
    },
    onSuccess: () => {
      // phone_verified_at đã đổi -> refetch /me
      qc.invalidateQueries({ queryKey: ["me"] });
    },
  });
}
