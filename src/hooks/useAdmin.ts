"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Paginated } from "@/types/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AdminStats {
  users: { total: number; boosters: number };
  orders: { total: number; open: number; completed: number; disputed: number };
  disputes: { open: number };
  pending: { deposits: number; withdrawals: number };
  system_wallets: {
    escrow_holding: number;
    platform_revenue: number;
    penalty_revenue: number;
    gateway_clearing: number;
  };
}

export interface AdminDispute {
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

export interface AdminDeposit {
  id: number;
  amount: number;
  transfer_ref: string | null;
  bank_name: string | null;
  status: string;
  created_at: string;
}

export interface AdminOrder {
  code: string;
  status: string;
  price: number;
  title: string;
  customer_id: number;
  booster_id: number | null;
  created_at: string;
  game?: { name: string };
}

export interface AdminWithdrawal {
  id: number;
  amount: number;
  fee: number;
  bank_name: string | null;
  status: string;
  created_at: string;
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

export const useAdminStats      = () => useQuery({ queryKey: ["admin-stats"],       queryFn: async () => { const { data } = await api.get<AdminStats>("/admin/stats"); return data; }, staleTime: 30_000 });
export const useAdminOrders     = (status?: string) => useQuery({ queryKey: ["admin-orders", status], queryFn: async () => { const { data } = await api.get<Paginated<AdminOrder>>("/admin/orders", { params: status ? { status } : {} }); return data; }, staleTime: 15_000 });
export const useAdminDisputes   = () => useQuery({ queryKey: ["admin-disputes"],    queryFn: async () => { const { data } = await api.get<Paginated<AdminDispute>>("/admin/disputes"); return data; }, staleTime: 15_000 });
export const useAdminDeposits   = () => useQuery({ queryKey: ["admin-deposits"],    queryFn: async () => { const { data } = await api.get<Paginated<AdminDeposit>>("/admin/deposits"); return data; }, staleTime: 15_000 });
export const useAdminWithdrawals = () => useQuery({ queryKey: ["admin-withdrawals"], queryFn: async () => { const { data } = await api.get<Paginated<AdminWithdrawal>>("/admin/withdrawals"); return data; }, staleTime: 15_000 });

function adminAction(path: string, idempotent = false) {
  const headers: Record<string, string> = {};
  if (idempotent) headers["Idempotency-Key"] = `${path}-${Date.now()}`;
  return api.post<{ ok: boolean }>(path, {}, { headers });
}

function useAdminMutation(invalidateKey: string) {
  const qc = useQueryClient();
  return (path: string, idempotent = false) =>
    useMutation({
      mutationFn: () => adminAction(path, idempotent),
      onSuccess: () => qc.invalidateQueries({ queryKey: [invalidateKey] }),
    });
}

export function useResolveDispute(id: number, resolution: string, splitCustomer?: number, splitBooster?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      api.post<{ ok: boolean }>(
        `/admin/disputes/${id}/resolve`,
        { resolution, split_customer: splitCustomer, split_booster: splitBooster },
        { headers: { "Idempotency-Key": `dispute-${id}-${resolution}-${Date.now()}` } }
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-disputes"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });
}

export function useApproveDeposit(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      api.post<{ ok: boolean }>(`/admin/deposits/${id}/approve`, {}, { headers: { "Idempotency-Key": `deposit-${id}-approve-${Date.now()}` } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-deposits"] }),
  });
}

export function useRejectDeposit(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (admin_note?: string) => api.post<{ ok: boolean }>(`/admin/deposits/${id}/reject`, { admin_note }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-deposits"] }),
  });
}

export function useApproveWithdrawal(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (admin_note?: string) => api.post<{ ok: boolean }>(`/admin/withdrawals/${id}/approve`, { admin_note }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-withdrawals"] }),
  });
}

export function useRejectWithdrawal(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (admin_note?: string) =>
      api.post<{ ok: boolean }>(`/admin/withdrawals/${id}/reject`, { admin_note }, { headers: { "Idempotency-Key": `withdraw-${id}-reject-${Date.now()}` } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-withdrawals"] }),
  });
}
