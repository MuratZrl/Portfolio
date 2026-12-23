// src/features/contact/actions.ts
"use server";

import { headers } from "next/headers";

import { resolveIp, submitContact, type ErrorCode } from "@/features/contact/submit";
import type { ContactFormState } from "@/features/contact/form-state";

/**
 * Result copy for the no-JS path, keyed by the Outcome's error code.
 *
 * The JS path never reaches any of this. It renders its own status, with its
 * own wording, from the route handler's JSON.
 *
 * Not exported: a "use server" module may only export async functions. The
 * state type and its initial value live in ./form-state for the same reason.
 */
const ERROR_COPY: Record<ErrorCode, string> = {
  rate: "Too many messages from this connection. Wait a minute, then try again.",
  badrequest: "That submission could not be read. Please try again.",
  invalid:
    "Some fields need another look. Every field is required, and the message needs at least 12 characters.",
  spam: "That submission was flagged as automated.",
  send: "The message could not be sent. You can email me directly at me@muratzorlu.dev.",
};

/**
 * Progressive-enhancement submit target: what the form posts to when
 * JavaScript is off or has not hydrated yet.
 *
 * It returns state instead of redirecting. The POST response is the page
 * re-rendered with that state, so there is no query parameter for /contact to
 * read, no reason for the page to be dynamic, and the visitor's URL stays a
 * plain /contact.
 */
export async function contactFormAction(
  _prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const h = await headers();
  const ip = resolveIp(h.get("x-forwarded-for"), h.get("x-real-ip"));

  const outcome = await submitContact(Object.fromEntries(formData), ip);

  if (outcome.ok) return { status: "success" };
  return { status: "error", message: ERROR_COPY[outcome.code] ?? ERROR_COPY.badrequest };
}
