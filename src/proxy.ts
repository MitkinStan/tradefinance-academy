import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Site-wide password gate (HTTP Basic auth). The password comes from the SITE_PASSWORD env var;
// if it is not set (e.g. local development) the site stays open. Any user name is accepted.
// Mobile browsers (detected by User-Agent) skip the gate. This is a convenience, not security:
// the User-Agent is trivially spoofed, e.g. by device emulation in desktop DevTools.
const MOBILE_UA = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i;

export function proxy(request: NextRequest) {
  const password = process.env.SITE_PASSWORD;
  if (!password) return NextResponse.next();

  if (MOBILE_UA.test(request.headers.get("user-agent") ?? "")) return NextResponse.next();

  const header = request.headers.get("authorization");
  if (header?.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const given = decoded.slice(decoded.indexOf(":") + 1);
      if (given === password) return NextResponse.next();
    } catch {
      // Malformed header: fall through to the challenge below.
    }
  }

  return new NextResponse("Требуется пароль", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Trade Finance Academy", charset="UTF-8"' },
  });
}

export const config = {
  // Everything except Next internals; the favicon is requested without credentials by some browsers.
  matcher: ["/((?!_next/static|_next/image|icon.svg).*)"],
};
