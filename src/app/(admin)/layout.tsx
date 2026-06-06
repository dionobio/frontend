"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMe } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Scale, ArrowDownCircle, ArrowUpCircle, ShoppingBag } from "lucide-react";

const NAV = [
  { href: "/admin",             label: "Dashboard",   icon: LayoutDashboard },
  { href: "/admin/orders",      label: "Đơn hàng",    icon: ShoppingBag },
  { href: "/admin/disputes",    label: "Tranh chấp",  icon: Scale },
  { href: "/admin/deposits",    label: "Nạp tiền",    icon: ArrowDownCircle },
  { href: "/admin/withdrawals", label: "Rút tiền",    icon: ArrowUpCircle },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: me, isLoading } = useMe();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && (!me || me.role !== "admin")) {
      router.replace("/");
    }
  }, [isLoading, me, router]);

  if (isLoading || !me || me.role !== "admin") return null;

  return (
    <div className="flex min-h-full">
      {/* Sidebar desktop */}
      <aside className="hidden w-52 shrink-0 border-r border-border bg-surface md:flex md:flex-col">
        <div className="px-5 py-4">
          <span className="text-xs font-bold uppercase tracking-widest text-muted">Admin</span>
        </div>
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 px-5 py-3 text-sm font-medium transition-colors",
              pathname === href ? "bg-surface-2 text-primary" : "text-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4" /> {label}
          </Link>
        ))}
      </aside>

      <div className="flex flex-1 flex-col">
        {/* Mobile top nav */}
        <nav className="flex gap-1 overflow-x-auto border-b border-border bg-surface px-4 py-2 md:hidden">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium",
                pathname === href ? "bg-surface-2 text-primary" : "text-muted"
              )}
            >
              <Icon className="size-3.5" /> {label}
            </Link>
          ))}
        </nav>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
