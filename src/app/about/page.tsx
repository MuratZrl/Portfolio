// src/app/about/page.tsx
import React from "react";
import type { Metadata } from "next";
import { Page } from "@/components/layout/Page";

import { numberWord } from "@/lib/number-words";
import { getProjectStats } from "@/constants/projects";

import { EXPERIENCE_ITEMS } from "@/features/about/data/experience";
import { durationLabel } from "@/features/about/lib/period";

import AboutIntro from "@/features/about/sections/AboutIntro.client";
import ExperienceTimeline from "@/features/about/sections/Experience.client";
import CvSection from "@/features/about/sections/CV.client";

/**
 * The page is still prerendered, but the timeline's "1 year 8 months" label
 * for an ongoing role depends on today's date, so the static HTML is
 * regenerated at most once a day. A month boundary therefore shows up within
 * a day of passing rather than at the next deploy.
 */
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "About",
  description:
    `Experience, stack and CV. Fullstack developer in Istanbul. Next.js, NestJS, Go and ` +
    `PostgreSQL, with ${numberWord(getProjectStats().client)} production systems.`,
  alternates: { canonical: "/about" },
  openGraph: {
    type: "profile",
    url: "/about",
    siteName: "Murat Zorlu",
    locale: "en_US",
    title: "About",
    description:
      "Experience, skills, and CV in one place.",
  },
};

export default function AboutPage(): React.JSX.Element {
  // Read per render, not at module scope: a module-level date would be frozen
  // for the life of the server instance and survive every revalidation.
  const now = new Date();
  const experience = EXPERIENCE_ITEMS.map((item) => ({
    ...item,
    duration: durationLabel(item.period, now),
  }));

  return (
    <Page
      title="About"
      description="Where I've worked, what I shipped, and the CV in full."
    >
      {/* Page artık H1 veriyor, o yüzden AboutIntro başlığını H2 yapıyoruz */}
      <AboutIntro />
      <ExperienceTimeline items={experience} />
      <CvSection />
    </Page>
  );
}
