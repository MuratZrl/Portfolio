<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
  <img src="https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Resend-Email-000000?style=for-the-badge&logo=resend&logoColor=white" alt="Resend" />
</p>

<h1 align="center">muratzorlu.dev</h1>

<p align="center">
  Source for my portfolio site, built with Next.js 16, React 19 and Tailwind CSS 4.
</p>

<p align="center">
  <a href="https://muratzorlu.dev"><strong>Live site</strong></a>
</p>

---

## What is in it

- English portfolio pages: home, about, a project list with a case study page per project, and contact.
- Two Turkish pages for local businesses. `/paketler` lists three service packages and `/ornekler` links to live sample sites. Both use WhatsApp links as the call to action.
- A contact form validated in the browser with React Hook Form and Zod. The server validates again with the same schema, checks a honeypot field, applies an in-memory rate limit (5 per minute per IP, per server instance) and sends the message through Resend.
- Light and dark themes with next-themes. The site follows the system setting until the visitor uses the toggle.
- A soft-UI design system written as CSS custom properties in `src/app/globals.css`. `DESIGN.md` documents the tokens and the constraints.
- A sitemap, robots.txt, web manifest, canonical URLs and an Open Graph image generated at build time.
- The CV as a PDF: a download link in the navbar and an inline viewer on `/about`.

---

## Tech stack

| Layer | Technologies |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Server Actions) |
| Language | TypeScript 5.9, strict mode |
| UI | React 19, Tailwind CSS 4, shadcn/ui components on Radix primitives |
| Icons | Lucide React |
| Fonts | Darker Grotesque and Instrument Sans (`next/font/google`), Geist Mono (`next/font/local`) |
| Forms | React Hook Form, Zod 4 |
| Email | Resend |
| Theming | next-themes, CSS custom properties |
| Analytics | Vercel Analytics |
| CI | GitHub Actions: lint, typecheck, build |

---

## Project structure

```
.
├── .github/workflows/ci.yml   # lint, typecheck, build
├── DESIGN.md                  # design tokens and constraints
├── next.config.ts             # security headers, redirects
├── public/
│   ├── cv/                    # the CV PDF
│   └── images/                # project and sample site screenshots
└── src/
    ├── app/                   # App Router
    │   ├── api/contact/       # POST: contact form endpoint (JSON)
    │   ├── about/
    │   ├── contact/
    │   ├── ornekler/          # Turkish: sample sites
    │   ├── paketler/          # Turkish: service packages
    │   ├── projects/          # list page and [slug] detail pages
    │   ├── _fonts/            # TTF files the Open Graph image reads at build
    │   ├── fonts/             # Geist Mono for next/font/local
    │   ├── layout.tsx         # root layout: fonts, theme provider, navbar, footer
    │   ├── page.tsx           # home page
    │   ├── globals.css        # design tokens and component classes
    │   ├── opengraph-image.tsx
    │   ├── twitter-image.tsx
    │   ├── sitemap.ts
    │   ├── robots.ts
    │   ├── manifest.ts
    │   └── not-found.tsx
    ├── components/
    │   ├── layout/            # Container, Navbar, Footer, Page
    │   ├── ui/                # button, form, input, label, textarea
    │   └── ProjectCard.tsx
    ├── constants/             # site origin, contact phone, project data and types
    ├── features/
    │   ├── about/             # intro, experience timeline, CV viewer
    │   ├── contact/           # schema, submit logic, Server Action, form
    │   ├── home/              # hero, value props, project strip, stack, closing CTA
    │   ├── ornekler/          # sample site data and sections
    │   ├── packages/          # package list for /paketler
    │   └── projects/          # category filter and pagination
    ├── lib/                   # cn(), number words, Open Graph colour tokens
    └── theme/                 # theme provider and toggle
```

---

## Getting started

### Prerequisites

- Node.js 20.9 or later
- npm
- A [Resend](https://resend.com) account with a verified sending domain, if you want the contact form to send email

### Installation

```bash
git clone https://github.com/MuratZrl/Portfolio.git
cd Portfolio
npm install
```

### Environment variables

Copy `.env.example` to `.env.local` and set your Resend API key:

```env
RESEND_API_KEY=your_resend_api_key_here
```

Create a key at [resend.com/api-keys](https://resend.com/api-keys). It is the only variable you need to set. Without it the site still runs, and the contact form answers with an error in place of sending.

The sender address (`from`) and the recipient (`to`) are set in `src/features/contact/submit.ts`. Both point at `muratzorlu.dev`, so change them to addresses on a domain you have verified in Resend.

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
npm start
```

### Other scripts

| Script | Description |
|---|---|
| `npm run lint` | ESLint over `src` |
| `npm run typecheck` | `tsc --noEmit` |

---

## Pages

| Route | Description |
|---|---|
| `/` | Hero, "How I build", a strip of up to three projects, stack, closing call to action |
| `/about` | Intro, experience timeline, CV viewer and download |
| `/projects` | Project list with a category filter. Pagination starts above nine entries |
| `/projects/[slug]` | One case study page per project, prerendered at build |
| `/contact` | Contact form and contact details |
| `/paketler` | Turkish. Three service packages with WhatsApp links |
| `/ornekler` | Turkish. Live sample sites with WhatsApp links |
| `/api/contact` | `POST` endpoint the contact form calls with JSON |

`/projects/salon-aura` and `/projects/cafe-kavella` redirect permanently to `/ornekler`.

---

## Technical decisions

### CSP headers

`next.config.ts` sends a Content-Security-Policy on every route, along with `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy`. No directive names a third-party origin, because the site loads nothing from one.

The policy is a static header, which leaves `'unsafe-inline'` in `script-src` and `style-src`. A per-request nonce would remove it from `script-src`, but it needs a proxy and turns every HTML route into a dynamic one. Static pages were worth more here. `'unsafe-eval'` is added in development only.

The CV is the one exception to `X-Frame-Options: DENY`. `/cv/*` is served with `SAMEORIGIN` and `frame-ancestors 'self'` so `/about` can show the PDF in an iframe.

### No-JS form fallback

The contact form has two transports and one implementation. `submitContact` in `src/features/contact/submit.ts` holds the validation, the honeypot check, the rate limit and the Resend call.

With JavaScript, React Hook Form validates in the browser and posts JSON to `/api/contact`. Without it, the browser submits the form natively to a Server Action (`src/features/contact/actions.ts`) and gets the same page back with the result rendered in the form through `useActionState`. A hidden input carries the subject, since the subject picker is made of buttons that a native submit does not serialise.

Because the action returns state and does not redirect, `/contact` reads no query parameters and is prerendered as a static page.

### Server-rendered project cards

`/projects` has a client-side category filter, but the cards are rendered on the server. The page component builds a `ProjectCard` for each project and passes the rendered cards to the client component, together with each project's slug and category.

The client component never imports the project data, so the summaries, gallery entries and case study text in `src/constants/projects/data.ts` stay out of the browser bundle. The project strip on the home page is a server component too.

---

## Deployment

The site is set up for Vercel. `robots.ts` and `sitemap.ts` check `VERCEL_ENV`, so only the production deployment allows crawling and publishes a sitemap. `next.config.ts` sets no HSTS header and leaves that to the platform.

Add `RESEND_API_KEY` to the project's environment variables.

---

## License

MIT. See [LICENSE](LICENSE).

The MIT license covers the source code only. The CV, the screenshots in public/images and client names and logos are not included.

---

<p align="center">
  Built by <a href="https://github.com/MuratZrl">Murat Zorlu</a>
</p>
