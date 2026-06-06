"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@/lib/schemas";
import { useRegister } from "@/hooks/useAuth";
import { normalizeApiError } from "@/lib/errors";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { toast } from "@/stores/ui";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Gamepad2, Briefcase } from "lucide-react";

const roles = [
  {
    value: "customer" as const,
    label: "Khách hàng",
    desc: "Thuê người cày",
    icon: Gamepad2,
  },
  {
    value: "booster" as const,
    label: "Booster",
    desc: "Nhận đơn cày thuê",
    icon: Briefcase,
  },
];

export function RegisterForm() {
  const router = useRouter();
  const reg = useRegister();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "customer" },
  });

  const role = useWatch({ control, name: "role" });

  const onSubmit = (values: RegisterInput) => {
    reg.mutate(values, {
      onSuccess: () => {
        toast.success("Đăng ký thành công! Kiểm tra email để xác minh.");
        router.replace("/");
      },
      onError: (err) => {
        const e = normalizeApiError(err);
        if (e.fieldErrors) {
          for (const [k, msg] of Object.entries(e.fieldErrors)) {
            setError(k as keyof RegisterInput, { message: msg });
          }
        }
        if (e.status === 429) {
          toast.error(
            e.retryAfter ? `Thử lại sau ${e.retryAfter}s` : "Thử quá nhiều lần."
          );
        } else if (e.status !== 422) {
          toast.error(e.message);
        }
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Tạo tài khoản</h1>

      {/* Role picker */}
      <div className="grid grid-cols-2 gap-3">
        {roles.map(({ value, label, desc, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => setValue("role", value)}
            className={cn(
              "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors",
              role === value
                ? "border-primary bg-primary/10"
                : "border-border bg-surface-2"
            )}
          >
            <Icon
              className={cn(
                "size-5",
                role === value ? "text-primary" : "text-muted"
              )}
            />
            <span className="text-sm font-semibold">{label}</span>
            <span className="text-xs text-muted">{desc}</span>
          </button>
        ))}
      </div>
      {errors.role && (
        <p className="-mt-2 text-xs text-danger">{errors.role.message}</p>
      )}

      <Input
        id="display_name"
        label="Tên hiển thị"
        error={errors.display_name?.message}
        {...register("display_name")}
      />
      <Input
        id="email"
        type="email"
        label="Email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <Input
        id="phone"
        label="Số điện thoại"
        placeholder="0901234567"
        inputMode="numeric"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <Input
        id="password"
        type="password"
        label="Mật khẩu"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <Input
        id="password_confirmation"
        type="password"
        label="Nhập lại mật khẩu"
        autoComplete="new-password"
        error={errors.password_confirmation?.message}
        {...register("password_confirmation")}
      />

      <Button type="submit" fullWidth loading={reg.isPending}>
        Đăng ký
      </Button>

      <p className="text-center text-sm text-muted">
        Đã có tài khoản?{" "}
        <Link href="/login" className="font-medium text-primary">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
