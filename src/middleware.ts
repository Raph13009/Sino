import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/config";
import { shouldNoIndexDeployment } from "@/lib/site";

const PUBLIC_FILE = /\.(.*)$/;

function applyIndexHeaders(response: NextResponse) {
  if (shouldNoIndexDeployment()) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isKnownStaticAsset =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/brand") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/media") ||
    pathname.startsWith("/video") ||
    pathname === "/llms.txt" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/favicon.ico" ||
    pathname === "/icon.png" ||
    pathname === "/favicon-48.png" ||
    pathname === "/favicon-192.png" ||
    pathname === "/apple-touch-icon.png" ||
    pathname === "/apple-touch-icon-precomposed.png";

  // Only bypass locale routing for known asset trees. A broad `*.ext` bypass
  // lets junk paths like `/wp-login.php` soft-200 as the homepage via [locale].
  if (isKnownStaticAsset) {
    return applyIndexHeaders(NextResponse.next());
  }

  // Unknown extension paths (e.g. .php, .asp) should 404, not rewrite to locale.
  if (PUBLIC_FILE.test(pathname)) {
    return applyIndexHeaders(new NextResponse(null, { status: 404 }));
  }

  // Unlisted executive presentation. One English URL, outside locale chrome.
  const prefixedPresentation = pathname.match(
    /^\/(?:en|fr|zh)\/partnerships(\/.*)?$/,
  );
  if (prefixedPresentation) {
    const url = request.nextUrl.clone();
    url.pathname = `/partnerships${prefixedPresentation[1] ?? ""}`;
    const response = NextResponse.redirect(url, 308);
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return response;
  }

  if (pathname === "/partnerships" || pathname.startsWith("/partnerships/")) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-locale", "en");
    requestHeaders.set("x-opopa-presentation", "1");
    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return response;
  }

  const segments = pathname.split("/").filter(Boolean);
  const maybeLocale = segments[0];

  // Already prefixed with a supported locale (zh)
  if (maybeLocale && locales.includes(maybeLocale as (typeof locales)[number])) {
    if (maybeLocale === defaultLocale) {
      // /en/... → redirect to unprefixed English URL
      const url = request.nextUrl.clone();
      url.pathname = "/" + segments.slice(1).join("/");
      return applyIndexHeaders(NextResponse.redirect(url, 308));
    }
    const response = NextResponse.next();
    response.headers.set("x-locale", maybeLocale);
    return applyIndexHeaders(response);
  }

  // English default: rewrite to /en/... internally
  const url = request.nextUrl.clone();
  url.pathname =
    pathname === "/" ? `/${defaultLocale}` : `/${defaultLocale}${pathname}`;
  const response = NextResponse.rewrite(url);
  response.headers.set("x-locale", defaultLocale);
  return applyIndexHeaders(response);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
