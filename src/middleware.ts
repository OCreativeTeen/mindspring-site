import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { locales, defaultLocale } from "@/i18n/config";

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // 靜態遊戲（public/games）不走語系重定向
  if (pathname === "/games" || pathname.startsWith("/games/")) {
    return NextResponse.next();
  }

  // 根路径重定向到中文
  if (pathname === "/") {
    return NextResponse.redirect(new URL(`/${defaultLocale}`, request.url));
  }

  // 检查首段是否为有效 locale
  const segment = pathname.split("/")[1];
  if (locales.includes(segment as "zh" | "zh-TW" | "en")) {
    return NextResponse.next();
  }

  // 非 locale 路径，重定向到中文
  return NextResponse.redirect(new URL(`/${defaultLocale}${pathname}`, request.url));
}

export const config = {
  matcher: ["/((?!_next|api|games|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
