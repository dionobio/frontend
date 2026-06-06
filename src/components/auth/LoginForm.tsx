"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/schemas";
import { useLogin } from "@/hooks/useAuth";
import { normalizeApiError } from "@/lib/errors";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { toast } from "@/stores/ui";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (values: LoginInput) => {
    login.mutate(values, {
      onSuccess: (user) => {
        toast.success("Đăng nhập thành công");
        if (user.role === "admin") {
          router.replace("/admin");
        } else {
          router.replace(params.get("next") || "/");
        }
      },
      onError: (err) => {
        const e = normalizeApiError(err);
        if (e.fieldErrors) {
          for (const [k, msg] of Object.entries(e.fieldErrors)) {
            setError(k as keyof LoginInput, { message: msg });
          }
        }
        if (e.status === 429) {
          toast.error(
            e.retryAfter
              ? `Thử lại sau ${e.retryAfter}s`
              : "Bạn thử quá nhiều lần, vui lòng chờ."
          );
        } else if (e.status === 422 && !e.fieldErrors) {
          toast.error(e.message);
        } else if (e.status !== 422) {
          toast.error(e.message);
        }
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Đăng nhập</h1>

      <Input
        id="login"
        label="Email hoặc số điện thoại"
        autoComplete="username"
        error={errors.login?.message}
        {...register("login")}
      />
      <Input
        id="password"
        type="password"
        label="Mật khẩu"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />

      <Button type="submit" fullWidth loading={login.isPending}>
        Đăng nhập
      </Button>

      <p className="text-center text-sm text-muted">
        Chưa có tài khoản?{" "}
        <Link href="/register" className="font-medium text-primary">
          Đăng ký ngay
        </Link>
      </p>
    </form>
  );
}
