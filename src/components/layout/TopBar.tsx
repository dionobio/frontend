"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMe } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { Gamepad2 } from "lucide-react";

const navLinks = [
  { href: "/", label: "Trang chủ" },
  { href: "/marketplace", label: "Chợ đơn" },
  { href: "/orders", label: "Đơn của tôi" },
  { href: "/wallet", label: "Ví" },
];

export function TopBar() {
  const pathname = usePathname();
  const { data: user } = useMe();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand-gradient">
            <Gamepad2 className="size-5 text-primary-fg" />
          </span>
          <span className="text-lg tracking-tight">
            <span className="text-brand-gradient">XBOOST</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-surface-2 text-primary"
                    : "text-muted hover:text-foreground"
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {user?.role === "admin" && (
            <Link href="/admin" className="rounded-lg px-3 py-1.5 text-sm font-semibold text-warning transition-colors hover:text-foreground">
              ⚙ Admin
            </Link>
          )}
          {user ? (
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-full bg-surface-2 px-3 py-1.5 text-sm"
            >
              <span className="size-6 rounded-full bg-brand-gradient" />
              <span className="hidden sm:inline max-w-24 truncate">
                {user.display_name}
              </span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted hover:text-foreground transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-brand-gradient px-3 py-1.5 text-sm font-semibold text-primary-fg"
              >
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
