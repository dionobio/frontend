"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Home, Store, PlusCircle, ClipboardList, User, LogIn } from "lucide-react";
import { useMe } from "@/hooks/useAuth";

const items = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/marketplace", label: "Chợ đơn", icon: Store },
  { href: "/orders/new", label: "Tạo đơn", icon: PlusCircle, primary: true },
  { href: "/orders", label: "Đơn của tôi", icon: ClipboardList },
];

export function BottomNav() {
  const pathname = usePathname();
  const { data: user } = useMe();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const profileItem = user
    ? { href: "/profile", label: "Cá nhân", icon: User }
    : { href: "/login", label: "Đăng nhập", icon: LogIn };

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 backdrop-blur md:hidden">
      <ul className="flex items-stretch justify-around">
        {[...items, profileItem].map(({ href, label, icon: Icon, ...rest }) => {
          const primary = (rest as { primary?: boolean }).primary;
          const active = isActive(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] transition-colors",
                  active ? "text-primary" : "text-muted"
                )}
              >
                {primary ? (
                  <span className="flex size-9 -mt-3 items-center justify-center rounded-full bg-brand-gradient text-primary-fg glow-primary">
                    <Icon className="size-5" />
                  </span>
                ) : (
                  <Icon className="size-5" />
                )}
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
