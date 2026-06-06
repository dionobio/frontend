import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { Game } from "@/types/api";
import { Gamepad2 } from "lucide-react";

export function GameCard({ game }: { game: Game }) {
  return (
    <Link href={`/marketplace?game=${game.slug}`}>
      <Card className="flex flex-col items-center gap-2 py-5 transition-colors hover:bg-surface-2">
        <span className="flex size-12 items-center justify-center rounded-xl bg-brand-gradient">
          {game.icon_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={game.icon_url}
              alt={game.name}
              className="size-12 rounded-xl object-cover"
            />
          ) : (
            <Gamepad2 className="size-6 text-primary-fg" />
          )}
        </span>
        <span className="line-clamp-2 text-center text-xs font-medium">
          {game.name}
        </span>
      </Card>
    </Link>
  );
}

export function GameCardSkeleton() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-border bg-surface py-5">
      <div className="size-12 animate-pulse rounded-xl bg-surface-2" />
      <div className="h-3 w-16 animate-pulse rounded bg-surface-2" />
    </div>
  );
}
