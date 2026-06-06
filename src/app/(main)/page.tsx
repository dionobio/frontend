"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { GameCard, GameCardSkeleton } from "@/components/game/GameCard";
import { useGames } from "@/hooks/useGames";
import {
  ShieldCheck,
  Store,
  PlusCircle,
  Wallet,
  Gavel,
  FileLock2,
  Ban,
  UserPlus,
  Swords,
  CheckCircle2,
} from "lucide-react";

export default function HomePage() {
  const { data: games, isLoading } = useGames();

  return (
    <div className="flex flex-col gap-8">
      <HeroSection />
      <FeaturedGames games={games} isLoading={isLoading} />
      <ProcessSection />
      <TrustSection />
    </div>
  );
}

function HeroSection() {
  return (
    <Card className="relative overflow-hidden bg-brand-gradient p-6">
      <div className="relative z-10 flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold leading-tight text-white">
            Cày thuê game an toàn với{" "}
            <span className="underline decoration-white/40">ký quỹ bảo vệ</span>
          </h1>
          <p className="mt-2 max-w-md text-sm text-white/85">
            Tiền được giữ an toàn cho đến khi đơn hoàn thành. Có tranh chấp,
            admin xử lý. Minh bạch từng giao dịch.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/orders/new">
            <Button variant="secondary" size="md">
              <PlusCircle className="size-4" />
              Tạo đơn ngay
            </Button>
          </Link>
          <Link href="/marketplace">
            <Button
              variant="ghost"
              size="md"
              className="border border-white/30 text-white hover:bg-white/10"
            >
              <Store className="size-4" />
              Xem chợ đơn
            </Button>
          </Link>
        </div>
      </div>
      <ShieldCheck className="absolute -right-6 -bottom-6 size-40 text-white/10" />
    </Card>
  );
}

function FeaturedGames({
  games,
  isLoading,
}: {
  games?: { slug: string; name: string; icon_url: string | null }[];
  isLoading: boolean;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold">Game phổ biến</h2>
        <Link href="/marketplace" className="text-sm font-medium text-primary">
          Tất cả
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <GameCardSkeleton key={i} />)
          : games?.map((g) => <GameCard key={g.slug} game={g as never} />)}
      </div>
    </section>
  );
}

const steps = [
  {
    icon: UserPlus,
    title: "Customer tạo đơn + ký quỹ",
    desc: "Đăng đơn với rank mục tiêu và giá. Tiền được khóa an toàn trong ký quỹ.",
  },
  {
    icon: Swords,
    title: "Booster nhận và hoàn thành",
    desc: "Booster uy tín nhận đơn, cày đến rank yêu cầu rồi nộp kết quả.",
  },
  {
    icon: CheckCircle2,
    title: "Xác nhận và giải ngân",
    desc: "Customer xác nhận hoặc hệ thống tự giải ngân sau 72h. Tiền về booster.",
  },
];

function ProcessSection() {
  return (
    <section>
      <h2 className="mb-3 text-base font-semibold">Quy trình 3 bước</h2>
      <div className="flex flex-col gap-3">
        {steps.map((s, i) => (
          <Card key={i} className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient font-bold text-primary-fg">
              {i + 1}
            </span>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <s.icon className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">{s.title}</h3>
              </div>
              <p className="mt-1 text-sm text-muted">{s.desc}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

const trust = [
  { icon: ShieldCheck, title: "Ký quỹ bảo vệ", desc: "Tiền giữ an toàn tới khi đơn xong." },
  { icon: Gavel, title: "Admin xử lý tranh chấp", desc: "Có vấn đề? Admin phân xử công bằng." },
  { icon: FileLock2, title: "Audit & log đầy đủ", desc: "Mọi thao tác được ghi lại minh bạch." },
  { icon: Ban, title: "Không giao dịch ngoài", desc: "Mọi thanh toán qua nền tảng, an toàn." },
];

function TrustSection() {
  return (
    <section>
      <h2 className="mb-3 text-base font-semibold">An toàn & tin cậy</h2>
      <div className="grid grid-cols-2 gap-3">
        {trust.map((t, i) => (
          <Card key={i} className="flex flex-col gap-2">
            <t.icon className="size-6 text-primary" />
            <h3 className="text-sm font-semibold">{t.title}</h3>
            <p className="text-xs text-muted">{t.desc}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-3 flex items-center gap-3 bg-surface-2">
        <Wallet className="size-5 text-accent" />
        <p className="text-xs text-muted">
          Số dư nội bộ dùng để ký quỹ và thanh toán. Đây không phải ví điện tử.
        </p>
      </Card>
    </section>
  );
}
