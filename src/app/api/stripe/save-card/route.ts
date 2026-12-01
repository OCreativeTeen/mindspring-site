import { NextResponse } from "next/server";
import type { Locale } from "@/i18n/config";
import { createSaveCardSession, isLocale, requestOrigin } from "@/lib/stripe-setup";

export async function POST(request: Request) {
  let body: { consent?: unknown; locale?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  if (body.consent !== true) {
    return NextResponse.json({ error: "consent_required" }, { status: 400 });
  }
  const locale: Locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : "zh-TW";
  try {
    const url = await createSaveCardSession({ locale, origin: requestOrigin(request) });
    return NextResponse.json({ url });
  } catch (error) {
    const notConfigured = error instanceof Error && error.message === "not_configured";
    return NextResponse.json(
      { error: notConfigured ? "not_configured" : "stripe_error" },
      { status: notConfigured ? 503 : 502 },
    );
  }
}
