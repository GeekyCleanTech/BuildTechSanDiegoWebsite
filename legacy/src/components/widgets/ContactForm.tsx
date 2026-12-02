import { useId, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { contactEmail, phoneDisplay, phoneHref } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Reusable contact / quote-request form.
 *
 * Posts JSON to `endpoint` (default `/api/submit`, handled by the Worker in worker/submit.ts)
 * without reloading the page, and shows loading / success / error states.
 *
 * Dark mode: dark styles apply inside any ancestor with the `dark` class
 * (see `@custom-variant dark` in src/index.css), e.g. `<div className="dark">…</div>`.
 */

type FieldName = "name" | "email" | "phone" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;
type Status = "idle" | "loading" | "success" | "error";

// Keep in sync with LIMITS in worker/submit.ts.
const MAX = { name: 100, email: 254, phone: 30, message: 5000 } as const;
const REQUEST_TIMEOUT_MS = 20_000;

const inputClass = cn(
  "block w-full rounded-xl border bg-white px-4 py-3 text-base text-navy shadow-sm transition-colors",
  "border-slate-300 placeholder:text-slate-400",
  "focus:border-steel focus:outline-none focus:ring-2 focus:ring-steel/30",
  "disabled:cursor-not-allowed disabled:opacity-60",
  "aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus:ring-red-500/25",
  "dark:border-white/15 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40",
  "dark:focus:border-gold dark:focus:ring-gold/30",
  "dark:aria-[invalid=true]:border-red-400 dark:aria-[invalid=true]:focus:ring-red-400/25",
);
const labelClass = "mb-1.5 block text-sm font-semibold text-navy dark:text-white";
const errorTextClass = "mt-1.5 text-sm text-red-600 dark:text-red-300";

export type ContactFormProps = {
  /** URL the form POSTs JSON to. */
  endpoint?: string;
  /** Optional heading rendered above the form. */
  title?: string;
  /** Optional supporting copy under the heading. */
  description?: string;
  submitLabel?: string;
  className?: string;
};

export function ContactForm({
  endpoint = "/api/submit",
  title,
  description,
  submitLabel = "Send Message",
  className,
}: ContactFormProps) {
  const uid = useId();
  const id = (field: string) => `${uid}-${field}`;

  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMessage, setErrorMessage] = useState("");

  const loading = status === "loading";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const data = new FormData(event.currentTarget);
    const payload = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      message: String(data.get("message") ?? ""),
      // Honeypot: hidden from people, filled in by bots. The server rejects it if non-empty.
      website: String(data.get("website") ?? ""),
    };

    setStatus("loading");
    setFieldErrors({});
    setErrorMessage("");

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const result = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        fields?: FieldErrors;
      } | null;

      if (res.ok && result?.ok) {
        formRef.current?.reset();
        setStatus("success");
        return;
      }

      setFieldErrors(result?.fields ?? {});
      setErrorMessage(
        result?.error ?? "Something went wrong while sending your message. Please try again.",
      );
      setStatus("error");
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "AbortError";
      setErrorMessage(
        timedOut
          ? "The request timed out. Please check your connection and try again."
          : "We couldn't reach the server. Please check your connection and try again.",
      );
      setStatus("error");
    } finally {
      window.clearTimeout(timeout);
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className={cn(
          "rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center",
          "dark:border-emerald-400/30 dark:bg-emerald-400/10",
          className,
        )}
      >
        <CheckCircle2
          className="mx-auto size-12 text-emerald-600 dark:text-emerald-300"
          aria-hidden="true"
        />
        <h3 className="mt-4 font-heading text-2xl font-bold text-navy dark:text-white">
          Thank you — message received
        </h3>
        <p className="mt-2 text-slate dark:text-white/70">
          We'll review your project details and get back to you shortly.
        </p>
        <Button type="button" variant="outlineGold" className="mt-6 text-navy dark:text-gold" onClick={() => setStatus("idle")}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <div className={className}>
      {(title || description) && (
        <header className="mb-6">
          {title && (
            <h2 className="font-heading text-3xl font-bold tracking-tight text-navy dark:text-white">
              {title}
            </h2>
          )}
          {description && <p className="mt-2 text-slate dark:text-white/70">{description}</p>}
        </header>
      )}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        aria-busy={loading}
        className="grid gap-5 sm:grid-cols-2"
      >
        <div>
          <label htmlFor={id("name")} className={labelClass}>
            Full Name <span aria-hidden="true">*</span>
          </label>
          <input
            id={id("name")}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={MAX.name}
            disabled={loading}
            placeholder="Jane Smith"
            aria-invalid={fieldErrors.name ? true : undefined}
            aria-describedby={fieldErrors.name ? id("name-error") : undefined}
            className={inputClass}
          />
          {fieldErrors.name && (
            <p id={id("name-error")} className={errorTextClass}>
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={id("email")} className={labelClass}>
            Email Address <span aria-hidden="true">*</span>
          </label>
          <input
            id={id("email")}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={MAX.email}
            disabled={loading}
            placeholder="jane@example.com"
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? id("email-error") : undefined}
            className={inputClass}
          />
          {fieldErrors.email && (
            <p id={id("email-error")} className={errorTextClass}>
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={id("phone")} className={labelClass}>
            Phone Number{" "}
            <span className="font-normal text-slate/70 dark:text-white/50">(optional)</span>
          </label>
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            maxLength={MAX.phone}
            disabled={loading}
            placeholder="619-555-0123"
            aria-invalid={fieldErrors.phone ? true : undefined}
            aria-describedby={fieldErrors.phone ? id("phone-error") : undefined}
            className={inputClass}
          />
          {fieldErrors.phone && (
            <p id={id("phone-error")} className={errorTextClass}>
              {fieldErrors.phone}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={id("message")} className={labelClass}>
            Message <span aria-hidden="true">*</span>
          </label>
          <textarea
            id={id("message")}
            name="message"
            rows={5}
            required
            maxLength={MAX.message}
            disabled={loading}
            placeholder="Tell us about your project — location, scope, timeline."
            aria-invalid={fieldErrors.message ? true : undefined}
            aria-describedby={fieldErrors.message ? id("message-error") : undefined}
            className={cn(inputClass, "resize-y")}
          />
          {fieldErrors.message && (
            <p id={id("message-error")} className={errorTextClass}>
              {fieldErrors.message}
            </p>
          )}
        </div>

        {/* Honeypot — off-screen (not display:none, which some bots skip) and out of the tab/AT order. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor={id("website")}>Leave this field empty</label>
          <input id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {status === "error" && (
          <div
            role="alert"
            className={cn(
              "flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:col-span-2",
              "dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-200",
            )}
          >
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p>
              {errorMessage}{" "}
              You can also call us at{" "}
              <a href={phoneHref} className="whitespace-nowrap font-semibold underline underline-offset-2">
                {phoneDisplay}
              </a>{" "}
              or email{" "}
              <a href={`mailto:${contactEmail}`} className="font-semibold underline underline-offset-2">
                {contactEmail}
              </a>
              .
            </p>
          </div>
        )}

        <div className="sm:col-span-2">
          <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto sm:min-w-52">
            {loading ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Sending…
              </>
            ) : (
              submitLabel
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default ContactForm;
