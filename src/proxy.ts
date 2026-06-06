import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes yêu cầu đăng nhập. Mọi route khác (/, /marketplace, /orders/{code} preview)
// là công khai. /orders (đơn của tôi) và /orders/new được bảo vệ riêng bên dưới.
const PROTECTED_EXACT = ["/orders", "/orders/new", "/wallet", "/profile"];
const PROTECTED_PREFIX = ["/wallet/", "/profile/", "/admin"];

// Routes chỉ dành cho khách (đã đăng nhập thì đẩy về trang chủ).
const GUEST_ONLY = ["/login", "/register"];

function isProtected(pathname: string): boolean {
  if (PROTECTED_EXACT.includes(pathname)) return true;
  return PROTECTED_PREFIX.some((p) => pathname.startsWith(p));
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Laravel session cookie (HttpOnly). Chỉ kiểm tra tồn tại, không giải mã.
  // Tên cookie = Str::slug(APP_NAME)."-session" => "xboost-session".
  const hasSession =
    req.cookies.has("xboost-session") ||
    req.cookies.has("laravel-session") ||
    req.cookies.has("laravel_session");

  if (!hasSession && isProtected(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.json|icons).*)"],
};
