"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useMarketplace, type MarketplaceFilters } from "@/hooks/useMarketplace";
import { useGames } from "@/hooks/useGames";
import { OrderCard } from "@/components/order/OrderCard";
import { OrderCardSkeleton } from "@/components/order/OrderCardSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { cn } from "@/lib/utils";
import { Store } from "lucide-react";

function MarketplaceContent() {
  const params = useSearchParams();
  const router = useRouter();
  const gameSlug = params.get("game") ?? undefined;
  const [sort, setSort] = useState<MarketplaceFilters["sort"]>("newest");

  const { data: games } = useGames();
  const { data, isLoading, isError, refetch, isFetching } = useMarketplace({
    game: gameSlug,
    sort,
  });

  const setGame = (slug?: string) => {
    const q = new URLSearchParams(params.toString());
    if (slug) q.set("game", slug);
    else q.delete("game");
    router.push(`/marketplace?${q.toString()}`);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Chợ đơn</h1>
        {data?.meta && (
          <span className="text-xs text-muted">{data.meta.total} đơn mở</span>
        )}
      </div>

      {/* Game filter chips */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        <FilterChip active={!gameSlug} onClick={() => setGame(undefined)}>
          Tất cả
        </FilterChip>
        {games?.map((g) => (
          <FilterChip
            key={g.slug}
            active={gameSlug === g.slug}
            onClick={() => setGame(g.slug)}
          >
            {g.name}
          </FilterChip>
        ))}
      </div>

      {/* Sort */}
      <div className="flex gap-2">
        {(
          [
            ["newest", "Mới nhất"],
            ["price_asc", "Giá thấp"],
            ["price_desc", "Giá cao"],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            onClick={() => setSort(val)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              sort === val
                ? "bg-surface-2 text-primary"
                : "text-muted hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <OrderCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          description="Không thể tải danh sách đơn. Kiểm tra kết nối và thử lại."
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <div
          className={cn(
            "grid grid-cols-1 gap-3 sm:grid-cols-2",
            isFetching && "opacity-60"
          )}
        >
          {data.data.map((order) => (
            <OrderCard key={order.code} order={order} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Store className="size-12" />}
          title="Chưa có đơn nào"
          description={
            gameSlug
              ? "Game này chưa có đơn đang mở. Thử game khác nhé."
              : "Hiện chưa có đơn đang mở. Quay lại sau nhé."
          }
        />
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
        active
          ? "border-primary bg-primary/15 text-primary"
          : "border-border bg-surface text-muted hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-muted">Đang tải…</div>}>
      <MarketplaceContent />
    </Suspense>
  );
}
