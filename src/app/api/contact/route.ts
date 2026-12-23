// src/app/api/contact/route.ts
import { NextResponse, type NextRequest } from "next/server";

import { resolveIp, submitContact } from "@/features/contact/submit";

export const runtime = "nodejs";

type OkPayload = { ok: true };

/**
 * The JS path, and the only thing this route serves: JSON in, JSON out, for
 * ContactForm's fetch call.
 *
 * A native form POST does not come here. A browser doing one cannot read a
 * JSON body (it renders it as text on a blank page), so the no-JS path is a
 * Server Action (src/features/contact/actions.ts) that renders its result
 * into the page.
 *
 * Both paths run the same validation, honeypot and rate limiting:
 * submitContact is the shared half.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: unknown = null;
  try {
    body = await req.json();
  } catch {
    // Left null. submitContact answers it as "badrequest", after the rate
    // limiter, so a flood of unparseable posts is throttled too.
  }

  const ip = resolveIp(req.headers.get("x-forwarded-for"), req.headers.get("x-real-ip"));
  const outcome = await submitContact(body, ip);

  if (!outcome.ok) {
    return NextResponse.json(outcome.payload, { status: outcome.status });
  }
  return NextResponse.json({ ok: true } satisfies OkPayload, { status: 200 });
}
