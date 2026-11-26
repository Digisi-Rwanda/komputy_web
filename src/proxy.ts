import { createRemoteJWKSet, jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";

const API_URL = (process.env.API_URL ? process.env.API_URL.replace(/^(?!https?:\/\/)/, "http://") : "http://localhost:4100"); // Render hostport has no scheme
// Cached by jose (refetches on unknown kid, cooldown 30 s).
const JWKS = createRemoteJWKSet(new URL(process.env.JWKS_URL ?? `${API_URL}/api/auth/jwks`));

const APP = ["/hub", "/home", "/ecl", "/leases", "/admin", "/account", "/notifications", "/activity", "/help", "/locked", "/platform", "/onboarding", "/select-workspace", "/new-workspace"];

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const token = req.cookies.get("komputy_access")?.value;
  const claims = token ? await jwtVerify(token, JWKS, { issuer: "komputy", audience: "komputy-api", algorithms: ["EdDSA"] }).then((r) => r.payload, () => null) : null;
  const ok = claims?.typ === "access" && (!pathname.startsWith("/platform") || !!claims.staff);
  if (ok) return NextResponse.next();
  if (claims && pathname.startsWith("/platform")) return NextResponse.redirect(new URL("/hub", req.url));
  // Expired/missing access but a refresh cookie: let it through, the client refreshes on the first 401.
  if (!claims && req.cookies.has("komputy_refresh")) return NextResponse.next();
  const url = new URL("/sign-in", req.url);
  url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  // Static list (Next requires literals); keep in sync with APP above.
  matcher: ["/hub","/hub/:path*","/home","/home/:path*","/ecl","/ecl/:path*","/leases","/leases/:path*","/admin","/admin/:path*","/account","/account/:path*","/notifications","/notifications/:path*","/activity","/activity/:path*","/help","/help/:path*","/locked","/locked/:path*","/platform","/platform/:path*","/onboarding","/onboarding/:path*","/select-workspace","/select-workspace/:path*","/new-workspace","/new-workspace/:path*"],
};
