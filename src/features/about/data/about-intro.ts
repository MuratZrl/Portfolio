// src/features/about/data/about-intro.ts
import {
  type AboutIntroDefaults,
} from "@/features/about/types";

import { Github, Linkedin } from "lucide-react";

import { numberWord } from "@/lib/number-words";
import { getProjectStats } from "@/constants/projects";

/**
 * The bio's count comes from the same helper as the page's meta description,
 * so the two cannot disagree again. The hand-typed "two live applications"
 * counted only the client builds with a public URL while the meta counted
 * every client build. AboutIntro renders on the server, so this import does
 * not put PROJECTS in a client bundle.
 */
const clientCount = numberWord(getProjectStats().client);

export const ABOUT_DEFAULTS: AboutIntroDefaults = {
  name: "Murat Zorlu",
  role: "Fullstack Web Developer",
  location: "Istanbul, Turkey",
  availability: "available",
  bio: [
    "Fullstack developer with production experience in Next.js, NestJS, Go and PostgreSQL.",
    `Delivered ${clientCount} client systems that run in production for businesses in Turkey.`,
  ],
  highlights: [
    "Fullstack apps with Next.js, NestJS & PostgreSQL",
    "Real-time systems with WebSocket & Redis",
    "Containerized deployments with Docker",
  ],
  techTags: ["Next.js", "NestJS", "TypeScript", "PostgreSQL", "Docker", "Redis", "Supabase", "Tailwind CSS", "MUI", "Prisma"],
  social: [
    { href: "https://github.com/MuratZrl", label: "GitHub", icon: Github },
    { href: "https://www.linkedin.com/in/murat-zorlu-dev", label: "LinkedIn", icon: Linkedin },
  ],
  stats: [],
  primary: { href: "/contact", label: "Get in touch", ariaLabel: "Open contact page" },
  secondary: { href: "/cv/Murat_Zorlu_CV.pdf", label: "Download CV", ariaLabel: "Download CV", download: true },
} as const;
