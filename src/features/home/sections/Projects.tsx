// src/features/home/sections/Projects.tsx

import React from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { numberWord } from "@/lib/number-words";
import { getFeaturedProjects, getProjectStats, type Project } from "@/constants/projects";
import { ProjectCard } from "@/components/ProjectCard";

/**
 * Counts read off PROJECTS, not typed in. The subheading and the link used to
 * say "Three built for paying clients" and "All eight projects" in literal
 * text, so adding a project made both of them wrong with nothing to catch it.
 *
 * The demo clause that used to close this sentence is gone with the demo
 * sites themselves: they are sample sites rather than projects and now live
 * on /ornekler, so stats.demo is zero and the sentence would have read "plus
 * zero demo sites".
 */
const stats = getProjectStats();

const DEFAULT_SUBHEADING =
  `${numberWord(stats.client, { capitalize: true })} running in production for real businesses, ` +
  `${numberWord(stats.personal)} built for me. The ${numberWord(stats.client)} are in daily use.`;

type FeaturedProjectsProps = {
  heading?: string;
  subheading?: string;
  projects?: readonly Project[];
  className?: string;
  /** Optional preview cap. Whatever you pass, hard cap stays 3. */
  maxVisible?: number;
};

const HARD_CAP = 3;

/** Server component — nothing here is interactive. */
export default function FeaturedProjects({
  heading = "Projects",
  subheading = DEFAULT_SUBHEADING,
  projects,
  className,
  maxVisible = HARD_CAP,
}: FeaturedProjectsProps): React.JSX.Element {
  const list = (projects ?? getFeaturedProjects(6)).slice(0, Math.min(maxVisible, HARD_CAP));

  return (
    <section aria-labelledby="featured-projects-heading" className={cn("py-10 sm:py-12", className)}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="featured-projects-heading"
            className="text-[length:var(--text-display-md)] font-bold leading-[1.05] text-[var(--text)]"
          >
            {heading}
          </h2>
          <p className="mt-2 text-[length:var(--text-body-base)] text-[var(--text-muted)]">{subheading}</p>
        </div>

        {/* A text link, not a bordered button — a raised button beside a row of
            raised cards is depth noise. */}
        <Link
          href="/projects"
          className="link-soft text-[length:var(--text-body-sm)] font-medium text-[var(--accent)]"
              draggable={false}
            >
          All {numberWord(stats.total)} projects
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <ProjectCard key={p.slug} project={p} headingLevel={3} />
        ))}
      </div>
    </section>
  );
}
