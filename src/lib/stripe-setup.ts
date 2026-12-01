import { defaultLocale, locales, type Locale } from "@/i18n/config";

const consentMessage: Record<Locale, string> = {
  "zh-TW":
    "我同意 MindSpring Wellness 在每次諮詢結束後，按約定金額從這張信用卡扣款。若於 24 小時內改期或取消，將收取一次諮詢費用。本次只保存信用卡，不會扣款。",
  zh: "我同意 MindSpring Wellness 在每次咨询结束后，按约定金额从这张信用卡扣款。若在 24 小时内改期或取消，将收取一次咨询费用。本次只保存信用卡，不会扣款。",
  en: "I authorize MindSpring Wellness to charge this card for the agreed fee after each completed session, and one session fee if I cancel or reschedule within 24 hours. Nothing is charged now.",
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function requestOrigin(request: Request): string {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return "https://www.mindspringwellness.ca";
  const proto =
    request.headers.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

type StripeObject = Record<string, unknown>;

class StripeRequestError extends Error {
  constructor(message: string) {
    super(message);
  }
}

function secretKey(): string {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new StripeRequestError("not_configured");
  return key;
}

async function stripeFetch(path: string, method: "GET" | "POST", fields?: Record<string, string>) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${secretKey()}`,
  };
  let body: string | undefined;
  if (fields) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    body = new URLSearchParams(fields).toString();
  }
  const response = await fetch(`https://api.stripe.com/v1${path}`, { method, headers, body });
  const data = (await response.json()) as StripeObject & {
    error?: { message?: string };
  };
  if (!response.ok) {
    throw new StripeRequestError(data.error?.message || "stripe_error");
  }
  return data;
}

export async function createSaveCardSession(options: { locale: Locale; origin: string }) {
  const locale = isLocale(options.locale) ? options.locale : defaultLocale;
  const session = await stripeFetch("/checkout/sessions", "POST", {
    mode: "setup",
    currency: "cad",
    customer_creation: "always",
    "payment_method_types[0]": "card",
    success_url: `${options.origin}/${locale}?card_setup=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${options.origin}/${locale}?card_setup=cancel`,
    "custom_text[submit][message]": consentMessage[locale],
    "metadata[consent]": "charge_after_each_session_and_late_cancel",
    "metadata[business]": "mindspring",
    "setup_intent_data[description]": "MindSpring Wellness — save card for session fees",
    "setup_intent_data[metadata][consent]": "charge_after_each_session_and_late_cancel",
  });
  const url = session.url;
  if (typeof url !== "string" || !url.startsWith("https://checkout.stripe.com/")) {
    throw new StripeRequestError("stripe_error");
  }
  return url;
}

function idOf(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "id" in value && typeof value.id === "string") {
    return value.id;
  }
  return null;
}

/** Attach the saved card to the Stripe customer and make it the default card to charge later. */
export async function finalizeSavedCard(sessionId: string): Promise<"saved" | "incomplete"> {
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) return "incomplete";
  const session = await stripeFetch(
    `/checkout/sessions/${sessionId}?expand[]=setup_intent`,
    "GET",
  );
  if (session.mode !== "setup" || session.status !== "complete") return "incomplete";

  const setup = session.setup_intent;
  const paymentMethodId =
    setup && typeof setup === "object"
      ? idOf((setup as StripeObject).payment_method)
      : null;
  if (!paymentMethodId) return "incomplete";

  let customerId = idOf(session.customer);
  if (!customerId) {
    const details = session.customer_details;
    const email =
      details && typeof details === "object" ? (details as StripeObject).email : undefined;
    if (typeof email !== "string" || !email) return "incomplete";
    const name =
      details && typeof details === "object" && typeof (details as StripeObject).name === "string"
        ? ((details as StripeObject).name as string)
        : undefined;
    const created = await stripeFetch("/customers", "POST", {
      email,
      ...(name ? { name } : {}),
      "metadata[consent]": "charge_after_each_session_and_late_cancel",
      "metadata[business]": "mindspring",
    });
    customerId = idOf(created);
    if (!customerId) return "incomplete";
  }

  const paymentMethod = await stripeFetch(`/payment_methods/${paymentMethodId}`, "GET");
  const attachedTo = typeof paymentMethod.customer === "string" ? paymentMethod.customer : null;
  if (attachedTo && attachedTo !== customerId) return "incomplete";
  if (!attachedTo) {
    await stripeFetch(`/payment_methods/${paymentMethodId}/attach`, "POST", {
      customer: customerId,
    });
  }
  await stripeFetch(`/customers/${customerId}`, "POST", {
    "invoice_settings[default_payment_method]": paymentMethodId,
    "metadata[consent]": "charge_after_each_session_and_late_cancel",
  });
  return "saved";
}
