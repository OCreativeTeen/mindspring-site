"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { stripePaymentOptions } from "@/site-config";
import { paymentActionButtonClass } from "@/components/ETransferButton";

type Labels = {
  creditCard: string;
  creditCardTitle: string;
  creditCardHint: string;
  stripeCustom: string;
  stripeSingle: string;
  stripeCouple: string;
  stripeSaveCard: string;
  stripeSaveCardNote: string;
  stripeSaveCardConsent: string;
  stripeSaveCardContinue: string;
  stripeSaveCardBack: string;
  stripeSaveCardWorking: string;
  stripeSaveCardError: string;
};

const labelKeyById: Record<
  (typeof stripePaymentOptions)[number]["id"],
  keyof Labels
> = {
  custom: "stripeCustom",
  single: "stripeSingle",
  couple: "stripeCouple",
};

const rowClass =
  "flex w-full items-center justify-between rounded-xl border border-[var(--border)] px-4 py-3 text-left text-sm font-medium transition-colors hover:border-[var(--accent)]/40 hover:bg-[var(--accent-soft)]/30";

export default function CreditCardPaymentButton({
  locale,
  labels,
}: {
  locale: Locale;
  labels: Labels;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"list" | "consent">("list");
  const [agreed, setAgreed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  function close() {
    setOpen(false);
    setStep("list");
    setAgreed(false);
    setPending(false);
    setError("");
  }

  async function continueToStripe() {
    if (!agreed || pending) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/stripe/save-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consent: true, locale }),
      });
      const data = (await response.json()) as { url?: string };
      if (
        !response.ok ||
        typeof data.url !== "string" ||
        !data.url.startsWith("https://checkout.stripe.com/")
      ) {
        setError(labels.stripeSaveCardError);
        setPending(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError(labels.stripeSaveCardError);
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={paymentActionButtonClass}>
        {labels.creditCard}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cc-payment-title"
        >
          <div
            className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={close}
              className="absolute right-3 top-3 rounded-full p-1 text-[var(--muted)] hover:bg-[var(--border)] hover:text-[var(--foreground)]"
              aria-label="Close"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 id="cc-payment-title" className="pr-10 text-lg font-semibold">
              {step === "list" ? labels.creditCardTitle : labels.stripeSaveCard}
            </h3>
            {step === "list" ? (
              <>
                <p className="mt-2 text-sm text-[var(--muted)]">{labels.creditCardHint}</p>
                <ul className="mt-5 space-y-2">
                  {stripePaymentOptions.map((opt) => {
                    const label = labels[labelKeyById[opt.id]];
                    return (
                      <li key={opt.id}>
                        <a href={opt.url} target="_blank" rel="noopener noreferrer" className={rowClass}>
                          <span>{label}</span>
                          <span className="text-[var(--muted)]" aria-hidden>
                            →
                          </span>
                        </a>
                      </li>
                    );
                  })}
                  <li>
                    <button type="button" onClick={() => setStep("consent")} className={rowClass}>
                      <span>
                        <span className="block">{labels.stripeSaveCard}</span>
                        <span className="mt-0.5 block text-xs font-normal text-[var(--muted)]">
                          {labels.stripeSaveCardNote}
                        </span>
                      </span>
                      <span className="text-[var(--muted)]" aria-hidden>
                        →
                      </span>
                    </button>
                  </li>
                </ul>
              </>
            ) : (
              <>
                <label className="mt-5 flex items-start gap-3 text-sm leading-6">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={agreed}
                    onChange={(event) => setAgreed(event.target.checked)}
                  />
                  <span>{labels.stripeSaveCardConsent}</span>
                </label>
                {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={continueToStripe}
                    disabled={!agreed || pending}
                    className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-40"
                  >
                    {pending ? labels.stripeSaveCardWorking : labels.stripeSaveCardContinue}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("list");
                      setError("");
                    }}
                    className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-medium"
                  >
                    {labels.stripeSaveCardBack}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
