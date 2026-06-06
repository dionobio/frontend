import { Gamepad2 } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-4 py-10">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand-gradient glow-primary">
          <Gamepad2 className="size-6 text-primary-fg" />
        </span>
        <span className="text-2xl font-bold text-brand-gradient">XBOOST</span>
      </Link>
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
