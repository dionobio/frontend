"use client";

import { useWallet } from "@/hooks/useWallet";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { formatVND } from "@/lib/utils";
import { Wallet, Info } from "lucide-react";

export default function WalletPage() {
  const { data, isLoading, isError, refetch } = useWallet();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Ví của tôi</h1>

      {isLoading ? (
        <Skeleton className="h-32" />
      ) : isError ? (
        <ErrorState description="Không thể tải ví." onRetry={() => refetch()} />
      ) : data ? (
        <>
          <Card className="flex flex-col items-center gap-2 py-8">
            <Wallet className="size-10 text-primary" />
            <p className="text-sm text-muted">Số dư khả dụng</p>
            <p className="text-3xl font-bold text-brand-gradient">
              {formatVND(data.balance)}
            </p>
            <p className="text-xs text-muted">{data.currency}</p>
          </Card>

          <Card className="flex items-start gap-3 bg-surface-2">
            <Info className="mt-0.5 size-4 shrink-0 text-muted" />
            <p className="text-xs text-muted">
              Số dư được giữ trong escrow khi tạo đơn và giải phóng sau khi đơn hoàn thành.
              Nạp/rút tiền thực tế sẽ hỗ trợ sau khi tích hợp cổng thanh toán.
            </p>
          </Card>
        </>
      ) : null}
    </div>
  );
}
