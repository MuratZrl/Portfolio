// src/app/projects/page.tsx
import React from "react";
import type { Metadata } from "next";

import { Page } from "@/components/layout/Page";
import { ProjectCard } from "@/components/ProjectCard";
import { numberWord } from "@/lib/number-words";
import { getAllCategories, getAllProjects, getProjectStats } from "@/constants/projects";
import ProjectsExplorer from "@/features/projects/sections/ProjectsExplorer.client";
import {
  alt as ogImageAlt,
  size as ogImageSize,
  contentType as ogImageType,
} from "@/app/opengraph-image";
import {
  alt as twitterImageAlt,
  size as twitterImageSize,
  contentType as twitterImageType,
} from "@/app/twitter-image";

/**
 * The meta description and the page description both read their counts off
 * the project data rather than spelling them out, so neither can drift when
 * an entry is added.
 *
 * Neither mentions sample sites. Those live on /ornekler, so this page is
 * client work and personal work only.
 */
const stats = getProjectStats();

/** Shared by the Open Graph and Twitter blocks so the two cannot drift. */
const SOCIAL_DESCRIPTION =
  "Professional work and personal projects. What each one does and what it runs on.";

export const metadata: Metadata = {
  title: "Projects",
  description:
    `${numberWord(stats.total, { capitalize: true })} projects: ` +
    `${numberWord(stats.client)} running in production for real businesses, ${numberWord(stats.personal)} personal. ` +
    `What each one does and what it runs on.`,
  alternates: { canonical: "/projects" },
  /**
   * The openGraph block exists for `url`. Without one here the page inherits
   * the root layout's wholesale, so the listing would advertise og:url "/"
   * and the site-wide title: a share of /projects previewing as the home page.
   *
   * Declaring the block also stops the page inheriting the root's file-based
   * opengraph-image.tsx, which would leave LinkedIn and Facebook previews
   * with no picture. So `images` points at that route explicitly, with alt
   * and size read from the file that renders it.
   */
  openGraph: {
    type: "website",
    url: "/projects",
    siteName: "Murat Zorlu",
    locale: "en_US",
    title: "Projects",
    description: SOCIAL_DESCRIPTION,
    images: [
      {
        url: "/opengraph-image",
        alt: ogImageAlt,
        width: ogImageSize.width,
        height: ogImageSize.height,
        type: ogImageType,
      },
    ],
  },
  /**
   * Same reason as openGraph: without a twitter block of its own the page
   * inherits the root layout's, so a share of /projects would carry the
   * site-wide title and description.
   *
   * `images` is spelled out because declaring this block stops the page
   * inheriting the root's file-based twitter-image.tsx, and the build would
   * emit no twitter:image at all. The values come from that file so the
   * alt text and dimensions cannot drift from the image it serves.
   */
  twitter: {
    card: "summary_large_image",
    title: "Projects",
    description: SOCIAL_DESCRIPTION,
    images: [
      {
        url: "/twitter-image",
        alt: twitterImageAlt,
        width: twitterImageSize.width,
        height: twitterImageSize.height,
        type: twitterImageType,
      },
    ],
  },
};

/**
 * Server component. The project data is read, sorted and rendered here, and
 * only two strings per project (slug, category) are handed to the client
 * filter. ProjectCard therefore stays on the server, which is what keeps its
 * withheld slab honest: the confidential values are never authored into
 * data.ts, and the surrounding project objects never reach the browser
 * either.
 *
 * Order comes from PROJECTS (see the note in constants/projects/data.ts):
 * paid client work first, personal builds after it.
 */
export default function ProjectsPage(): React.JSX.Element {
  const projects = getAllProjects();

  const items = projects.map((project) => ({
    slug: project.slug,
    category: project.category,
    card: <ProjectCard project={project} headingLevel={2} />,
  }));

  // Pill order, resolved here so the client half never imports the projects
  // barrel. getAllCategories() returns the categories in use, in the order
  // declared beside the union, not alphabetically.
  const categories = getAllCategories();

  return (
    <Page
      title="Projects"
      description={
        `Professional work first, then personal projects. ` +
        `${numberWord(stats.clientPrivate, { capitalize: true })} of the professional builds are private, ` +
        `and each card says why.`
      }
    >
      <ProjectsExplorer items={items} categories={categories} />
    </Page>
  );
}
