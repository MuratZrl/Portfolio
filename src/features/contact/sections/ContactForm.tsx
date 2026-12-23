// src/features/contact/sections/ContactForm.tsx
"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ContactSchema, type ContactInput } from "@/features/contact/schema";
import { contactFormAction } from "@/features/contact/actions";
import { CONTACT_FORM_INITIAL_STATE } from "@/features/contact/form-state";
import { cn } from "@/lib/utils";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

type SubmitStatus = "idle" | "success" | "error";
type SubjectValue = "general" | "project" | "hiring";

const SUBJECT_OPTIONS: ReadonlyArray<{ value: SubjectValue; label: string }> = [
  { value: "general", label: "General" },
  { value: "project", label: "Project" },
  { value: "hiring", label: "Hiring" },
];

/** The fields a visitor can see and correct, in tab order. No honeypot. */
const VISIBLE_FIELDS = ["name", "email", "subject", "message"] as const satisfies ReadonlyArray<
  keyof ContactInput
>;

/**
 * Error body from POST /api/contact (see submitContact in ../submit.ts).
 * `issues` is only on the 400 returned for a schema failure, and is zod's
 * flatten() shape: an array of messages per field.
 */
type ErrorResponse = {
  message?: string;
  issues?: { fieldErrors?: Partial<Record<keyof ContactInput, string[]>> };
};

export default function ContactForm(): React.JSX.Element {
  const form = useForm<ContactInput>({
    resolver: zodResolver(ContactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "general",
      message: "",
      company: "",
    },
    mode: "onChange",
    reValidateMode: "onChange",
    criteriaMode: "all",
    shouldFocusError: true,
  });

  const {
    errors,
    touchedFields,
    submitCount,
    isSubmitting,
  } = form.formState;

  const showError = (k: keyof ContactInput) =>
    Boolean(touchedFields[k] || submitCount > 0) && Boolean(errors[k]);


  const [status, setStatus] = React.useState<SubmitStatus>("idle");
  const [errorMsg, setErrorMsg] = React.useState("");
  const [messageLen, setMessageLen] = React.useState(0);

  /**
   * The no-JS path, and nothing else. React skips a form action when the
   * submit handler has already called preventDefault, which handleSubmit does
   * on every submit, so with JS this stays at its initial state for the
   * lifetime of the page and the fetch path below owns the result.
   *
   * Without JS the browser POSTs the form natively to the action, and the
   * response is this page re-rendered with the outcome in `actionState`. That
   * replaces the old arrangement, where the native POST went to
   * /api/contact and came back as a 303 to /contact?sent=1 for the page to
   * read server-side. No redirect, no query parameter, so /contact no longer
   * has a reason to render dynamically.
   */
  const [actionState, formAction] = React.useActionState(
    contactFormAction,
    CONTACT_FORM_INITIAL_STATE,
  );

  // One result slot for both paths. Whichever path ran is the one that is not
  // "idle"; they cannot both be, since each excludes the other by construction.
  const resolvedStatus: SubmitStatus = status !== "idle" ? status : actionState.status;
  const resolvedError =
    status === "error" ? errorMsg : actionState.status === "error" ? actionState.message : "";

  const formStartedAtRef = React.useRef<number>(Date.now());
  const minSubmitDelayMs = 1200;
  const inFlightRef = React.useRef<AbortController | null>(null);

  function focusFirstError(): void {
    for (const key of VISIBLE_FIELDS) {
      if (errors[key]) {
        form.setFocus(key);
        break;
      }
    }
  }

  function handleSubjectKeyDown(
    e: React.KeyboardEvent<HTMLDivElement>,
    current: SubjectValue,
    onChange: (v: SubjectValue) => void,
  ): void {
    const idx = SUBJECT_OPTIONS.findIndex((o) => o.value === current);
    if (idx < 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      onChange(SUBJECT_OPTIONS[(idx + 1) % SUBJECT_OPTIONS.length].value);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      onChange(SUBJECT_OPTIONS[(idx - 1 + SUBJECT_OPTIONS.length) % SUBJECT_OPTIONS.length].value);
    }
  }

  async function onSubmit(values: ContactInput): Promise<void> {
    if (values.company && values.company.trim().length > 0) {
      setStatus("error");
      setErrorMsg("Spam detected.");
      return;
    }
    if (Date.now() - formStartedAtRef.current < minSubmitDelayMs) {
      setStatus("error");
      setErrorMsg("That was too fast. Please try again.");
      return;
    }

    setStatus("idle");
    setErrorMsg("");

    inFlightRef.current?.abort();
    const ctrl = new AbortController();
    inFlightRef.current = ctrl;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values satisfies ContactInput),
        signal: ctrl.signal,
      });

      if (!res.ok) {
        const fallback = "Something went wrong.";
        try {
          const payload: ErrorResponse = await res.json();

          // A schema failure is a 400 whose `issues.fieldErrors` lists the
          // messages per field. Put the first one under each visible field.
          // The other 400s (unparseable body, honeypot) carry no `issues` and
          // fall through to the banner below.
          const fieldErrors = res.status === 400 ? payload.issues?.fieldErrors : undefined;
          const invalid = VISIBLE_FIELDS.flatMap((key) => {
            const first = fieldErrors?.[key]?.[0];
            return first ? [{ key, message: first }] : [];
          });

          if (invalid.length > 0) {
            invalid.forEach(({ key, message }, i) => {
              // shouldFocus rather than focusFirstError(): that helper reads
              // `errors` from this render, which does not hold these yet.
              form.setError(key, { type: "server", message }, { shouldFocus: i === 0 });
            });
            setStatus("error");
            setErrorMsg("Please fix the highlighted fields.");
            return;
          }

          setStatus("error");
          setErrorMsg(payload.message ?? fallback);
          return;
        } catch {
          setStatus("error");
          setErrorMsg(fallback);
          return;
        }
      }

      setStatus("success");
      form.reset({ name: "", email: "", subject: "general", message: "", company: "" });
      setMessageLen(0);
      formStartedAtRef.current = Date.now();
    } catch (err) {
      if ((err as DOMException).name === "AbortError") return;
      setStatus("error");
      setErrorMsg("Network error. Check your connection and try again.");
    }
  }

  function onInvalid(): void {
    setStatus("error");
    setErrorMsg("Please fix the highlighted fields.");
    focusFirstError();
  }

  return (
    <div className={cn(
      "plate flex h-full flex-col p-5 sm:p-6",
    )}>
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--raised)] text-[var(--accent)]">
            <Send className="h-4 w-4" aria-hidden />
          </div>
          <h3 className="text-base font-semibold">Send a message</h3>
        </div>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit, onInvalid)}
          /* No-JS / pre-hydration fallback, and a real one. A Server Action
             rather than the old action="/api/contact": React posts the form
             natively to it, the action returns state, and the response is this
             page re-rendered with the result in place. POST either way, so the
             visitor's message still stays out of the URL, browser history and
             server logs, and a reload does not resubmit it.

             With JS, handleSubmit calls preventDefault, which makes React skip
             the action entirely, so the fetch path below is unchanged. */
          action={formAction}
          className="flex flex-1 flex-col gap-5"
          noValidate
          aria-busy={isSubmitting}
          aria-describedby="contact-required-note"
        >
          {/* 3.3.2 Labels or Instructions — every field in ContactSchema is
              required, and nothing said so. */}
          <p
            id="contact-required-note"
            className="text-[length:var(--text-body-sm)] text-[color:var(--text-muted)]"
          >
            Every field is required.
          </p>

          {/* Honeypot */}
          <input
            type="text"
            {...form.register("company")}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute h-0 w-0 p-0 m-0 opacity-0 pointer-events-none"
          />

          {/* Name + Email */}
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="contact-name">Full Name</FormLabel>
                  <FormControl>
                    <Input
                      required
                      aria-required="true"
                      id="contact-name"
                      placeholder="Your name"
                      autoComplete="name"
                      inputMode="text"
                      className="recessed control"
                      {...field}
                      aria-invalid={showError("name")}
                    />
                  </FormControl>
                  {showError("name") && <FormMessage />}
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="contact-email">Email</FormLabel>
                  <FormControl>
                    <Input
                      required
                      aria-required="true"
                      id="contact-email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      inputMode="email"
                      className="recessed control"
                      {...field}
                      aria-invalid={showError("email")}
                    />
                  </FormControl>
                  {showError("email") && <FormMessage />}
                </FormItem>
              )}
            />
          </div>

          {/* Subject */}
          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject</FormLabel>
                <FormControl>
                  <div
                    role="radiogroup"
                    aria-label="Choose a subject"
                    className="grid grid-cols-3 gap-2"
                    onKeyDown={(e) => handleSubjectKeyDown(e, field.value, field.onChange)}
                  >
                    {SUBJECT_OPTIONS.map((opt) => {
                      const selected = field.value === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => field.onChange(opt.value)}
                          className={cn(
                            "inline-flex select-none items-center justify-center rounded-lg px-3 py-2 text-sm font-medium interactive",
                            selected
                              ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                              : "cursor-pointer border border-[var(--edge-soft)] bg-background/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                    {/* The options above are <button type="button">, which a
                        native submit does not serialise — without this the
                        no-JS POST would arrive with no `subject` at all and
                        fail schema validation. RHF drives the value through
                        `control`, so this input is inert on the JS path. With
                        no JS the buttons cannot change it either, so it
                        submits the default. */}
                    <input type="hidden" name="subject" value={field.value} />
                  </div>
                </FormControl>
                {showError("subject") && <FormMessage />}
              </FormItem>
            )}
          />

          {/* Message */}
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem className="flex flex-1 flex-col min-h-[220px]">
                <div className="flex items-center justify-between">
                  <FormLabel htmlFor="contact-message">Message</FormLabel>
                  <span
                    id="message-counter"
                    className={cn(
                      "text-xs tabular-nums",
                      messageLen > 2000
                        ? "text-red-600 dark:text-red-400"
                        : "text-muted-foreground",
                    )}
                    aria-live="polite"
                  >
                    {messageLen}/2000
                  </span>
                </div>
                <FormControl>
                  <Textarea
                    required
                    aria-required="true"
                    id="contact-message"
                    placeholder="Tell me about your idea..."
                    aria-describedby="message-counter"
                    className="flex-1 h-full min-h-[180px] md:min-h-[260px] resize-y rounded-lg border-[var(--edge-soft)] bg-background/60"
                    rows={10}
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      setMessageLen(e.currentTarget.value.length);
                    }}
                    aria-invalid={showError("message")}
                  />
                </FormControl>
                {showError("message") && <FormMessage />}
              </FormItem>
            )}
          />

          {/* Status messages. Driven by the resolved pair above, so the same
              slot serves the fetch result and the Server Action result: the
              no-JS banner that used to sit above the form on /contact now
              lands here, with its wording unchanged. */}
          {resolvedStatus === "success" && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-green-600/20 bg-green-600/10 px-4 py-3 text-sm text-green-700 dark:text-green-300"
              aria-live="polite"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
              Your message has been sent. I&apos;ll get back to you soon.
            </div>
          )}
          {resolvedStatus === "error" && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-600/20 bg-red-600/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
              aria-live="assertive"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
              {resolvedError}
            </div>
          )}

          {/* Submit */}
          <div className="mt-auto pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="soft-btn soft-btn-primary inline-flex w-full min-h-11 select-none items-center justify-center gap-2 px-6 py-3 text-sm font-medium disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <Send className="h-4 w-4" aria-hidden />
              )}
              {isSubmitting ? "Sending…" : "Send message"}
            </button>
          </div>
        </form>
      </Form>
    </div>
  );
}
