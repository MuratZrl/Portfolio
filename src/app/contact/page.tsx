// src/app/contact/page.tsx
import React from "react";
import type { Metadata } from "next";
import { Page } from "@/components/layout/Page";
import ContactForm from "@/features/contact/sections/ContactForm";
import ContactDetails from "@/features/contact/sections/ContactDetails";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch for projects, collaborations, or hiring.",
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    url: "/contact",
    siteName: "Murat Zorlu",
    locale: "en_US",
    title: "Contact",
    description:
      "Project work, contract work, or a role. Istanbul, UTC+3.",
  },
};

/**
 * Statically rendered, which is why this takes no `searchParams`: reading
 * them opts a route out of static rendering.
 *
 * The no-JS submit is a Server Action (src/features/contact/actions.ts). Its
 * result renders inside the form through useActionState, in the same slot the
 * JS path uses for its own status, so nothing has to travel in the URL.
 */
export default function ContactPage(): React.JSX.Element {
  return (
    <Page
      title="Contact"
      description="Project work, contract work, or a role. Every message gets a reply."
    >
      <section className="grid w-full items-start gap-6 lg:grid-cols-[1fr_340px]">
        <ContactForm />
        <ContactDetails />
      </section>
    </Page>
  );
}
