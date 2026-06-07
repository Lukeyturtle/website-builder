import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000";
const ROOT_HOST = ROOT_DOMAIN.split(":")[0];

export async function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const hostHeader = req.headers.get("host") ?? "";
  const host = hostHeader.split(":")[0].toLowerCase();

  // 1) Skip internals & static
  if (
    url.pathname.startsWith("/_next") ||
    url.pathname.startsWith("/api") ||
    url.pathname.startsWith("/site/") ||
    url.pathname.startsWith("/templates/") ||
    url.pathname.startsWith("/favicon")
  ) {
    return await refreshSession(req);
  }

  // 2) Apex / www → editor app (refresh supabase session)
  if (host === ROOT_HOST || host === `www.${ROOT_HOST}`) {
    return await refreshSession(req);
  }

  // 3) Subdomain or custom domain → resolve to a published site
  const siteId = await resolveHostToSiteId(host);
  if (!siteId) {
    // Unknown host — show a generic 404 from the app
    return NextResponse.rewrite(new URL("/not-found", req.url));
  }

  const rewriteUrl = new URL(`/site/${siteId}${url.pathname === "/" ? "" : url.pathname}`, req.url);
  rewriteUrl.search = url.search;
  return NextResponse.rewrite(rewriteUrl);
}

// Refresh Supabase auth cookies so server components see a fresh session.
async function refreshSession(req: NextRequest) {
  const response = NextResponse.next();
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return response;
  }
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(
          cookiesToSet: Array<{
            name: string;
            value: string;
            options?: Parameters<typeof response.cookies.set>[2];
          }>,
        ) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );
  await supabase.auth.getUser();
  return response;
}

async function resolveHostToSiteId(host: string): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  let query: string;
  if (host.endsWith(`.${ROOT_HOST}`)) {
    const subdomain = host.slice(0, host.length - ROOT_HOST.length - 1);
    if (!subdomain || subdomain === "www") return null;
    query = `subdomain=eq.${encodeURIComponent(subdomain)}&published=eq.true`;
  } else {
    query = `custom_domain=eq.${encodeURIComponent(host)}&custom_domain_verified=eq.true&published=eq.true`;
  }

  const res = await fetch(`${url}/rest/v1/sites?${query}&select=id&limit=1`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{ id: string }>;
  return rows[0]?.id ?? null;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
