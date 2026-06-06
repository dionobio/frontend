"use client";

import { useAdminStats } from "@/hooks/useAdmin";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatVND } from "@/lib/utils";
import { Users, ShoppingBag, Scale, Clock } from "lucide-react";

export default function AdminDashboard() {
  const { data, isLoading } = useAdminStats();

  if (isLoading) return <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{Array.from({length:8}).map((_,i) => <Skeleton key={i} className="h-24"/>)}</div>;
  if (!data) return null;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold">Dashboard</h1>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon={<Users className="size-5"/>} label="Tổng user" value={data.users.total} sub={`${data.users.boosters} booster`}/>
        <StatCard icon={<ShoppingBag className="size-5"/>} label="Tổng đơn" value={data.orders.total} sub={`${data.orders.open} đang mở`}/>
        <StatCard icon={<Scale className="size-5"/>} label="Tranh chấp mở" value={data.disputes.open} tone="warning"/>
        <StatCard icon={<Clock className="size-5"/>} label="Chờ duyệt" value={data.pending.deposits + data.pending.withdrawals} sub={`${data.pending.deposits} nạp · ${data.pending.withdrawals} rút`} tone="warning"/>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-muted uppercase tracking-wide">Ví hệ thống</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <WalletCard label="Escrow đang giữ"    amount={data.system_wallets.escrow_holding}/>
          <WalletCard label="Doanh thu nền tảng" amount={data.system_wallets.platform_revenue}/>
          <WalletCard label="Doanh thu phạt"     amount={data.system_wallets.penalty_revenue}/>
          <WalletCard label="Gateway clearing"   amount={data.system_wallets.gateway_clearing}/>
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value, sub, tone }: { icon: React.ReactNode; label: string; value: number; sub?: string; tone?: "warning" }) {
  return (
    <Card className="flex flex-col gap-1">
      <div className={`flex items-center gap-2 text-sm ${tone === "warning" ? "text-warning" : "text-muted"}`}>
        {icon} {label}
      </div>
      <p className={`text-2xl font-bold ${tone === "warning" && value > 0 ? "text-warning" : ""}`}>{value}</p>
      {sub && <p className="text-xs text-muted">{sub}</p>}
    </Card>
  );
}

function WalletCard({ label, amount }: { label: string; amount: number }) {
  return (
    <Card className="flex flex-col gap-1">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-lg font-bold text-brand-gradient">{formatVND(amount)}</p>
    </Card>
  );
}
