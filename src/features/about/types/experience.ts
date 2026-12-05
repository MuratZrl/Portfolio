// src/features/about/types/experience.ts
import type { Period, ExtLink } from "./common";

/** Kind of entry shown in the experience timeline. */
export type Kind = "work" | "freelance" | "education";

/** A single experience/timeline item. */
export type ExperienceItem = {
  id: string;
  kind: Kind;
  org: string;
  role: string;
  location?: string;
  period: Period;
  summary?: string;
  achievements?: readonly string[];
  responsibilities?: readonly string[];
  tags?: readonly string[];
  links?: readonly ExtLink[];
};

/**
 * What the timeline renders: an item plus its duration label, already worked
 * out on the server. The label depends on today's date, so it is computed in
 * app/about/page.tsx and handed down rather than derived in the browser.
 */
export type TimedExperienceItem = ExperienceItem & { duration: string };
