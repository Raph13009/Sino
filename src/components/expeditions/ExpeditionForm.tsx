"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";
import {
  hasTurnstileSiteKey,
  TurnstileField,
} from "@/components/contact/TurnstileField";
import { Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Section";
import { getExpeditionCopy } from "@/content/expeditions";
import {
  submitExpeditionForm,
  type ExpeditionFormState,
} from "@/lib/contact/expedition-action";
import { buildPageViewParams, trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const initialState: ExpeditionFormState = { status: "idle" };
const requestKeys = ["design", "itinerary", "discuss"] as const;
type RequestKey = (typeof requestKeys)[number];
const turnstileEnabled = hasTurnstileSiteKey();

const fieldClass = (invalid: boolean) =>
  cn(
    "mt-2 block w-full rounded-control border bg-white-warm px-4 py-3 text-[1rem] text-ink outline-none transition-colors focus:border-ink",
    invalid ? "border-accent" : "border-border",
  );

function readHash(): RequestKey | null {
  const key = window.location.hash.replace("#request-", "") as RequestKey;
  return requestKeys.includes(key) ? key : null;
}

export function ExpeditionForm() {
  const { locale, path } = useLocale();
  const c = getExpeditionCopy(locale);
  const f = c.form;
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [state, action, pending] = useActionState(
    async (prev: ExpeditionFormState, formData: FormData) => {
      try {
        return await submitExpeditionForm(prev, formData);
      } finally {
        setTurnstileReset((n) => n + 1);
        setTurnstileToken("");
      }
    },
    initialState,
  );
  const [request, setRequest] = useState<RequestKey>("design");
  const tracked = useRef(false);
  const submitBlocked =
    pending || (turnstileEnabled && turnstileToken.length === 0);

  useEffect(() => {
    const sync = () => {
      const key = readHash();
      if (key) setRequest(key);
    };
    // Next <Link> uses pushState (no hashchange), so also watch CTA clicks.
    const onClick = (event: MouseEvent) => {
      const href = (event.target as Element)
        .closest("a[href*='#request-']")
        ?.getAttribute("href");
      const key = href?.split("#request-")[1] as RequestKey | undefined;
      if (key && requestKeys.includes(key)) setRequest(key);
    };
    sync();
    window.addEventListener("hashchange", sync);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    if (state.status !== "success" || tracked.current) return;
    tracked.current = true;
    trackEvent("generate_lead", {
      ...buildPageViewParams(window.location.pathname),
      method: "expedition_form",
    });
  }, [state.status]);

  const err = (name: string) => state.errors?.[name];

  return (
    <Section tone="white" id="request" className="scroll-mt-24 py-24 md:py-32">
      {/* scroll targets for the hero/offer CTAs; the form preselects the request type */}
      {requestKeys.map((key) => (
        <span key={key} id={`request-${key}`} className="block h-0 scroll-mt-24" />
      ))}
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="eyebrow-accent mb-5">{f.eyebrow}</p>
            <h2 className="display-section">{f.title}</h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-charcoal">
              {f.description}
            </p>
          </div>

          <div className="lg:col-span-7">
            {state.status === "success" ? (
              <div className="rounded-card border border-border bg-ivory p-8 md:p-10" role="status" aria-live="polite">
                <h3 className="text-2xl">{f.successTitle}</h3>
                <p className="mt-4 text-charcoal">{f.successBody}</p>
              </div>
            ) : (
              <form
                key={state.revision ?? "idle"}
                action={action}
                noValidate
                aria-busy={pending}
                className={cn("space-y-6", pending && "pointer-events-none")}
                onSubmit={(event) => {
                  if (submitBlocked) event.preventDefault();
                }}
              >
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="request" value={request} />

                <fieldset>
                  <legend className="eyebrow">{f.requestLabel}</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {requestKeys.map((key) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={request === key}
                        onClick={() => setRequest(key)}
                        className={cn(
                          "rounded-control border px-4 py-2.5 text-sm transition-colors",
                          request === key
                            ? "border-ink bg-ink text-white-warm"
                            : "border-border hover:border-ink",
                        )}
                      >
                        {f.requests[key]}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="grid gap-6 md:grid-cols-2">
                  <Text name="name" label={f.name} required autoComplete="name" error={err("name")} />
                  <Text name="role" label={f.role} optional={f.optional} autoComplete="organization-title" error={err("role")} />
                  <Text name="company" label={f.company} required autoComplete="organization" error={err("company")} />
                  <Text name="email" type="email" label={f.email} required autoComplete="email" error={err("email")} />
                  <Text name="country" label={f.country} required autoComplete="country-name" error={err("country")} />
                  <Select name="interest" label={f.interest} options={f.interestOptions} placeholder={f.select} optional={f.optional} />
                  <Select name="groupSize" label={f.groupSize} options={f.groupOptions} placeholder={f.select} optional={f.optional} />
                  <Select name="timing" label={f.timing} options={f.timingOptions} placeholder={f.select} optional={f.optional} />
                </div>

                <div>
                  <label htmlFor="message" className="eyebrow block">{f.message}</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    placeholder={f.messagePlaceholder}
                    className={cn(fieldClass(Boolean(err("message"))), "resize-y")}
                    aria-invalid={Boolean(err("message"))}
                  />
                  {err("message") ? <p className="mt-2 text-sm text-accent" role="alert">{err("message")}</p> : null}
                </div>

                <div className="absolute left-[-10000px] h-px w-px overflow-hidden" aria-hidden>
                  <label htmlFor="website">Website</label>
                  <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <TurnstileField
                  action="expedition"
                  resetSignal={turnstileReset}
                  onTokenChange={setTurnstileToken}
                />

                <p className="text-sm leading-relaxed text-charcoal">
                  {f.privacyNote}{" "}
                  <Link href={path("/privacy")} className="underline hover:text-accent">{f.privacyLink}</Link>.
                </p>

                {state.status === "error" && state.message ? (
                  <p className="text-sm text-accent" role="alert">{state.message}</p>
                ) : null}

                <Button
                  type="submit"
                  disabled={submitBlocked}
                  showArrow={!pending}
                  aria-disabled={submitBlocked}
                >
                  {pending ? f.sending : f.submit}
                </Button>
              </form>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}

function Text({
  name,
  label,
  type = "text",
  required,
  optional,
  autoComplete,
  error,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  optional?: string;
  autoComplete?: string;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="eyebrow block">
        {label}
        {!required && optional ? ` (${optional})` : ""}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        className={fieldClass(Boolean(error))}
        aria-invalid={Boolean(error)}
      />
      {error ? <p className="mt-2 text-sm text-accent" role="alert">{error}</p> : null}
    </div>
  );
}

function Select({
  name,
  label,
  options,
  placeholder,
  optional,
}: {
  name: string;
  label: string;
  options: string[];
  placeholder: string;
  optional: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="eyebrow block">
        {label} ({optional})
      </label>
      <select id={name} name={name} defaultValue="" className={fieldClass(false)}>
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}
