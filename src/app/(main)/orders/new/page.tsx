"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useGames, useGame } from "@/hooks/useGames";
import { useCreateOrder } from "@/hooks/useCreateOrder";
import { useWallet } from "@/hooks/useWallet";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toast } from "@/stores/ui";
import { normalizeApiError } from "@/lib/errors";
import { formatVND, cn } from "@/lib/utils";
import type { Game } from "@/types/api";
import { ChevronLeft, ChevronRight, Gamepad2, Check } from "lucide-react";

// ─── Step types ───────────────────────────────────────────────────────────────

interface StepState {
  game: Game | null;
  server_id: number | null;
  mode_id: number | null;
  current_rank_id: number | null;
  target_rank_id: number | null;
  title: string;
  description: string;
  game_account: string;
  price: string; // string for input, parse on submit
  deadline_at: string; // datetime-local value
}

const INIT: StepState = {
  game: null,
  server_id: null,
  mode_id: null,
  current_rank_id: null,
  target_rank_id: null,
  title: "",
  description: "",
  game_account: "",
  price: "",
  deadline_at: "",
};

const STEPS = ["Chọn game", "Chi tiết", "Xác nhận"];

// ─── Root page ────────────────────────────────────────────────────────────────

export default function NewOrderPage() {
  const [step, setStep] = useState(0);
  const [state, setState] = useState<StepState>(INIT);
  const router = useRouter();
  const { mutateAsync, isPending } = useCreateOrder();

  const update = (patch: Partial<StepState>) =>
    setState((s) => ({ ...s, ...patch }));

  const handleSubmit = async () => {
    try {
      const price = parseInt(state.price.replace(/\D/g, ""), 10);
      const order = await mutateAsync({
        game_id: state.game!.id,
        server_id: state.server_id,
        mode_id: state.mode_id,
        current_rank_id: state.current_rank_id,
        target_rank_id: state.target_rank_id,
        title: state.title,
        description: state.description || null,
        game_account: state.game_account || null,
        price,
        deadline_at: state.deadline_at
          ? new Date(state.deadline_at).toISOString()
          : null,
      });
      toast.success("Tạo đơn thành công!");
      router.push(`/orders/${order.code}`);
    } catch (err) {
      const { message } = normalizeApiError(err);
      toast.error(message);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header + stepper */}
      <div className="flex items-center gap-3">
        {step > 0 && (
          <button onClick={() => setStep((s) => s - 1)} className="text-muted hover:text-foreground">
            <ChevronLeft className="size-5" />
          </button>
        )}
        <h1 className="text-xl font-bold">Tạo đơn mới</h1>
      </div>

      <Stepper current={step} steps={STEPS} />

      {step === 0 && (
        <StepGame
          selected={state.game}
          onSelect={(g) => { update({ game: g, server_id: null, mode_id: null, current_rank_id: null, target_rank_id: null }); setStep(1); }}
        />
      )}
      {step === 1 && state.game && (
        <StepDetails
          state={state}
          update={update}
          onNext={() => setStep(2)}
        />
      )}
      {step === 2 && (
        <StepConfirm
          state={state}
          isPending={isPending}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

// ─── Stepper ──────────────────────────────────────────────────────────────────

function Stepper({ current, steps }: { current: number; steps: string[] }) {
  return (
    <div className="flex items-center gap-1">
      {steps.map((label, i) => (
        <div key={i} className="flex items-center gap-1">
          <div
            className={cn(
              "flex size-6 items-center justify-center rounded-full text-xs font-bold transition-colors",
              i < current
                ? "bg-primary text-white"
                : i === current
                ? "bg-primary/20 text-primary"
                : "bg-surface-2 text-muted"
            )}
          >
            {i < current ? <Check className="size-3.5" /> : i + 1}
          </div>
          <span
            className={cn(
              "text-xs",
              i === current ? "text-foreground font-medium" : "text-muted"
            )}
          >
            {label}
          </span>
          {i < steps.length - 1 && (
            <ChevronRight className="size-3.5 text-muted" />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Step 0: Game ─────────────────────────────────────────────────────────────

function StepGame({ selected, onSelect }: { selected: Game | null; onSelect: (g: Game) => void }) {
  const { data: games, isLoading } = useGames();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-card bg-surface-2" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {(games ?? []).filter((g) => g.active).map((g) => (
        <button
          key={g.slug}
          onClick={() => onSelect(g)}
          className={cn(
            "flex flex-col items-center gap-2 rounded-card border p-4 text-sm font-medium transition-colors",
            selected?.slug === g.slug
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-surface hover:bg-surface-2 text-foreground"
          )}
        >
          <Gamepad2 className="size-8 text-primary" />
          {g.name}
        </button>
      ))}
    </div>
  );
}

// ─── Step 1: Details ─────────────────────────────────────────────────────────

function StepDetails({
  state,
  update,
  onNext,
}: {
  state: StepState;
  update: (p: Partial<StepState>) => void;
  onNext: () => void;
}) {
  const { data: game } = useGame(state.game?.slug);

  const priceNum = parseInt(state.price.replace(/\D/g, ""), 10) || 0;
  const priceValid = priceNum >= 20_000 && priceNum <= 20_000_000;

  const canNext = state.title.trim().length >= 5 && priceValid;

  // Min datetime-local = now + 2h
  const minDeadline = new Date(Date.now() + 2 * 3_600_000)
    .toISOString()
    .slice(0, 16);
  const maxDeadline = new Date(Date.now() + 30 * 86_400_000)
    .toISOString()
    .slice(0, 16);

  return (
    <div className="flex flex-col gap-4">
      {/* Rank */}
      {game?.ranks && game.ranks.length > 0 && (
        <Card className="flex flex-col gap-3">
          <p className="text-sm font-semibold">Hạng hiện tại → mục tiêu</p>
          <div className="grid grid-cols-2 gap-2">
            <RankSelect
              label="Từ hạng"
              ranks={game.ranks}
              value={state.current_rank_id}
              onChange={(v) => update({ current_rank_id: v })}
            />
            <RankSelect
              label="Lên hạng"
              ranks={game.ranks}
              value={state.target_rank_id}
              onChange={(v) => update({ target_rank_id: v })}
            />
          </div>
        </Card>
      )}

      {/* Server + Mode */}
      {(game?.servers?.length || game?.modes?.length) ? (
        <Card className="flex flex-col gap-3">
          {game.servers && game.servers.length > 0 && (
            <SelectField
              label="Server"
              value={state.server_id?.toString() ?? ""}
              onChange={(v) => update({ server_id: v ? parseInt(v) : null })}
              options={game.servers.map((s) => ({ value: s.id.toString(), label: s.name }))}
            />
          )}
          {game.modes && game.modes.length > 0 && (
            <SelectField
              label="Chế độ"
              value={state.mode_id?.toString() ?? ""}
              onChange={(v) => update({ mode_id: v ? parseInt(v) : null })}
              options={game.modes.map((m) => ({ value: m.id.toString(), label: m.name }))}
            />
          )}
        </Card>
      ) : null}

      {/* Title, description, account, price, deadline */}
      <Card className="flex flex-col gap-3">
        <Input
          id="title"
          label="Tiêu đề đơn *"
          placeholder="VD: Cày rank từ Vàng lên Bạch Kim"
          value={state.title}
          onChange={(e) => update({ title: e.target.value })}
          maxLength={200}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">Mô tả yêu cầu</label>
          <textarea
            className="min-h-[80px] rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm text-foreground placeholder:text-muted outline-none focus:border-primary resize-none"
            placeholder="Yêu cầu cụ thể, thông tin thêm..."
            value={state.description}
            onChange={(e) => update({ description: e.target.value })}
            maxLength={2000}
          />
        </div>
        <Input
          id="game_account"
          label="Tài khoản game (chỉ booster xem)"
          placeholder="Username / password hoặc link"
          value={state.game_account}
          onChange={(e) => update({ game_account: e.target.value })}
        />
        <Input
          id="price"
          label="Giá đơn (VND) *"
          placeholder="VD: 150000"
          value={state.price}
          onChange={(e) => update({ price: e.target.value })}
          error={state.price && !priceValid ? "Giá từ 20.000 đến 20.000.000 VND" : undefined}
        />
        {priceNum >= 20_000 && (
          <p className="text-xs text-muted">= {formatVND(priceNum)}</p>
        )}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">Hạn chót (tuỳ chọn)</label>
          <input
            type="datetime-local"
            min={minDeadline}
            max={maxDeadline}
            value={state.deadline_at}
            onChange={(e) => update({ deadline_at: e.target.value })}
            className="h-11 rounded-xl border border-border bg-surface-2 px-4 text-sm text-foreground outline-none focus:border-primary"
          />
        </div>
      </Card>

      <Button fullWidth onClick={onNext} disabled={!canNext}>
        Tiếp theo <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}

// ─── Step 2: Confirm ──────────────────────────────────────────────────────────

function StepConfirm({
  state,
  isPending,
  onSubmit,
}: {
  state: StepState;
  isPending: boolean;
  onSubmit: () => void;
}) {
  const { data: wallet } = useWallet();
  const price = parseInt(state.price.replace(/\D/g, ""), 10) || 0;
  const canAfford = !wallet || wallet.balance >= price;

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3 text-sm">
        <Row label="Game" value={state.game?.name ?? "—"} />
        <Row label="Tiêu đề" value={state.title} />
        {state.current_rank_id && state.target_rank_id && (
          <Row label="Hạng" value={`${state.current_rank_id} → ${state.target_rank_id}`} />
        )}
        <Row label="Giá" value={<span className="font-bold text-brand-gradient">{formatVND(price)}</span>} />
        {state.deadline_at && (
          <Row label="Hạn chót" value={new Date(state.deadline_at).toLocaleString("vi-VN")} />
        )}
        {state.description && (
          <Row label="Mô tả" value={<span className="whitespace-pre-wrap text-muted">{state.description}</span>} />
        )}
      </Card>

      {wallet && (
        <Card className={cn("text-sm", !canAfford && "border-danger bg-danger/5")}>
          <div className="flex justify-between">
            <span className="text-muted">Số dư ví</span>
            <span className={cn("font-semibold", !canAfford && "text-danger")}>
              {formatVND(wallet.balance)}
            </span>
          </div>
          {!canAfford && (
            <p className="mt-2 text-xs text-danger">
              Số dư không đủ để tạo đơn. Vui lòng nạp thêm tiền vào ví.
            </p>
          )}
        </Card>
      )}

      <Button
        fullWidth
        onClick={onSubmit}
        loading={isPending}
        disabled={!canAfford}
      >
        Xác nhận tạo đơn
      </Button>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="shrink-0 text-muted">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-xl border border-border bg-surface-2 px-4 text-sm text-foreground outline-none focus:border-primary"
      >
        <option value="">— Không chọn —</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function RankSelect({
  label,
  ranks,
  value,
  onChange,
}: {
  label: string;
  ranks: { id: number; name: string }[];
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted">{label}</label>
      <select
        value={value?.toString() ?? ""}
        onChange={(e) => onChange(e.target.value ? parseInt(e.target.value) : null)}
        className="h-10 rounded-xl border border-border bg-surface-2 px-3 text-xs text-foreground outline-none focus:border-primary"
      >
        <option value="">—</option>
        {ranks.map((r) => (
          <option key={r.id} value={r.id}>{r.name}</option>
        ))}
      </select>
    </div>
  );
}
