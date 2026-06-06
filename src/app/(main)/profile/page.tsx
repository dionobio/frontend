"use client";

import { useState } from "react";
import { useMe, useLogout, useUpdateMe } from "@/hooks/useAuth";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { Modal } from "@/components/ui/Modal";
import { OtpModal } from "@/components/auth/OtpModal";
import { toast } from "@/stores/ui";
import { normalizeApiError } from "@/lib/errors";
import { useRouter } from "next/navigation";
import { LogOut, Mail, Phone, BadgeCheck, Pencil } from "lucide-react";

export default function ProfilePage() {
  const { data: user, isLoading } = useMe();
  const logout = useLogout();
  const router = useRouter();
  const [otpOpen, setOtpOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        toast.success("Đã đăng xuất");
        router.replace("/login");
      },
      onError: () => toast.error("Đăng xuất thất bại"),
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-bold">Cá nhân</h1>

      <Card className="flex items-center gap-4">
        <span className="size-14 rounded-full bg-brand-gradient" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold">
            {user?.display_name ?? "Người dùng"}
          </p>
          <Badge tone="primary" className="mt-1 capitalize">
            {user?.role}
          </Badge>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setEditOpen(true)} aria-label="Sửa tên">
          <Pencil className="size-4" />
        </Button>
      </Card>

      <Card className="flex flex-col gap-4">
        <InfoRow
          icon={<Mail className="size-4" />}
          label="Email"
          value={user?.email}
          verified={!!user?.email_verified_at}
        />
        <div className="h-px bg-border" />
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-surface-2 text-muted">
            <Phone className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">Số điện thoại</p>
            <p className="truncate text-sm font-medium">
              {user?.phone ?? "Chưa cập nhật"}
            </p>
          </div>
          {user?.phone_verified_at ? (
            <Badge tone="success">Đã xác minh</Badge>
          ) : (
            user?.phone && (
              <Button size="sm" variant="outline" onClick={() => setOtpOpen(true)}>
                Xác minh
              </Button>
            )
          )}
        </div>
      </Card>

      <Button
        variant="danger"
        fullWidth
        loading={logout.isPending}
        onClick={handleLogout}
      >
        <LogOut className="size-4" />
        Đăng xuất
      </Button>

      {user?.phone && (
        <OtpModal
          open={otpOpen}
          onClose={() => setOtpOpen(false)}
          phone={user.phone}
        />
      )}

      <EditNameModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        current={user?.display_name ?? ""}
      />
    </div>
  );
}

function EditNameModal({
  open,
  onClose,
  current,
}: {
  open: boolean;
  onClose: () => void;
  current: string;
}) {
  const [name, setName] = useState(current);
  const update = useUpdateMe();

  const handleSave = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) return;
    update.mutate(
      { display_name: trimmed },
      {
        onSuccess: () => {
          toast.success("Đã cập nhật tên hiển thị");
          onClose();
        },
        onError: (err) => toast.error(normalizeApiError(err).message),
      }
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="Sửa tên hiển thị">
      <div className="flex flex-col gap-4">
        <Input
          id="display_name"
          label="Tên hiển thị"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          placeholder="Tên của bạn"
        />
        <div className="flex gap-2">
          <Button fullWidth variant="secondary" onClick={onClose}>
            Huỷ
          </Button>
          <Button
            fullWidth
            loading={update.isPending}
            disabled={name.trim().length < 2}
            onClick={handleSave}
          >
            Lưu
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function InfoRow({
  icon,
  label,
  value,
  verified,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  verified?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 items-center justify-center rounded-lg bg-surface-2 text-muted">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">{label}</p>
        <p className="truncate text-sm font-medium">{value}</p>
      </div>
      {verified !== undefined &&
        (verified ? (
          <Badge tone="success">
            <BadgeCheck className="mr-1 size-3" />
            Đã xác minh
          </Badge>
        ) : (
          <Badge tone="warning">Chưa xác minh</Badge>
        ))}
    </div>
  );
}
