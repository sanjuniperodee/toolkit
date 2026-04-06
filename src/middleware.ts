import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { TOOL_SUBDOMAIN_SET } from "@/lib/site-config";

function firstLabel(hostname: string): string | null {
  const parts = hostname.split(".");
  if (parts.length < 2) return null;
  return parts[0] ?? null;
}

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const hostname = host.split(":")[0] ?? "";
  const first = firstLabel(hostname);

  if (!first || first === "www") {
    return NextResponse.next();
  }

  if (!TOOL_SUBDOMAIN_SET.has(first)) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  const path = request.nextUrl.pathname;
  const suffix = path === "/" ? "" : path;
  url.pathname = `/sites/${first}${suffix}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
